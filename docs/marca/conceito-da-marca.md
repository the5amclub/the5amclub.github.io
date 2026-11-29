# The 5am Club · conceito da marca e regras de curadoria

Versão 1 · 29/11/2026 · escrito a partir das decisões da Mayara

Este arquivo existe para que qualquer pessoa ou IA que trabalhe no projeto tome as mesmas decisões que a Mayara tomaria. Quem decide a curadoria é a Mayara. O Caio, e a IA dele, podem sugerir produtos, mas toda sugestão entra na planilha com origem "Sugestão" e só vai para o site depois que ela marcar "Recomendo".

---

## 1. O que é o clube

Uma loja de curadoria de wellness feminino com links de afiliado do Mercado Livre e da Shopee. O clube não vende nada direto: escolhe, compara e aponta para o anúncio mais confiável.

**Slogan:** curadoria para o seu melhor horário.
**Instagram:** @the5amclub.br
**Site:** https://the5amclub.github.io/

A vitrine é organizada pelos momentos do dia, não só por categoria. Ela procura "o que eu uso às 5h antes do pilates" e encontra skincare, café e legging no mesmo lugar.

## 2. Para quem

Mulheres de 18 a 27 anos, Gen Z, que treinam com frequência: pilates (inclusive hot pilates), corrida, yoga, funcional, musculação leve. Seguem criadoras de skincare e rotina no TikTok e no Instagram, conhecem K-beauty, compram no Mercado Livre e na Shopee e pesquisam antes de comprar. Dinheiro conta: ela compara preço e desconfia de anúncio estranho.

Ela não precisa de motivação para acordar cedo. Já tem a rotina dela. O que falta é tempo para garimpar, entre milhares de anúncios, o produto certo para cada parte do dia.

**Fora do público:** homens e linha masculina (o filtro Masculino foi tirado do site de propósito), musculação pesada e fisiculturismo, público infantil.

## 3. A ideia central

O nome é 5am, mas o horário é dela. Tem quem treine às 5h e tem quem cuide de si depois do trabalho, e as duas rotinas estão certas. **O clube não cobra despertador e não promete corpo.** A função dele é facilitar: achar o produto que encaixa no que ela planejou.

Toda peça de comunicação precisa caber nessa frase. Se um texto soa como coach ("levanta e vai"), como dieta ("seca em 7 dias") ou como catálogo genérico, está fora da marca.

## 4. Como a curadoria funciona (e o que o clube não diz)

O que a gente faz, e pode dizer:

- avalia o rótulo (ativos, concentração, FPS, registro na Anvisa);
- compara preços entre lojas;
- dá prioridade a loja oficial, a vendedor com boa reputação e a marca reconhecida.

O que a gente **não** diz, porque ainda não é verdade:

- "testamos por X dias", "a May usa há meses", nota de uso pessoal;
- números inventados ("1 em cada 5 produtos entra", "milhares de clientes");
- resultado de corpo ou de pele ("afina", "some com a celulite", "clareia em 7 dias").

O site tem o campo `curadoria.testado`. Ele só pode ser preenchido quando houver teste de verdade, feito pela Mayara.

## 5. Momentos do dia

Cada produto tem um momento principal e, se fizer sentido, um secundário. São esses códigos que vão para o `products.json` e para a planilha.

| Código | Nome na vitrine | O que entra | Cor |
|---|---|---|---|
| `5h00` | 5h00 · skin | skincare da manhã, protetor solar, patch de olhos | rosa |
| `5h20` | 5h20 · pré-treino | café, suplemento, pré-treino leve | sunrise |
| `6h00` | 6h00 · movimento | roupa de treino, tênis, acessório de treino, protetor para reaplicar, cera de cabelo | lima |
| `7h30` | 7h30 · pós e glow | banho pós-treino, hidratante corporal, cabelo, desodorante, body splash, recuperação | céu |
| `dia-todo` | o dia todo | snacks, garrafa, bolsa, labial e **toda a rotina da noite** | matcha |

Regras que a Mayara aprovou:

- **Skincare da noite entra em `dia-todo`.** Não existe momento "noite". Retinol, retinal, ácidos (mandélico, glicólico), máscara para dormir e óleo de limpeza ficam em `dia-todo`, sem 5h00.
- Vitamina C e protetor solar são de manhã: `5h00`.
- Protetor em bastão e protetor resistente ao suor ganham `6h00` como secundário, porque são para reaplicar no treino.
- Antitranspirante clínico (Perspirex, por exemplo) é aplicado à noite: `dia-todo`.

## 6. Categorias

| Categoria (planilha) | Código novo | Subcategorias usadas |
|---|---|---|
| Skin | `skin` | Proteção, Tratamento, Hidratação, Limpeza, Lábios, Ritual e ferramentas |
| Corpo e cabelo | `corpo-cabelo` | Cabelo, Corpo |
| Suplementos | `suplementos` | Proteína, Creatina, Colágeno e beleza, Vitaminas e minerais, Café e energia |
| Alimentação | `alimentacao` | Barrinhas, Pastas, Lanches, Bebidas, Eletrólitos |
| Moda fitness | `moda` | Leggings e shorts, Tops, Meias, Tênis |
| Equipamentos e tecnologia | `equipamentos-tech` | Treino em casa, Tecnologia, Recuperação, Dia a dia |

**Atenção, Caio:** o site no ar ainda usa as categorias antigas (`skincare`, `moda`, `suplementos`, `equipamentos`, `acessorios`). A planilha já usa as novas. A troca precisa ser feita de uma vez no `products.json` e no `manha`, para não quebrar a vitrine.

## 7. Filtro de produto: entra ou não entra

Use esta sequência antes de sugerir qualquer produto. Basta um "não" para o produto ficar de fora.

1. **É para ela?** Mulher jovem, que treina e cuida da pele. Produto masculino ou unissex com cara de academia pesada: não.
2. **Cabe num momento do dia?** Se não dá para dizer em qual dos 5 momentos ela usa, provavelmente não é do clube.
3. **A marca é confiável e conhecida pelo público?** Marca de farmácia, dermocosmético, marca brasileira que a Gen Z já segue, K-beauty que viralizou. Marca genérica sem histórico: não.
4. **Dá para comprar com segurança?** Loja oficial no ML ou na Shopee, ou vendedor com boa reputação. Importado só com registro Anvisa no anúncio e vendedor com nota.
5. **A promessa é honesta?** Nada de "seca", "detox", "queima gordura", "modela a cintura".
6. **O preço faz sentido para ela?** Ticket alto pode entrar (Kérastase, Medicube Age-R), mas precisa ser um desejo claro do público, não luxo aleatório.

### Exemplos que entram

- Skincare: Sallve, Principia, Creamy, Pink Cheeks, Ollie, La Roche-Posay, CeraVe, ISDIN, Bioré, Medicube, SKIN1004, Beauty of Joseon.
- Protetores pensados para quem sua: ISDIN Invisible Stick, Shiseido BB for Sports, Sallve Muito Resistente.
- Corpo e cabelo: óleos e leave-ins (Braé, Truss, Kérastase, Elseve), shampoo a seco para o pós-treino, desodorante, body splash de marcas de influenciadoras (Aura Beauty, Spoiler, GE Beauty).
- Moda: legging de pilates que não fica transparente, top, meia antiderrapante, peças seamless.
- Suplementos leves: colágeno, creatina, whey em porção individual ou embalagem pequena, café funcional.

### Exemplos que não entram

- Chá ou cápsula que "seca", termogênico, "detox".
- Cinta modeladora, creme redutor de medidas.
- Equipamento de musculação pesada: strap, cinto, banco, anilha, halter de 24 kg. Pré-treino com estimulante forte.
- Linha masculina e kits "para ele".
- Produto sem marca, réplica, "inspirado em".
- Desconto inflado (preço que subiu na véspera para parecer promoção).

### Marcas que a Mayara já descartou

Não sugerir de novo sem perguntar: Bioderma, Clinique, Siàge, Granado, Lola From Rio, Dove (desodorante), Higge.

## 8. Tom de voz

A marca fala como uma amiga que pesquisou antes de você. Direta, leve, sem empolgação forçada.

- Fala em "a gente" e "você". Nos posts, tudo em minúsculas.
- Frases curtas e concretas. Um benefício real por frase: "toque seco que aguenta o suor do hot pilates".
- Emoji só os da marca (☀️ ✦) e com moderação.
- Não dá instrução óbvia: sem "arrasta pro lado", sem "clique aqui". No máximo uma seta discreta.
- Não deixa palavra sozinha na última linha de um card.
- Não usa frase com cara de IA: "o problema nunca foi o despertador", "mais do que um produto, um ritual", "não é sobre X, é sobre Y".
- Não usa parêntese ambíguo nem termo em inglês quando existe palavra comum em português.

| Em vez de | Escreva |
|---|---|
| "Transforme sua rotina com este sérum incrível!" | "vitamina C com textura leve, que vai bem antes do protetor." |
| "Testado e aprovado pela nossa equipe" | "loja oficial, registro Anvisa conferido e o menor preço da semana." |
| "Seque a barriga para o verão" | não existe versão aceitável |
| "Acorde às 5h e mude sua vida" | "5am é o nome. o horário é seu." |

## 9. Visual em resumo

Detalhes, tokens e componentes estão em `docs/marca/design-system/DESIGN-SYSTEM.md`. O essencial:

- Paleta: matcha `#1F3D2B`, lima `#CADB4E`, sunrise `#F79A3E`, rosa patch `#F6A9C9`, céu das 5 `#BCD7F0`, creme `#FBF4E6`.
- Fontes: Fraunces Black para títulos, DM Sans para texto, Caveat para o detalhe escrito à mão.
- Símbolo: o sol com reflexo (círculo inteiro, metade de baixo em listras). O meio sol antigo foi aposentado porque lembrava campainha de hotel.
- Elementos gráficos vêm do sol: arcos, listras, traços. Sem ilustração de produto e sem imagem gerada por IA.

## 10. Fotos de produto

O padrão completo está em `docs/marca/fotos/padrao-de-imagens.md`, com o script `recortar.py`. Resumo: `recorte` (PNG transparente) para quase tudo, `arco` para moda (foto inteira com a modelo dentro de uma moldura em arco). Nunca gerar cena, modelo ou prova virtual com IA, nem alterar embalagem. Toda foto nova nasce com `img_status = pendente_aprovacao` e só entra quando a Mayara aprova.

## 11. Afiliado, transparência e Anvisa

- Todo link é de afiliado e isso é dito com clareza (destaque "comece aqui", rodapé do site, legendas quando couber). O preço para ela não muda.
- Suplemento precisa de notificação na Anvisa (RDC 843/2024). Protetor solar e cosmético importado precisam de registro. Na dúvida, não cadastrar.
- Produto importado e muito falsificado (Laneige, Kérastase, K-beauty em geral): só loja oficial ou vendedor com nota fiscal e boa reputação.

## 12. Quem faz o quê

| Mayara | Caio |
|---|---|
| curadoria, status de cada produto, textos, Instagram, demanda | site, `products.json`, robô de preços, automações, recorte de fotos |
| aprova fotos e sugestões | sugere produtos (origem "Sugestão"), aponta problemas técnicos |

Fonte da verdade da curadoria: a planilha "The 5am Club · curadoria de marcas e produtos". O que não está como "Recomendo" lá não vai para o site.

## 13. Pontos em aberto

- **Desafio 21 Manhãs × post "o que você não vai ver aqui".** O plano de lançamento usa um "Desafio 21 Manhãs", e o post 3 diz que no clube "não entra desafio de 21 dias". A ideia é diferente (um é de rotina, o outro de corpo), mas a palavra é a mesma. Vale ajustar um dos dois textos antes de 05/01.
- **Exemplo do campo `curadoria.testado` no README do site** ("testado por 21 dias pela May") contradiz a regra da seção 4. Trocar o exemplo ou deixar claro que só vale com teste real.
- **Migração das categorias** do site para os códigos novos (seção 6).

## 14. Glossário

- **Recomendo / Testar antes / A decidir / Confirmar nome / Descartar:** status da planilha. Só "Recomendo" vai para o site.
- **Lista May / Sugestão / Dúvida:** de onde veio o produto.
- **Loja oficial:** loja com selo da marca no Mercado Livre (endereço `mercadolivre.com.br/loja/<marca>`) ou na Shopee.
- **Selo do clube:** "aprovado pelo clube", abre a ficha de curadoria.
- **Achados das 5:** post ou mensagem diária com até 3 ofertas.
