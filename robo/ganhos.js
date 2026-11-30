/* Leitura da página do produto no Mercado Livre (aba aberta no endereço do campo "link").
   Rodar no javascript da aba depois que a página carregar. Devolve só o que a página mostra:
   comissão da barra de afiliado ("GANHOS 16%" / "GANHOS EXTRAS 20%"), vendidos e o id da foto.
   A barra só aparece na navegação de verdade (não vem no fetch da página) e às vezes não aparece:
   sem barra, comissao = null e o aplicar mantém o valor anterior. */
(async () => {
  await new Promise(r => setTimeout(r, 1500));
  const T = document.body.innerText;
  const g = T.match(/GANHOS(\s+EXTRAS)?\s*(\d+)\s*%/i);
  const sub = (document.querySelector(".ui-pdp-subtitle") || {}).textContent || "";
  const v = sub.match(/\+?\s*([\d.]+)\s*(mil)?\s*vendidos?/i);
  const vendidos = v ? Math.round(parseFloat(v[1].replace(/\./g, "")) * (v[2] ? 1000 : 1)) : null;
  const og = ((document.querySelector('meta[property="og:image"]') || {}).content || "").match(/D_NQ_NP_(?:2X_)?(\d+-ML[AB]\d+_\d+)/);
  return JSON.stringify({ comissao: g ? +g[2] : null, comissao_extra: !!(g && g[1]), vendidos, img_ml: og ? og[1] : null });
})()
