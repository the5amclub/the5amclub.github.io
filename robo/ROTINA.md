# Rotina de preços do The 5am Club

Roda 3 vezes por dia (6h, 12h e 18h, horário de Brasília) como tarefa agendada do Claude,
usando o Chrome do PC do Caio com a extensão Claude in Chrome, já logado no Mercado Livre e na Shopee.

## Passo a passo de cada rodada

1. Atualizar o repositório (`git pull`) e rodar `python robo/precos.py lista` para ter a lista de produtos.
2. Para cada produto, abrir o link no Chrome do PC, numa aba nova (nunca reaproveitar abas do Caio).
   - Usar `page_url` se existir (página do produto já descoberta); senão o `url` de afiliado.
   - Esperar a página carregar e ler o texto da página (não precisa de print).
3. Anotar de cada anúncio:
   - `price`: preço à vista em destaque.
   - `original_price`: preço riscado, se houver.
   - `pix_price`: preço no Pix, se a página mostrar um valor menor no Pix.
   - `price_note`: parcelamento, ex.: "ou 6x de R$ 31,51 sem juros".
   - `event`: selo de evento visível no anúncio (ex.: "Black Friday", "Oferta do dia"); senão vazio.
   - `available`: false se a página disser esgotado, indisponível ou anúncio pausado/finalizado.
   - `page_url`: o endereço final da página do produto (depois do redirecionamento do link de afiliado).
   - Ler a variação certa: se o anúncio tem cores/sabores/tamanhos, conferir o preço da variação que está no nome do produto no site.
3b. Comissão (desde 30/11/2026, em toda rodada): para cada item da lista com `ler_ganhos`, abrir esse endereço
   (página do produto no ML) na mesma aba, em lotes de ~10 com `browser_batch` (navigate + javascript), e rodar o
   conteúdo de `robo/ganhos.js`. Ele devolve `comissao`, `vendidos` e `img_ml`. Juntar na leitura do mesmo `url`.
   A barra "GANHOS" só aparece na navegação real (não no fetch) e às vezes não aparece: sem barra, não mandar `comissao`.
4. Gravar tudo em `robo/leituras.json` e rodar `python robo/precos.py aplicar robo/leituras.json`.
5. Conferir o resumo. Se houver "suspeito", abrir de novo aquele anúncio antes de mexer.
6. Fazer commit de `data/products.json` com a mensagem "Atualiza preços (navegador)" e push na main.
   Não commitar `robo/leituras.json`.
7. Fechar as abas abertas na rodada.

## Como ler rápido (Mercado Livre)

O link meli.la abre o perfil social do afiliado com um card do produto (preço atual, preço riscado,
parcelamento e selo de evento). Numa aba do Mercado Livre, dá para abrir cada link num iframe invisível
(mesmo domínio depois do redirecionamento) e ler o card de todos os produtos com um único script,
sem trocar de aba. Se o card mostrar "Outra opção de compra", usar o preço dessa opção quando for menor.
"Anúncio pausado" = `available: false`.
Do mesmo card, ler a foto (img com "mlstatic") e gravar só o id dela em `img_ml`
(o trecho tipo `658143-MLA117210276732_102026` do endereço). O site monta a foto em 500 px e 1200 px
a partir desse id, com a foto local como reserva. Assim, se o vendedor trocar a foto, o site acompanha.

## Shopee

A Shopee só mostra o preço com a conta logada; sem login ela abre a verificação de tráfego.
Nesse caso, pular a Shopee e avisar o Caio.

## Fotos da Shopee

As fotos da Shopee costumam ser banners com texto. Só preencher `img_shopee` quando a foto for o produto
em fundo limpo; senão manter a foto local já enquadrada.

## Regras

- Só ler. Nunca clicar em comprar, adicionar ao carrinho, seguir loja, favoritar ou aceitar nada.
- Nunca digitar senha. Se a sessão cair ou aparecer CAPTCHA/verificação, parar a rodada, gravar o que já foi lido
  e avisar o Caio no celular para ele resolver no PC.
- Abrir os anúncios com calma (alguns segundos entre um e outro) para não parecer robô.
- Se o PC não responder, não fazer nada: o site cai sozinho para a faixa de preço até a próxima rodada.

## Link direto (desde 29/11/2026)
Os produtos do Mercado Livre têm o campo `link`: a página do anúncio com `matt_word=prendinicaio&matt_tool=34589480` (e `pdp_filters=item_id:MLB…` quando o meli.la traz). O site usa `link` no clique; o `url` (meli.la) continua sendo a chave do robô de preços. Produto novo do ML: abrir o meli.la, pegar o href do botão "Ir para produto" (caminho + `pdp_filters`) e gravar o `link` nesse formato. Nunca publicar link de produto sem os dois códigos.

## Duas lojas por produto (desde 29/11/2026)
Alguns produtos têm a outra loja em `alt` (ex.: principal no ML, `alt` na Shopee). O `lista` já mostra essas ofertas
como "(outra loja)": ler o preço delas do mesmo jeito e gravar em `leituras.json` com o `url` delas.
O site mostra sozinho a mais barata (com o link e o selo daquela loja), então não há anúncio duplicado.
Só entra `alt` quando as DUAS lojas são oficiais (no ML o selo "Loja oficial"; na Shopee, filtro "Lojas Oficiais").

## Vendas e comissão (para os destaques e a matriz)
Em cada leitura, gravar também quando aparecer:
- `vendidos`: o contador do anúncio, em número ("+10 mil vendidos" → 10000, "+1000 vendidos" → 1000).
- `comissao`: no ML, o "GANHOS X%" / "GANHOS EXTRAS X%" da barra de afiliado no topo da página do produto
  (só aparece abrindo a página do produto, não no card do perfil): lida em toda rodada pelo passo 3b com `robo/ganhos.js`.
  O `aplicar` grava `comissao_em` e lista as comissões que mudaram. Na Shopee, a "Taxa de comissão" do portal de afiliados.
O site usa `vendidos` para escolher os 4 destaques de cada categoria; a matriz interna cruza vendas × preço × comissão.
