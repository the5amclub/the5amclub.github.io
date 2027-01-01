"""Testa as regras do robô que mexem com preço. Uso: python tests/test_robo.py"""
import os
import sys
from datetime import datetime, timedelta, timezone

sys.path.insert(0, os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "robo"))
import montar  # noqa: E402
import precos  # noqa: E402


def dia(n):
    return (datetime.now(timezone.utc) - timedelta(days=n)).strftime("%Y-%m-%dT%H:%M:%SZ")


def recusa(linhas):
    try:
        montar.conferir(linhas)
    except SystemExit:
        return True
    return False


corpo = ["#N=2,0", "#NC=", "abc|10"]
fim = f"#FIM=3,{sum(map(ord, ''.join(corpo))) % 65536}"
assert montar.conferir(corpo + [fim]) == corpo
assert recusa([])
assert recusa(corpo)                                  # sem o fim
assert recusa([corpo[0], corpo[1], fim])              # faltou uma linha
assert recusa([corpo[0], corpo[1], "abc|19", fim])    # número trocado

parado = [{"t": dia(10), "p": 50}, {"t": dia(5), "p": 50}]
assert not precos.lowest_30d(parado, 50)
assert precos.lowest_30d(parado, 45) is True
assert precos.lowest_30d([{"t": dia(10), "p": 60}, {"t": dia(5), "p": 50}], 50)

h = [{"t": dia(d), "p": p} for d, p in ((60, 90), (40, 80), (9, 50), (8, 50), (7, 50), (6, 40), (5, 50))]
assert [s["p"] for s in precos.compactar(h)] == [80, 50, 50, 40, 50]
assert precos.compactar(h)[2]["t"] == h[4]["t"]       # fica a leitura mais recente da sequência
import contextlib, io, json, tempfile  # noqa: E401,E402


def rodar(itens, extras, n=None, **kw):
    """Roda o montar.py num catálogo de teste e devolve os produtos depois."""
    d = tempfile.mkdtemp()
    precos.PRODUCTS, montar.LEIT = os.path.join(d, "p.json"), os.path.join(d, "l.json")
    precos.save({"categories": [{"id": "skin", "items": itens}]})
    codes = [i["url"].split("/")[-1] for i in itens]
    linhas = [n or montar.assinatura(codes), *extras]
    linhas.append(f"#FIM={len(linhas)},{sum(map(ord, ''.join(linhas))) % 65536}")
    txt = os.path.join(d, "s.txt")
    open(txt, "w").write("\n".join(linhas))
    with contextlib.redirect_stdout(io.StringIO()):
        montar.main(txt, **kw)
    return precos.load()["categories"][0]["items"]


def item(c, price=100):
    return {"n": c, "url": "https://meli.la/" + c, "price": price, "checked_at": "velho", "available": True}


def falha(*a, **kw):
    try:
        rodar(*a, **kw)
    except SystemExit:
        return True
    return False


assert rodar([item("a")], ["#NC="])[0]["checked_at"] != "velho"
assert falha([item("a")], ["#NC="], n="#N=1,0")            # lista do site diferente da local
r = rodar([item("a"), item("b")], ["#NC=", "#SO=b"])       # só relê b
assert r[0]["checked_at"] == "velho" and r[1]["checked_at"] != "velho"
r = rodar([item("a")], ["#NC=", "a|T"])                    # anúncio trocado: não grava
assert r[0]["checked_at"] == "velho" and r[0]["price"] == 100
muitos = [item(f"c{i}") for i in range(40)]
pausas = ["#NC=", *[f"c{i}|P" for i in range(16)]]
assert falha(muitos, pausas)                               # pausa em massa
assert rodar(muitos, pausas, aceitar_pausas=True)[0]["available"] is False
for novo in (30, 250):                                     # queda ou alta grande demais
    assert rodar([item("a")], ["#NC=", f"a|{novo}"])[0]["price"] == 100
assert rodar([item("a")], ["#NC=", "a|60"])[0]["price"] == 60
print("robô: ok")
