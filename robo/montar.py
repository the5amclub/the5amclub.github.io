"""Monta o robo/leituras.json a partir do texto curto que o robo/ler_ml.js devolve, aplica no products.json
e imprime só um resumo (para gastar poucos tokens).

  python robo/montar.py saida.txt

O texto tem uma linha por anúncio que MUDOU:  código|preço|riscado|pix|NxV|evento|vendidos|flag
  (código = final do link meli.la; "código|P" = anúncio pausado; "código|T" = o card aponta para outro anúncio
que o do site, nada é gravado; flag O = opção de compra mais barata)
Os anúncios lidos que não mudaram não aparecem: aqui eles são regravados com os valores que já estão no site,
só para renovar a data da leitura. Os códigos em #NC= não foram lidos e ficam como estão.
Com #SO= (releitura de alguns links), só os códigos listados ali contam como lidos.

Recusa tudo se a lista de links lida no site for diferente da local, ou se aparecerem pausas demais de uma vez
(conferido à mão: python robo/montar.py saida.txt --aceitar-pausas).
"""
import contextlib
import io
import json
import os
import re
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import precos  # noqa: E402

EVN = {"B": "Black Friday", "D": "Oferta do dia", "R": "Oferta relâmpago", "C": "Cyber Monday"}
LEIT = os.path.join(precos.ROOT, "robo", "leituras.json")


def f(s):
    return float(s) if s else None


def brl(v):
    return f"{v:,.2f}".replace(",", "X").replace(".", ",").replace("X", ".")


def conferir(linhas):
    """Recusa texto vazio ou cortado: sem isso, o que faltasse seria regravado como "lido e sem mudança"."""
    m = re.match(r"#FIM=(\d+),(\d+)$", linhas[-1]) if linhas else None
    corpo = linhas[:-1]
    if not (m and corpo and corpo[0].startswith("#N=") and len(corpo) == int(m[1])
            and sum(map(ord, "".join(corpo))) % 65536 == int(m[2])):
        sys.exit("ERRO: texto do ler_ml.js vazio, cortado ou alterado. Nada foi gravado; leia as páginas de novo.")
    return corpo


def assinatura(codes):
    """Mesma conta do ler_ml.js: diz de qual lista de links a leitura saiu."""
    h = 7
    for ch in ",".join(sorted(codes)):
        h = (h * 31 + ord(ch)) % 1000000007
    return f"#N={len(codes)},{h}"


def codigo(url):
    return url.rstrip("/").split("/")[-1]


def main(path, aceitar_pausas=False):
    with open(path, encoding="utf-8") as fh:
        linhas = conferir([l for l in fh.read().splitlines() if l.strip()])
    nc, mud, so = set(), {}, None
    for l in linhas:
        if l.startswith("#NC="):
            nc = {x for x in l[4:].split(",") if x}
        elif l.startswith("#SO="):
            so = set(l[4:].split(","))
        elif not l.startswith("#"):
            a = l.split("|")
            mud[a[0]] = a
    data = precos.load()
    ofertas = [o for _, _, o in precos.offers(data) if "meli.la" in o["url"]]
    if linhas[0] != assinatura([codigo(o["url"]) for o in ofertas]):
        sys.exit("ERRO: os links lidos no site são diferentes do products.json local. Nada foi gravado: "
                 "rode git pull, espere o site publicar e leia de novo.")
    novas = sum(1 for o in ofertas if o.get("available") is not False and mud.get(codigo(o["url"]), [])[1:] == ["P"])
    if novas > max(10, len(ofertas) // 20) and not aceitar_pausas:
        sys.exit(f"ERRO: {novas} produtos pausados de uma vez parece erro de leitura. Nada foi gravado: "
                 "abra alguns anúncios; se estiverem mesmo pausados, rode com --aceitar-pausas.")
    out, nomes_nc, trocados, shopee = [], [], [], 0
    for c, it, o in precos.offers(data):
        u = o["url"]
        if "meli.la" not in u:
            shopee += 1
            continue
        code = codigo(u)
        if so is not None and code not in so:
            continue
        if code in nc:
            nomes_nc.append(it["n"][:40])
            continue
        a = mud.get(code)
        if a is None:  # igual ao que já está no site
            if o.get("available") is False:
                out.append({"url": u, "available": False})
            else:
                out.append({"url": u, "price": o.get("price"), "original_price": o.get("original_price"),
                            "pix_price": o.get("pix_price"), "price_note": o.get("price_note") or "",
                            "event": o.get("event"), "available": True})
            continue
        if a[1:] == ["T"]:
            trocados.append(it["n"][:40])
            continue
        if len(a) == 2 and a[1] == "P":
            out.append({"url": u, "available": False})
            continue
        a += [""] * (8 - len(a))
        note = ""
        if a[7] == "O":
            note = "na opção de compra mais barata do anúncio"
        elif a[4]:
            n, v = a[4].split("x")
            note = f"ou {n}x de R$ {brl(float(v))} sem juros"
        r = {"url": u, "price": f(a[1]), "original_price": f(a[2]), "pix_price": f(a[3]),
             "price_note": note, "event": EVN.get(a[5]), "available": True}
        if a[6]:
            r["vendidos"] = int(a[6])
        out.append(r)
    with open(LEIT, "w", encoding="utf-8") as fh:
        json.dump(out, fh, ensure_ascii=False, indent=1)
    buf = io.StringIO()
    with contextlib.redirect_stdout(buf):
        precos.cmd_aplicar(LEIT)
    res = buf.getvalue().splitlines()
    mov = []
    for l in res:
        m = re.match(r"(.*) \| ([\d.]+) → ([\d.]+)", l)
        if m:
            x, y = float(m[2]), float(m[3])
            if x and abs(y - x) / x > 0.005:
                mov.append(((y - x) / x, m[1][:48], x, y))
    mov.sort()
    print(next((l for l in res if l.startswith("Resumo")), ""))
    print(f"{len(mov)} com preço diferente; {len(mud)} linhas vindas do navegador; Shopee não lida: {shopee}")
    print("maiores quedas:")
    for p, n, x, y in mov[:5]:
        if p < 0:
            print(f"  {p*100:+.0f}% {n} {x:g}→{y:g}")
    print("maiores altas:")
    for p, n, x, y in mov[::-1][:5]:
        if p > 0:
            print(f"  {p*100:+.0f}% {n} {x:g}→{y:g}")
    for l in res:
        if "esgotado" in l and "|" in l or l.startswith("[suspeito"):
            print(l)
    if trocados:
        print(f"ANÚNCIO TROCADO, conferir o link ({len(trocados)}): " + "; ".join(trocados))
    if nomes_nc:
        print(f"Mercado Livre não lidos ({len(nomes_nc)}): " + "; ".join(nomes_nc))


if __name__ == "__main__":
    main(sys.argv[1], aceitar_pausas="--aceitar-pausas" in sys.argv[2:])
