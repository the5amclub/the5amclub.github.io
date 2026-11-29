"""
Script de referência: padrão de imagens do The 5am Club.

Para cada produto, recebe as URLs ou arquivos das fotos do anúncio, escolhe a melhor
foto de origem, aplica o tratamento da categoria e devolve o status para aprovação.

Uso:  python recortar.py fotos/*.webp --tratamento recorte --slug creatina-gummy
Dependências:  pip install "rembg[cpu]" pillow
"""
import argparse, json, sys
from pathlib import Path
from PIL import Image, ImageOps

LADO_MAIOR = 1200      # px do PNG final
MARGEM = 0.04          # folga em volta do produto depois do trim
BORDA = 0.02           # faixa da borda usada para detectar produto cortado
MIN_LADO_ORIGEM = 700  # abaixo disso a foto é rejeitada
MIN_AREA = 0.15        # produto precisa ocupar pelo menos 15% do quadro

_sessao = None
def sessao():
    global _sessao
    if _sessao is None:
        from rembg import new_session
        _sessao = new_session("isnet-general-use")
    return _sessao

def fundo_claro(img):
    """Média de luminância da faixa de borda: fundo branco ou cinza claro passa."""
    g = ImageOps.grayscale(img); w, h = g.size; b = max(2, int(min(w, h) * BORDA))
    px = [g.getpixel((x, y)) for x in range(0, w, 4) for y in list(range(b)) + list(range(h - b, h))]
    px += [g.getpixel((x, y)) for y in range(0, h, 4) for x in list(range(b)) + list(range(w - b, w))]
    return sum(px) / len(px)

def recortar(img):
    from rembg import remove
    return remove(img.convert("RGB"), session=sessao(), post_process_mask=True)

def checar_recorte(rgba):
    """Devolve (ok, motivos). Produto encostado na borda = foto de origem cortada."""
    a = rgba.getchannel("A"); w, h = a.size; b = max(2, int(min(w, h) * BORDA))
    motivos = []
    for caixa in [(0, 0, w, b), (0, h - b, w, h), (0, 0, b, h), (w - b, 0, w, h)]:
        faixa = list(a.crop(caixa).getdata())
        if sum(1 for v in faixa if v > 200) / len(faixa) > 0.08:  # mais de 8% da faixa ocupada
            motivos.append("produto encosta na borda (foto cortada na origem)"); break
    area = sum(1 for v in a.getdata() if v > 128) / (w * h)
    if area < MIN_AREA: motivos.append(f"produto muito pequeno no quadro ({area:.0%})")
    if area > 0.92: motivos.append("recorte não separou o fundo")
    return (not motivos), motivos

def finalizar(rgba):
    caixa = rgba.getchannel("A").point(lambda v: 255 if v > 10 else 0).getbbox()
    rgba = rgba.crop(caixa); w, h = rgba.size; m = int(max(w, h) * MARGEM)
    tela = Image.new("RGBA", (w + 2 * m, h + 2 * m), (0, 0, 0, 0)); tela.paste(rgba, (m, m))
    tela.thumbnail((LADO_MAIOR, LADO_MAIOR), Image.LANCZOS)
    return tela

def processar(fotos, tratamento, slug, saida):
    saida.mkdir(parents=True, exist_ok=True)
    log = []
    candidatas = []
    for i, f in enumerate(fotos):
        img = Image.open(f); w, h = img.size
        if max(w, h) < MIN_LADO_ORIGEM:
            log.append({"foto": i, "descartada": f"resolução baixa ({w}x{h})"}); continue
        candidatas.append((i, f, img, fundo_claro(img)))
    if not candidatas:
        return {"slug": slug, "img_status": "manual", "motivo": "nenhuma foto com resolução mínima", "log": log}

    if tratamento == "arco":
        # Moda: não recorta. Fica a foto de maior resolução, com ponto focal padrão.
        i, f, img, _ = max(candidatas, key=lambda c: c[2].size[0] * c[2].size[1])
        destino = saida / f"{slug}.jpg"; img.convert("RGB").save(destino, quality=92)
        return {"slug": slug, "tratamento": "arco", "img_origem_idx": i, "img_clube": str(destino),
                "foco_y": 30, "img_status": "pendente_aprovacao", "log": log}

    # recorte / recorte_modelo: tenta primeiro as fotos de fundo mais claro
    for i, f, img, lum in sorted(candidatas, key=lambda c: -c[3]):
        rgba = recortar(img); ok, motivos = checar_recorte(rgba)
        log.append({"foto": i, "fundo": round(lum), "ok": ok, "motivos": motivos})
        if ok:
            destino = saida / f"{slug}.png"; finalizar(rgba).save(destino)
            return {"slug": slug, "tratamento": tratamento, "img_origem_idx": i, "img_clube": str(destino),
                    "img_status": "pendente_aprovacao", "log": log}
    return {"slug": slug, "tratamento": tratamento, "img_status": "trocar_foto",
            "motivo": "nenhuma foto do anúncio passou na checagem", "log": log}

if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    ap.add_argument("fotos", nargs="+")
    ap.add_argument("--tratamento", choices=["recorte", "recorte_modelo", "arco"], required=True)
    ap.add_argument("--slug", required=True)
    ap.add_argument("--saida", default="assets/clube")
    a = ap.parse_args()
    print(json.dumps(processar(a.fotos, a.tratamento, a.slug, Path(a.saida)), ensure_ascii=False, indent=1))
