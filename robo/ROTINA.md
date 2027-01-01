# Rotina de preços do The 5am Club

Roda 2 vezes por dia, às 8h e às 16h (horário de Brasília), como tarefa agendada do Claude, usando o Chrome do PC do Caio
com a extensão Claude in Chrome, já logado no Mercado Livre e na Shopee.

Desde 30/11/2026 são só duas rodadas, sem abrir a página de cada produto, para reduzir a coleta automática
(os termos do programa de afiliados do Mercado Livre, item 3.1 c, proíbem coleta automatizada de informações do site).

**Regra fixa: sempre o mínimo de tokens** (ver `CLAUDE.md`). A rodada econômica abaixo é o único caminho da rotina;
o passo a passo detalhado mais abaixo só serve para reabrir um item "suspeito" ou um produto novo.
Para repetir só alguns links (os não lidos, ou links trocados), antes do passo 3 rodar `window.__SO=['código1','código2']`:
o `montar.py` só renova a data desses.

## Rodada econômica (usar esta; gasta bem menos tokens)

O Mercado Livre inteiro é lido por um script só e o resultado vem em texto curto, só com o que mudou.
Não ler a lista de produtos, não imprimir o comparativo e não montar o `leituras.json` à mão.

1. `git pull`. Conferir PRs da Mayara, se a tarefa pedir. **PR que mexe em `robo/`, `tests/` ou `.github/` não é
   aprovado pela tarefa: avisar o Caio e esperar**, porque o `ler_ml.js` roda no Chrome dele, com a conta logada.
2. Abrir uma aba nova no Chrome e navegar até qualquer link meli.la (ex.: `https://meli.la/2nT9ikm`), para ficar no domínio mercadolivre.com.br.
3. O script do site só pode rodar se for idêntico ao do repositório. Se o `git pull` trouxe mudança em `robo/`
   que não foi o Caio quem aprovou, parar e avisar. Pegar a impressão digital do arquivo local com
   `git show HEAD:robo/ler_ml.js | sha256sum` e rodar na aba uma única chamada, com ela no lugar de `SHA`:
   `const s=await (await fetch('https://the5amclub.com.br/robo/ler_ml.js?t='+Date.now())).text(); const h=[...new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(s)))].map(b=>b.toString(16).padStart(2,'0')).join(''); if(h!=='SHA') throw new Error('ler_ml.js do site diferente do local'); await eval(s)`
   Se der diferente, esperar o site publicar; se continuar, parar e avisar o Caio.
   Se a página bloquear o `eval` (política de segurança), colar o conteúdo do arquivo local direto na chamada.
   O script lê o `products.json` publicado, abre os links meli.la em iframes (8 por vez) e guarda o resultado na página.
4. Esperar com `await __W()` (cada chamada espera até ~40 s e devolve `n/total` ou `FIM, paginas: K`).
5. Quando acabar, ler as páginas `__pg(0)`, `__pg(1)`... (900 caracteres cada; o resultado das ferramentas é cortado acima disso)
   e gravar o texto inteiro, sem mudar nada, num arquivo (ex.: `/tmp/saida.txt`). A última linha é `#FIM=...`:
   se o `montar.py` recusar o texto como cortado ou alterado, ler as páginas de novo. Nunca escrever essa linha à mão.
6. `python robo/montar.py /tmp/saida.txt`: monta o `leituras.json`, aplica no `products.json` e imprime só o resumo
   (quedas, altas, esgotados, suspeitos, anúncios trocados, não lidos).
   Se recusar por lista diferente ou pausas demais, seguir a mensagem; não forçar sem abrir os anúncios. Depois `python tests/check_data.py`, commit só do `data/products.json`
   ("Atualiza preços (navegador)") e push.
7. Fechar a aba. Responder com um resumo curto.

Shopee: a rodada econômica só cobre o Mercado Livre. Se a Shopee estiver deslogada, não perder tempo: avisar o Caio.
Link quebrado sem alternativa válida: marcar o produto com `"em_breve": true` no `products.json` (o card mostra "em breve" e não leva para a loja). Ao trocar o link por um anúncio ativo, apagar o `em_breve`.
Se aparecer "suspeito" ou "anúncio trocado", reabrir só aquele anúncio. Queda ou alta confirmada entra pelo passo a passo,
com `"confirmado": true` na leitura. O passo a passo abaixo continua valendo para leituras individuais.

## Passo a passo detalhado (leitura individual) de cada rodada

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
  (só aparece abrindo a página do produto, não no card do perfil). Não faz parte da rodada diária: atualizar à mão,
  quando o Caio pedir. O `aplicar` grava `comissao_em` e lista as comissões que mudaram. Na Shopee, a "Taxa de comissão" do portal de afiliados.
O site usa `vendidos` para escolher os 4 destaques de cada categoria; a matriz interna cruza vendas × preço × comissão.
