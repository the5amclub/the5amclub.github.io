# Como instalar o guia da marca e o design system

São 3 caminhos, conforme a IA que o Caio usa. O primeiro é o recomendado, porque a IA lê as regras sozinha toda vez que abre o repositório.

## O que vai em cada lugar

```
CLAUDE.md                                   ← raiz do repositório
docs/marca/conceito-da-marca.md
docs/marca/fotos/padrao-de-imagens.md
docs/marca/fotos/recortar.py
docs/marca/design-system/DESIGN-SYSTEM.md
docs/marca/design-system/tokens.css
docs/marca/design-system/componentes.css
docs/marca/design-system/sol.svg
docs/marca/design-system/selo.svg
docs/marca/design-system/preview.html
docs/marca/design-system/the-5am-club-design-system-v1.png
```

## Caminho 1 · Claude Code no repositório (recomendado)

Já existe um pull request no repositório com todos esses arquivos nos lugares certos. Se ele já estiver aprovado, pule para o passo 4.

1. Abra o pull request "Guia da marca e design system v1" no GitHub (`the5amclub/the5amclub.github.io`).
2. Confira a lista de arquivos. O PR não mexe no `index.html`, no `products.json` nem no robô.
3. Clique em **Merge pull request**.
4. No computador, atualize o repositório: `git pull`.
5. Abra o Claude Code na pasta do repositório. Ele lê o `CLAUDE.md` da raiz automaticamente e, por causa das linhas que começam com `@`, carrega também o conceito, o design system e o padrão de imagens.
6. Teste: peça "sugira 3 produtos para o momento 5h00". A resposta precisa vir com marcas da linha do clube, origem "Sugestão" e sem promessa de teste. Se vier whey de 2 kg ou produto masculino, o arquivo não foi lido: confira se o `CLAUDE.md` está mesmo na raiz.

Para usar o design system no site:

7. No `index.html`, dentro do `<head>`, antes do `<style>` atual:
   ```html
   <link rel="stylesheet" href="docs/marca/design-system/tokens.css">
   ```
   As variáveis antigas (`--matcha`, `--lima`, `--r-lg`...) continuam iguais, então nada quebra. Daqui em diante, cor e tamanho novos saem do `tokens.css`.
8. `componentes.css` é opcional. As classes têm os mesmos nomes do site (`.btn`, `.chip`, `.card`), então só inclua se for refazer um componente.
9. Rode a checagem de sempre (`python tests/check_data.py` e `python tests/browser_test.py`) antes do merge.

## Caminho 2 · Claude no navegador ou no app (Projeto)

1. Em claude.ai, crie um Projeto chamado "The 5am Club".
2. Em **Conhecimento do projeto** (Project knowledge), envie: `conceito-da-marca.md`, `DESIGN-SYSTEM.md`, `tokens.css` e `padrao-de-imagens.md`.
3. Em **Instruções do projeto**, cole o conteúdo do `CLAUDE.md` (pode tirar as linhas que começam com `@`).
4. Abra todas as conversas sobre o clube dentro desse projeto.

## Caminho 3 · ChatGPT ou outra IA

1. Crie um GPT personalizado (ou um "Projeto", no ChatGPT).
2. Em **Conhecimento**, envie os mesmos 4 arquivos do caminho 2.
3. Em **Instruções**, cole o `CLAUDE.md`.

## Quando a Mayara atualizar o guia

O arquivo-mestre fica na pasta do projeto dela (`guia-marca-caio/`). Quando sair uma versão nova, a gente abre outro pull request com a troca, e no caminho 2 ou 3 basta substituir o arquivo no conhecimento do projeto.
