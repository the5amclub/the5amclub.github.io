"""Robô de preços do The 5am Club (leitura pelo navegador do PC).

Quem lê os preços é o Claude, abrindo cada anúncio no Chrome do PC (extensão Claude in Chrome).
Este script só faz a parte de arquivo:

  python robo/precos.py lista
      Mostra os produtos a conferir (id, loja, link) em JSON.

  python robo/precos.py aplicar leituras.json
      Grava as leituras no data/products.json e imprime o comparativo.

Formato de leituras.json (uma entrada por produto lido):
  [
    {"url": "https://meli.la/2QhYUWf", "price": 189.05, "original_price": 239.90,
     "pix_price": null, "price_note": "ou 6x de R$ 31,51 sem juros",
     "event": "Black Friday", "available": true},
    {"url": "https://s.shopee.com.br/7pv1WfxoBY", "available": false}
  ]
"confirmado": true grava uma queda ou alta grande já conferida no anúncio.
Campos opcionais: original_price, pix_price, price_note, event, page_url,
vendidos (número: "+10 mil vendidos" → 10000), comissao (% da barra "GANHOS" do ML, quando lida à mão),
img_ml (id da foto do Mercado Livre, ex.: "658143-MLA117210276732_102026") e img_shopee (id do arquivo da foto na Shopee).
"price" é o preço à vista que a página mostra em destaque. Produto sem estoque: "available": false.
"""
import json
import os
import sys
from datetime import datetime, timedelta, timezone

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PRODUCTS = os.path.join(ROOT, "data", "products.json")
FRESH_HOURS = 22          # 2 leituras por dia (8h e 16h): maior intervalo é 16h → 8h = 16 h, com folga de 6 h
MAX_DROP = 0.6            # queda maior que 60% de uma vez parece leitura errada: não grava, só avisa
MAX_ALTA = 1.0            # idem para alta maior que 100% (mais que o dobro)
MAX_INFLADO = 2.0        # "de" maior que o dobro do preço atual não é mostrado


def now_iso():
    return datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")


def load():
    with open(PRODUCTS, encoding="utf-8") as f:
        return json.load(f)


def save(data):
    with open(PRODUCTS, "w", encoding="utf-8") as f:
        json.dump(data, f, ensure_ascii=False, indent=1)
        f.write("\n")


def real_items(data):
    for c in data["categories"]:
        for it in c["items"]:
            if it.get("url"):
                yield c, it


def offers(data):
    """Cada anúncio a ler: o principal do produto e, se houver, a outra loja em "alt"."""
    for c, it in real_items(data):
        yield c, it, it
        alt = it.get("alt")
        if alt and alt.get("url"):
            yield c, it, alt


def cmd_lista():
    data = load()
    out = [{"n": it["n"] + ("" if o is it else " (outra loja)"), "categoria": c["id"],
            "loja": o.get("store", "Mercado Livre"), "url": o["url"],
            "link_direto": o.get("link"), "page_url": o.get("page_url") or o.get("ml_url"),
            "comissao_atual": o.get("comissao"),
            "ultimo_preco": o.get("price")} for c, it, o in offers(data)]
    print(json.dumps(out, ensure_ascii=False, indent=1))


def lowest_30d(seen, price):
    cut = datetime.now(timezone.utc) - timedelta(days=30)
    recent = [s["p"] for s in seen if datetime.strptime(s["t"], "%Y-%m-%dT%H:%M:%SZ").replace(tzinfo=timezone.utc) >= cut]
    # só vale o selo com histórico de pelo menos 7 dias e preço igual ou abaixo do menor visto
    span_ok = seen and (datetime.now(timezone.utc) - datetime.strptime(seen[0]["t"], "%Y-%m-%dT%H:%M:%SZ").replace(tzinfo=timezone.utc)).days >= 7
    # e só se o preço caiu de fato: preço parado não é "menor preço"
    return bool(span_ok and recent and price <= min(recent) and price < max(recent))


def compactar(seen):
    """Guarda só os últimos 30 dias e, de cada sequência de preço igual, a primeira e a última leitura.
    O site usa o menor e o maior preço e a data mais recente, e nada disso se perde."""
    cut = (datetime.now(timezone.utc) - timedelta(days=30)).strftime("%Y-%m-%dT%H:%M:%SZ")
    antigas = [s for s in seen if s["t"] < cut]
    out = antigas[-1:]  # uma leitura anterior ao corte, para saber que o histórico passa de 7 dias
    for s in seen[len(antigas):]:
        if len(out) >= 2 and out[-1]["p"] == out[-2]["p"] == s["p"]:
            out[-1] = s
        else:
            out.append(s)
    return out


def cmd_aplicar(path):
    data = load()
    with open(path, encoding="utf-8") as f:
        leituras = json.load(f)
    by_url = {o["url"]: o for _, _, o in offers(data)}
    nomes = {o["url"]: it["n"] + ("" if o is it else " (outra loja)") for _, it, o in offers(data)}
    t = now_iso()
    ok, esgotados, suspeitos, faltando, comissoes = 0, 0, [], [], []
    print("COMPARATIVO (antes → agora)")
    for r in leituras:
        it = by_url.get(r.get("url"))
        if not it:
            print(f"[não achei no catálogo] {r.get('url')}")
            continue
        nome = nomes[r["url"]]
        if r.get("page_url"):
            it["page_url"] = r["page_url"]
        if r.get("vendidos") is not None:  # dados para a matriz e para os destaques
            it["vendidos"] = r["vendidos"]
        if r.get("comissao") is not None:  # barra GANHOS do ML, lida só quando alguém abrir a página do produto (não faz parte da rodada)
            antes = it.get("comissao")
            it["comissao"], it["comissao_em"] = r["comissao"], t
            if antes is not None and antes != r["comissao"]:
                comissoes.append(f"{nome}: {antes}% → {r['comissao']}%")
        for k in ("img_ml", "img_shopee"):  # foto principal do anúncio, lida pelo robô
            if r.get(k):
                it[k] = r[k]
        if r.get("available") is False:
            it["available"], it["checked_at"], it["price_source"] = False, t, "navegador"
            esgotados += 1
            print(f"{nome} | esgotado")
            continue
        price = r.get("price")
        if not price:
            faltando.append(nome)
            continue
        before = it.get("price")
        if before and not r.get("confirmado") and not before * (1 - MAX_DROP) <= price <= before * (1 + MAX_ALTA):
            suspeitos.append(f"{nome}: {before} → {price}")
            continue
        orig = r.get("original_price")
        if orig and orig > price * MAX_INFLADO:
            print(f"  (preço riscado de {orig} ignorado: mais que o dobro do atual, parece inflado)")
            orig = None
        it.update({
            "price": round(float(price), 2),
            "original_price": round(float(orig), 2) if orig and orig > price else None,
            "pix_price": round(float(r["pix_price"]), 2) if r.get("pix_price") and r["pix_price"] < price else None,
            "price_note": r.get("price_note") or "",
            "event": r.get("event") or None,
            "available": True, "checked_at": t, "price_source": "navegador",
        })
        best = it["pix_price"] or it["price"]
        seen = it.setdefault("seen", [])
        it["lowest_30d"] = lowest_30d(seen, best)
        it["seen"] = compactar(seen + [{"t": t, "p": best}])
        cut = (datetime.now(timezone.utc) - timedelta(days=30)).strftime("%Y-%m-%dT%H:%M:%SZ")
        it["ref_high"] = int(-(-max(x["p"] for x in it["seen"] if x["t"] >= cut) // 1))  # teto da faixa: só preço lido
        ok += 1
        seta = "" if not before else (" ▼" if price < before else " ▲" if price > before else " =")
        print(f"{nome} | {before} → {price}{seta}")

    lidos = {r.get("url") for r in leituras}
    nao_lidos = [nomes[u] for u in by_url if u not in lidos]
    data["updated_at"] = t
    data["fresh_hours"] = FRESH_HOURS
    save(data)
    print(f"\nResumo: {ok} atualizados, {esgotados} esgotados, {len(faltando)} sem preço, "
          f"{len(suspeitos)} suspeitos, {len(nao_lidos)} não lidos, de {len(by_url)} produtos")
    lidas = sum(1 for r in leituras if r.get("comissao") is not None)
    print(f"Comissão lida em {lidas} anúncios; {len(comissoes)} mudaram")
    for c in comissoes:
        print(f"[comissão] {c}")
    for s in suspeitos:
        print(f"[suspeito, não gravado] {s}")
    for n in faltando + nao_lidos:
        print(f"[sem leitura] {n}")


if __name__ == "__main__":
    if len(sys.argv) >= 2 and sys.argv[1] == "lista":
        cmd_lista()
    elif len(sys.argv) >= 3 and sys.argv[1] == "aplicar":
        cmd_aplicar(sys.argv[2])
    else:
        print(__doc__)
        sys.exit(2)
