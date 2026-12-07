# The 5am Club · instruções para a IA deste repositório

Este repositório é o site do The 5am Club: curadoria de wellness feminino com links de afiliado do Mercado Livre e da Shopee. A curadoria é da Mayara. Antes de sugerir produto, escrever texto ou mexer no visual, siga os arquivos abaixo.

@docs/marca/conceito-da-marca.md
@docs/marca/design-system/DESIGN-SYSTEM.md
@docs/marca/fotos/padrao-de-imagens.md

## Regras que valem sempre

- **Sempre o mínimo de tokens** (pedido do Caio, 07/12/2026). Vale para toda tarefa, não só a rodada de preços:
  - Processar dados em script (no navegador ou em Python) e trazer para a conversa só o resultado curto: o que mudou, contagens, erros. Nunca listar o catálogo inteiro, nunca imprimir o `products.json` ou um diff grande, nunca montar JSON grande à mão.
  - Usar o que já existe (`robo/ler_ml.js`, `robo/montar.py`, `tests/check_data.py`) antes de escrever código novo.
  - No navegador: ler o DOM com javascript e devolver só os campos necessários; evitar `get_page_text`, `read_page` e print de tela (se precisar, print em escala 0,5). Agrupar ações em `browser_batch`.
  - Ler arquivos por trecho (`grep`, `head`, offset), não inteiros, quando só uma parte importa.
  - Não repetir leitura ou busca que já deu resultado; tentar de novo só o que falhou.
  - Resumo final curto. Ao abrir algo caro (buscar anúncios novos, abrir página de produto), dizer antes que vai gastar mais.

- Público: mulheres de 18 a 27 anos que treinam (pilates, corrida, yoga). Não sugerir produto masculino, musculação pesada, chá que "seca", termogênico ou cinta modeladora.
- Produto novo sugerido por você entra na planilha com origem "Sugestão". Só vai para o `data/products.json` o que a Mayara marcou como "Recomendo".
- Nunca escrever que um produto foi testado, nunca inventar número ou nota, nunca prometer resultado de corpo ou de pele.
- Cores, fontes e raios vêm de `docs/marca/design-system/tokens.css`. Não escreva HEX solto.
- Texto sempre em matcha (#1F3D2B) sobre fundo claro. Sunrise, lima, rosa e céu não são cor de texto em fundo claro.
- Nenhuma imagem gerada por IA: só a foto real do anúncio, recortada conforme o padrão de imagens.
- Skincare da noite fica no momento `dia-todo`. Não existe momento "noite".
- Robô de preços (`robo/`): só mexe nos campos que ele lê das lojas no `products.json` (preço, disponibilidade, `vendidos`, `comissao`, foto da loja e as mesmas informações da outra loja em `alt`). Nunca altera nome, texto ou curadoria.
