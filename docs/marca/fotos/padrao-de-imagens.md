# Padrão de imagens de produto · The 5am Club

Versão 1 · 28/11/2026 · para o Caio, junto com a planilha de marcas

## A ideia em uma frase

Cada produto é tratado uma vez e vira um arquivo do **banco do clube** (`img_clube`), que serve para o site, os stories e o WhatsApp. O fundo colorido, o sol e a sombra **não ficam gravados na foto**: o template aplica na hora de gerar cada arte. Assim, quando um layout mudar, nenhuma foto precisa ser refeita.

## 1. Qual tratamento cada produto recebe

| Categoria da planilha | Tratamento | O que sai |
|---|---|---|
| Skin | `recorte` | PNG transparente só do produto |
| Corpo e cabelo | `recorte` | PNG transparente só do produto |
| Suplementos | `recorte` | PNG transparente só do produto |
| Alimentação | `recorte` | PNG transparente só do produto |
| Equipamentos e tecnologia | `recorte` | PNG transparente só do produto |
| Moda fitness | `arco` | foto inteira do anúncio, **com a modelo**, sem recorte. O template encaixa a foto numa moldura em arco |
| Moda fitness com foto de corpo inteiro e fundo limpo | `recorte_modelo` (opcional) | PNG transparente da modelo inteira |

A Mayara pode trocar o tratamento de um produto na planilha (coluna `tratamento`). Se a coluna estiver vazia, vale a regra da categoria.

## 2. Como escolher a foto de origem

Os anúncios do Mercado Livre e da Shopee costumam ter várias fotos. O robô baixa **todas** e testa nesta ordem:

1. **Resolução:** o lado maior precisa ter pelo menos 700 px. O ideal é 1000 px ou mais. Abaixo de 700, a foto é descartada.
2. **Fundo:** para `recorte`, testar primeiro as fotos de fundo mais claro, medindo a luminância média da borda. A foto principal do Mercado Livre normalmente tem fundo branco.
3. **Produto inteiro:** depois do recorte, se o produto ocupa mais de 8% de alguma das bordas, é sinal de que a embalagem veio cortada na foto. Nesse caso o robô passa para a próxima foto.
4. **Tamanho no quadro:** o produto precisa ocupar pelo menos 15% da imagem. Se o recorte pegou mais de 92% do quadro, ele não separou o fundo e a foto é descartada.
5. **Para `arco`:** fica a foto de maior resolução que mostre a peça no corpo. Evitar fotos com texto, selo ou montagem por cima.

Se nenhuma foto passar, o status vira `trocar_foto` e o produto vai para a fila manual. Não existe tentativa de "consertar" com IA.

## 3. Processamento

**`recorte` e `recorte_modelo`**
- Ferramenta: rembg com o modelo `isnet-general-use` e `post_process_mask=True`. É gratuito e roda no mesmo GitHub Actions do robô de preços. Se a qualidade não bastar, dá para trocar por uma API paga de recorte sem mudar o resto do fluxo.
- Depois do recorte: cortar a área transparente, deixar 4% de folga em volta e redimensionar para 1200 px no lado maior.
- Salvar como `assets/clube/<slug>.png`.

**`arco`**
- Não recortar. Salvar a foto original em JPG, com qualidade 92, como `assets/clube/<slug>.jpg`.
- Guardar o ponto focal vertical em `foco_y`, em porcentagem. O padrão é 30, que enquadra do rosto para baixo e deixa a peça no centro do arco. A Mayara ajusta na aprovação quando for preciso.

**Nunca:** gerar cena ou modelo com IA, prova virtual (vestir a peça numa modelo gerada), mudar cor ou rótulo, nem usar ampliação que invente detalhes da embalagem. O produto da arte precisa ser exatamente o produto vendido.

## 4. Aprovação

Todo arquivo novo nasce com `img_status = pendente_aprovacao`. A Mayara vê o recorte já aplicado num cenário da marca e escolhe uma de três opções, o que leva uns 10 segundos por produto:

- **ok:** vira `aprovada` e entra no banco.
- **trocar foto:** vira `trocar_foto` e o robô tenta a próxima foto do anúncio.
- **manual:** vira `manual`, e alguém resolve à mão (outra fonte, foto da marca etc.).

Enquanto não houver `aprovada`, site e artes usam a foto original do anúncio dentro de um card branco, como hoje.

Para começar, a tela de aprovação pode ser simples: uma página estática que lê os pendentes ou uma coluna na própria planilha.

## 5. Campos novos (planilha e `products.json`)

| Campo | Exemplo | Quem preenche |
|---|---|---|
| `tratamento` | `recorte` / `arco` / `recorte_modelo` | regra da categoria; a Mayara pode mudar |
| `img_origem` | URL da foto escolhida | robô |
| `img_origem_idx` | `2` (posição da foto no anúncio) | robô |
| `img_clube` | `assets/clube/creatina-gummy.png` | robô |
| `foco_y` | `30` (só no `arco`) | robô; a Mayara pode ajustar |
| `img_status` | `pendente_aprovacao` / `aprovada` / `trocar_foto` / `manual` | robô e Mayara |
| `img_aprovada_em` | `2026-11-28` | tela de aprovação |

O campo `img_clube` já existe no site (PR #1). Os demais são novos.

## 6. Como os templates usam

- `recorte`: o produto vai sobre a cor do momento (5h00 rosa, 5h20 laranja, 6h00 lima, 7h30 céu, o dia todo matcha), com o sol listrado atrás e uma sombra suave embaixo.
- `arco`: a foto entra no arco com borda creme, enquadrada pelo `foco_y`.
- Sem `img_clube` aprovado: foto original em card branco.

Exemplos visuais: `teste-recorte-cenario.png` e `moda-foto-no-arco.png`, nesta mesma pasta.

## 7. Quando reprocessar

- Quando o vendedor trocar as fotos ou o produto mudar de embalagem. Comparar o hash da foto de origem a cada coleta de preço.
- Quando a URL do anúncio mudar.
- Fora isso, nunca. A foto aprovada é reutilizada para sempre.

## 8. Antes de publicar

Confira nos termos do Mercado Livre Afiliados e do programa de afiliados da Shopee se é permitido recortar ou reenquadrar as fotos dos anúncios. Se algum programa proibir alterar a imagem, os produtos dele ficam com `tratamento = original` (foto sem mudança, dentro de um card branco).

**Conferido em 30/11/2026:**
- Mercado Livre (Termos do Programa de afiliados e criadores, mercadolivre.com.br/ajuda/30228): o item 2.2 proíbe alterar, modificar ou criar trabalhos derivados de propriedade intelectual do Mercado Livre sem consentimento prévio, e o item 1.7 diz que o ML pode fornecer imagens ao afiliado a critério dele. Os termos não autorizam recortar as fotos dos anúncios. Até haver consentimento por escrito do ML (ou foto enviada pela própria marca), os produtos do ML ficam com `tratamento = original`.
- Shopee: a página de termos do portal de afiliados não abriu (404). Sem confirmação, vale a mesma regra.
- Nenhuma foto foi recortada. O site continua com a foto do anúncio sem alteração, em card branco.

## Script de referência

`recortar.py`, nesta pasta, implementa as seções 2 e 3 para um produto e devolve um JSON com `img_status`, o arquivo gerado e o motivo de cada foto descartada. Testado em 28/11/2026 com fotos reais do site:

- creatina gummy e halteres: aprovados para revisão
- Supercoffee, whey Tasty e kit Principia: `trocar_foto`, porque a embalagem vem cortada na foto atual

```
pip install "rembg[cpu]" pillow
python recortar.py foto1.webp foto2.webp --tratamento recorte --slug creatina-gummy
```
