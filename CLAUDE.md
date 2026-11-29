# The 5am Club · instruções para a IA deste repositório

Este repositório é o site do The 5am Club: curadoria de wellness feminino com links de afiliado do Mercado Livre e da Shopee. A curadoria é da Mayara. Antes de sugerir produto, escrever texto ou mexer no visual, siga os arquivos abaixo.

@docs/marca/conceito-da-marca.md
@docs/marca/design-system/DESIGN-SYSTEM.md
@docs/marca/fotos/padrao-de-imagens.md

## Regras que valem sempre

- Público: mulheres de 18 a 27 anos que treinam (pilates, corrida, yoga). Não sugerir produto masculino, musculação pesada, chá que "seca", termogênico ou cinta modeladora.
- Produto novo sugerido por você entra na planilha com origem "Sugestão". Só vai para o `data/products.json` o que a Mayara marcou como "Recomendo".
- Nunca escrever que um produto foi testado, nunca inventar número ou nota, nunca prometer resultado de corpo ou de pele.
- Cores, fontes e raios vêm de `docs/marca/design-system/tokens.css`. Não escreva HEX solto.
- Texto sempre em matcha (#1F3D2B) sobre fundo claro. Sunrise, lima, rosa e céu não são cor de texto em fundo claro.
- Nenhuma imagem gerada por IA: só a foto real do anúncio, recortada conforme o padrão de imagens.
- Skincare da noite fica no momento `dia-todo`. Não existe momento "noite".
- Robô de preços (`robo/`): só mexe nos campos que ele lê das lojas no `products.json` (preço, disponibilidade, `vendidos`, `comissao`, foto da loja e as mesmas informações da outra loja em `alt`). Nunca altera nome, texto ou curadoria.
