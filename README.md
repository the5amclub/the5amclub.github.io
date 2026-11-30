# The 5am Club

curadoria para o seu melhor horário. Loja de curadoria de wellness feminino com links de afiliado (Mercado Livre e Shopee).

- `index.html`: a home (GitHub Pages): banner, categorias, "compre pela sua rotina" e 4 destaques por categoria.
- `categoria.html?c=<id>`: a página de cada categoria, com todos os produtos, filtro por subcategoria (`f`), ordenação e carregamento de 12 em 12.
- `assets/site.css` e `assets/site.js`: visual e código usados pelas duas páginas. Nome, cor e ordem das categorias ficam em `CAT_META` e `CAT_ORDER` no `site.js`; nomes das subcategorias na tela em `SUB_NOME`. Categoria nova (como `alimentacao`) usa o ícone `i-snack`.
- `data/products.json`: catálogo.
- `assets/img/`: fotos dos produtos.
- `robo/`: rotina de preços pelo navegador do PC (ver `robo/ROTINA.md`).
- `tests/` e `.github/workflows/checagem.yml`: checagem automática a cada mudança.
- `data/site.json`: contato, Instagram, WhatsApp e Google Analytics.

## Campos do catálogo

Campos que já existiam continuam iguais (`n`, `s`, `f`, `url`, `store`, `img`, `official`, preços e histórico). O robô de preços só mexe nos campos de preço e mantém todo o resto.

Campos novos, todos opcionais:

| Campo | Onde | Para que serve |
| --- | --- | --- |
| `manha` | topo do arquivo | Etapas da vitrine "compre pela sua rotina", na ordem do dia. Cada etapa tem `titulo`, `sub` (linha curta embaixo do título), `cor` (`rosa`, `sunrise`, `lima`, `ceu` ou `matcha`) e `regras`, que dizem quais momentos (`m`), categorias (`cat`) e filtros (`f`) entram. Sem horário. |
| `marca` | produto | Nome da marca, aparece em cima do nome no card e na ficha. |
| `curadoria.resumo` | produto | O resumo da ficha do clube: uma ou duas frases, no tom de dica para uma amiga, a partir do que a marca e a loja oficial dizem do produto. Sem promessa de resultado e sem dizer que foi testado. |
| `curadoria.por_que` | produto | Nota de uso da planilha. A ficha só mostra se não houver `resumo`; vazio, mostra a descrição do produto (`s`). O card não mostra mais frase escrita à mão. |
| `curadoria.testado` | produto | Não usar. O clube não informa teste de produto, e o site não mostra esse campo. |
| `curadoria.notas` | produto | Notas de 0 a 5 por critério, ex.: `{"fórmula": 5, "custo por dose": 4}`. Se tiver pelo menos uma, a ficha mostra "nota do clube" com a média. |
| `curadoria.checou` | produto | Lista do que foi conferido, ex.: `["registro Anvisa", "Reclame Aqui"]`. Soma com o que o site já deduz sozinho (loja oficial, nota e vendas da loja, data do preço). |
| `img_clube` | produto | Foto regerada pelo clube. Quando existir, substitui `img` no card, na vitrine e na ficha. |

## Ficha do clube

Tocar na foto, no nome ou no botão do card leva direto para a loja. Tocar no selo "aprovado pelo clube" (ou em "ver ficha do clube") abre a ficha de curadoria. Cada ficha tem link próprio para compartilhar: `.../#ficha-nome-do-produto`.

## Próximo passo: foto do clube

A ideia é uma automação (no mesmo estilo do robô de preços) que pega `img`, gera uma versão com o fundo e a luz da identidade do clube e salva em `assets/img/clube/`, preenchendo `img_clube`. O site já está pronto para ler esse campo; não precisa mexer no `index.html`.

## Checagem automática

A cada mudança na `main` (e em todo PR), o GitHub roda a "Checagem do site":

1. `tests/check_data.py`: catálogo válido, todo produto com foto, link do Mercado Livre/Shopee e filtro que existe; páginas com título e descrição; nenhum link interno quebrado.
2. `tests/browser_test.py`: abre o site no celular (360 px) e no computador e testa cards, fotos, links de compra, filtros, "compre pela sua rotina", ficha do clube, páginas legais, rolagem lateral e erros de JavaScript.
3. Lighthouse no celular: nota de desempenho, acessibilidade, boas práticas e SEO (avisa abaixo de 80, não bloqueia).

Os prints e o relatório ficam em Actions → execução → "prints-e-relatorio". Para rodar no computador: `python tests/check_data.py` e `python tests/browser_test.py`.
