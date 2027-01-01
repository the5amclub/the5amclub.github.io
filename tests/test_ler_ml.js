// Roda o robo/ler_ml.js de verdade com uma página falsa do Mercado Livre. Uso: node tests/test_ler_ml.js
const fs = require("fs"), assert = require("assert"), path = require("path");
const src = fs.readFileSync(path.join(__dirname, "..", "robo", "ler_ml.js"), "utf8");

const money = v => ({ className: "", parentElement: null, getAttribute: () => v + " reais" });
const el = (tagName, text, amounts, parent) => ({ tagName, innerText: text, parentElement: parent,
  querySelector: () => amounts[0] || null, querySelectorAll: () => amounts });
// página: card com o botão "Ir para produto" dentro de um body que tem outras coisas
function page({ card = "Produto R$ 50", price = 50, href = "https://www.mercadolivre.com.br/up/MLBU1?pdp_filters=item_id:MLB10", outside = "" }) {
  const body = el("BODY", card + " " + outside, [money(19)], null);
  const box = el("DIV", card, price ? [money(price)] : [], body);
  const bt = { textContent: "Ir para produto", tagName: "A", href, parentElement: box, querySelector: () => null };
  body.innerText = card + " Ir para produto " + outside;
  return { body, querySelectorAll: () => [bt] };
}

async function ler(pages, so) {
  const items = Object.keys(pages).map(c => ({ url: "https://meli.la/" + c, price: 40,
    link: "https://www.mercadolivre.com.br/up/MLBU1?pdp_filters=item_id:MLB10&matt_word=x" }));
  global.window = so ? { __SO: so } : {};
  global.fetch = async () => ({ json: async () => ({ categories: [{ items }] }) });
  global.document = { body: { appendChild() {} }, createElement: () => {
    const f = { style: {}, remove() {}, set src(u) { this.contentDocument = pages[u.split("/").pop()]; } };
    return f; } };
  await eval(src);
  while (!window.__fin) await new Promise(r => setTimeout(r, 100));
  const out = window.__txt.split("\n");
  return { out, linha: c => out.find(l => l.startsWith(c + "|")), nc: (out.find(l => l.startsWith("#NC=")) || "").slice(4).split(",") };
}

(async () => {
  const r = await ler({
    ok: page({}),
    cupom: page({ outside: "Cupom indisponível" }),
    pausa: page({ card: "Anúncio pausado", price: null }),
    esgot: page({ card: "Produto R$ 50 Esgotado" }),
    semp: page({ card: "Produto sem valor", price: null }),
    troca: page({ href: "https://www.mercadolivre.com.br/up/MLBU9?pdp_filters=item_id:MLB99" }),
  });
  assert.match(r.linha("ok"), /^ok\|50/);
  assert.match(r.linha("cupom"), /^cupom\|50/, "aviso fora do card não pausa");
  assert.strictEqual(r.linha("pausa"), "pausa|P");
  assert.strictEqual(r.linha("esgot"), "esgot|P", "esgotado com preço é indisponível");
  assert(r.nc.includes("semp") && !r.linha("semp"), "não pega preço de outro item");
  assert.strictEqual(r.linha("troca"), "troca|T", "botão aponta para outro anúncio");
  assert.match(r.out[0], /^#N=6,\d+$/);

  const s = await ler({ a: page({}), b: page({}) }, ["b"]);
  assert(s.out.includes("#SO=b") && !s.linha("a") && s.linha("b"));
  console.log("ler_ml: ok");
})().catch(e => { console.error(e.message); process.exit(1); });
