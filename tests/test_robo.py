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


corpo = ["#N=2", "#NC=", "abc|10"]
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
print("robô: ok")
