# The 5am Club · design system v1

29/11/2026 · prévia visual: `the-5am-club-design-system-v1.png` (ou abra `preview.html` no navegador)

## Arquivos

| Arquivo | Para que serve |
|---|---|
| `tokens.css` | Cores, fontes, tamanhos, espaços e raios em variáveis CSS. É a única fonte desses valores. |
| `componentes.css` | Classes base: logo, botão, chip, etiqueta de momento, selo de loja, card de produto, preço, moldura em arco. |
| `sol.svg` | Símbolo da marca. Usa `currentColor`, então a cor vem do CSS. |
| `selo.svg` | Selo "aprovado pelo clube". |
| `preview.html` | Página de referência com tudo aplicado. |

O site atual já usa os mesmos valores com nomes parecidos (`--matcha`, `--lima`, `--r-lg`...). A migração para `tokens.css` pode ser gradual: os nomes antigos continuam valendo.

## 1. Cor

| Token | HEX | Papel |
|---|---|---|
| `--matcha` | #1F3D2B | tinta de todo texto, fundo forte, "o dia todo" |
| `--lima` | #CADB4E | destaque, selo, sol sobre o matcha, "6h00" |
| `--sunrise` | #F79A3E | botão de compra, sol do logo, foco, "5h20" |
| `--rosa` | #F6A9C9 | "5h00 · skin", categoria skin |
| `--ceu` | #BCD7F0 | "7h30 · pós e glow", corpo e cabelo |
| `--creme` | #FBF4E6 | fundo padrão, texto sobre o matcha |
| `--muted` | #5D6F63 | texto secundário (só no creme ou branco) |

**Regras de contraste (medidas):**

- Texto é sempre matcha. Ele passa de 5:1 em todas as cores da paleta (8:1 no céu, 10,9:1 no creme).
- Creme só como texto em cima do matcha.
- Sunrise, lima, rosa e céu nunca são cor de texto em fundo claro (ficam entre 1,4:1 e 2:1). O site hoje usa Caveat sunrise no creme em alguns títulos de seção: trocar por matcha ou `--muted`.
- Amarelo do Mercado Livre e laranja da Shopee aparecem só no selo da loja.

## 2. Tipografia

| Uso | Fonte | Token de tamanho |
|---|---|---|
| Títulos, preço, logo | Fraunces 900 (itálico 600 no "the" do logo) | `--fs-hero`, `--fs-h1`, `--fs-h2`, `--fs-price` |
| Texto, botões, rótulos | DM Sans 400 / 500 / 700 | `--fs-body`, `--fs-small`, `--fs-caption` |
| Detalhe escrito à mão | Caveat 600 | `--fs-hand` |

- Títulos com `text-wrap: balance`, parágrafos com `text-wrap: pretty`. Nenhum texto termina com uma palavra sozinha na linha.
- Caveat só em frase curta: o "por que entrou", uma nota, uma assinatura. Nunca em parágrafo nem em botão.
- Nos títulos de post e de prateleira, minúsculas.

## 3. Símbolo e grafismos

- O sol com reflexo: círculo inteiro, metade de cima sólida, metade de baixo em três listras. Proporção 100 × 92 (`sol.svg`).
- Combinações aprovadas: lima no matcha, sunrise no creme, matcha no rosa.
- Grafismos derivam do sol: arco, listras horizontais, traço. Sem ilustração de produto, sem ícone genérico de banco de imagem.
- O favicon do site ainda usa o meio sol antigo (que lembrava campainha de hotel). Trocar pelo `sol.svg` dentro de um quadrado matcha.

## 4. Espaço e forma

- Espaços em múltiplos de 4 (`--sp-1` a `--sp-16`).
- Raios: `--r-sm` 10, `--r-md` 16, `--r-lg` 22 (cards), `--r-xl` 30 (blocos grandes), `--r-pill` (botões, chips, etiquetas).
- Moldura em arco das fotos de moda: `--r-arco`.
- Sombra quase invisível nos cards (`--shadow-card`); a sombra forte (`--shadow-float`) é só para elemento flutuando.

## 5. Componentes

| Componente | Classe | Regra |
|---|---|---|
| Logo | `.logo` | "the" itálico + "5am" + sol + "club". Sol sempre sunrise no fundo claro e lima no matcha. |
| Botão de compra | `.btn` | sunrise com texto matcha. Um por card. Texto: "ver na loja". |
| Botão secundário | `.btn.escuro`, `.btn.linha` | navegação, ficha do clube. |
| Chip de filtro | `.chip`, `.chip.on` | minúsculas, contorno matcha; ativo fica matcha cheio. |
| Etiqueta de momento | `.momento[data-m="5h00"]` | cor do momento, texto matcha; "dia-todo" invertido. |
| Selo de loja | `.loja.ml`, `.loja.shopee`, `.oficial` | cores das lojas; "oficial" só quando for loja oficial de verdade. |
| Card de produto | `.card` | foto 1:1 em fundo branco (selos de desconto, evento e loja oficial na foto), marca em caixa alta pequena, nome, "ver ficha do clube", loja (ML ou Shopee) logo abaixo, preço em Fraunces. Sem frase em Caveat no card (decisão da Mayara, 30/11). |
| Desconto | `.desconto` | só quando o preço antigo for real (histórico do robô), nunca preço inflado. |
| Selo do clube | `selo.svg` | só em produto com status Recomendo. |
| Moldura em arco | `.arco` | moda; `--foco-y` vem do campo `foco_y`. |

## 6. Fotos

Seguir `padrao-de-imagens.md`. No visual: produto recortado sobre branco ou sobre a cor da categoria; moda com a foto inteira dentro do arco. Nada de cena, modelo ou prova virtual gerada por IA.

## 7. Pode e não pode

| Pode | Não pode |
|---|---|
| Sol, arco, listra e traço como grafismo | Ilustração de produto |
| Foto real do anúncio, recortada | Imagem ou modelo gerado por IA |
| Texto matcha em qualquer cor clara | Texto sunrise, lima, rosa ou céu em fundo claro |
| Minúsculas nos títulos de post | "arrasta pro lado", "clique aqui" |
| Selo de desconto com preço histórico real | Promessa de corpo, número inventado |
