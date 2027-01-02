let FRESH_HOURS = 30; // sobrescrito por fresh_hours no products.json
const RANGE_DAYS = 30;
const brl = v => v.toLocaleString("pt-BR",{style:"currency",currency:"BRL"});
const brl0 = v => v.toLocaleString("pt-BR",{style:"currency",currency:"BRL",maximumFractionDigits:0});
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const slug = s => String(s).normalize("NFD").replace(/[̀-ͯ]/g,"").toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"");
const COLORS = ["rosa","sunrise","lima","ceu","matcha"];
const ITEMS = {};   // id -> {it, cat}
let sealN = 0;

// movimento: só animação, sem mudar o visual. Respeita "reduzir movimento".
const CALMO = matchMedia("(prefers-reduced-motion: reduce)");
const EASE = "cubic-bezier(.2,.8,.2,1)";
function contar(el, n, fmt){ // número que sobe até o valor final
  if(!el) return;
  const de = +(el.dataset.n||0); el.dataset.n = n;
  if(CALMO.matches || de===n){ el.textContent = fmt(n); return; }
  const t0 = performance.now(), dur = 380;
  cancelAnimationFrame(el._raf);
  const passo = t => { const k = Math.min(1,(t-t0)/dur), e = 1-Math.pow(1-k,3);
    el.textContent = fmt(Math.round(de+(n-de)*e)); if(k<1) el._raf = requestAnimationFrame(passo); };
  el._raf = requestAnimationFrame(passo);
}
function deslizar(el, dir){ // conteúdo entra pelo lado da aba escolhida
  if(!el || CALMO.matches || !dir) return;
  el.animate([{transform:`translateX(${dir*28}px)`,opacity:0},{transform:"none",opacity:1}],{duration:280,easing:EASE});
}
function posicoes(grid){ const m = new Map(); grid.querySelectorAll(".card[data-id]").forEach(c=>m.set(c.dataset.id, c.getBoundingClientRect())); return m; }
function reordenar(grid, antes){ // FLIP: cada card vai da posição antiga para a nova
  if(CALMO.matches || !antes.size) return;
  grid.querySelectorAll(".card[data-id]").forEach((c,i)=>{
    const a = antes.get(c.dataset.id), b = c.getBoundingClientRect();
    if(a){ const dx=a.left-b.left, dy=a.top-b.top; if(dx||dy) c.animate([{transform:`translate(${dx}px,${dy}px)`},{transform:"none"}],{duration:360,easing:EASE}); }
    else if(b.top < innerHeight) c.animate([{opacity:0,transform:"scale(.96)"},{opacity:1,transform:"none"}],{duration:260,delay:Math.min(i,8)*25,easing:EASE,fill:"backwards"});
  });
}
function magnetico(){ // botão puxa um pouco o cursor, só com mouse
  if(CALMO.matches || !matchMedia("(hover:hover) and (pointer:fine)").matches) return;
  document.addEventListener("pointermove", e=>{
    const b = e.target.closest && e.target.closest(".see-all,.btn");
    document.querySelectorAll(".mag").forEach(x=>{ if(x!==b){ x.classList.remove("mag"); x.style.translate=""; } });
    if(!b) return;
    const r = b.getBoundingClientRect(), x = (e.clientX-r.left-r.width/2)/r.width, y = (e.clientY-r.top-r.height/2)/r.height;
    b.classList.add("mag"); b.style.translate = `${(x*8).toFixed(1)}px ${(y*6).toFixed(1)}px`;
  }, {passive:true});
}
magnetico();

function ago(iso){
  const m = Math.max(1, Math.round((Date.now()-new Date(iso).getTime())/60000));
  if(m<60) return `há ${m} min`;
  const h = Math.round(m/60); if(h<48) return `há ${h} h`;
  return `há ${Math.round(h/24)} dias`;
}
function rangeOk(it){
  if(!it.seen || !it.seen.length || !it.ref_high) return false;
  const last = Math.max(...it.seen.map(x=>new Date(x.t).getTime()));
  return (Date.now()-last) < RANGE_DAYS*864e5;
}
/* ---------- Uma loja por produto: a melhor oferta entre ML e Shopee ----------
   O produto pode ter a outra loja em "alt" (mesmos campos de preço). Na tela entra só a oferta
   mais barata com preço atualizado, com o link e o selo daquela loja. Empate: a de maior comissão. */
const OFFER_KEYS = ["url","link","store","official","price","original_price","pix_price","price_note","event","available","checked_at","price_source","seen","ref_high","lowest_30d","vendidos","comissao"];
const lidoAgora = o => !!o.checked_at && (Date.now()-new Date(o.checked_at).getTime()) < FRESH_HOURS*3600e3;
const isFresh = o => !!(o && o.url && o.available!==false && o.price && lidoAgora(o));
const bestOf = o => o.pix_price || o.price;
function pickOffer(it){
  const alt = it.alt && it.alt.url ? it.alt : null;
  if(!alt) return it;
  const a = isFresh(it), b = isFresh(alt);
  let win = it;
  if(b && (!a || bestOf(alt) < bestOf(it) || (bestOf(alt)===bestOf(it) && (alt.comissao||0) > (it.comissao||0)))) win = alt;
  const lose = win===it ? alt : it;
  const view = {...it};
  if(win===alt){ for(const k of OFFER_KEYS){ view[k] = alt[k]; } if(!alt.link) delete view.link; }
  if(isFresh(lose)) view._other = {store: lose.store || "Mercado Livre", best: bestOf(lose)};
  return view;
}
/* destaques: os mais vendidos de cada categoria; empate decidido pelo ganho por venda */
const ganhoVenda = it => { const p = isFresh(it) ? bestOf(it) : (it.price||0); return p * (it.comissao||0) / 100; };
const score = it => it.url && !it.em_breve ? (it.vendidos||0) * 1e4 + Math.min(ganhoVenda(it), 9999) : -1;

function priceInfo(it){
  const fresh = !it.em_breve && isFresh(it);
  const best = fresh ? (it.pix_price || it.price) : null;
  const ref = fresh && it.original_price && it.original_price > best ? it.original_price : null;
  const pct = ref ? Math.round((1-best/ref)*100) : 0;
  return {fresh, best, ref, pct};
}
const storeName = it => it.store==="Shopee" ? "Shopee" : "Mercado Livre";
const storeIn = it => it.store==="Shopee" ? "na Shopee" : "no Mercado Livre";
const storeBadge = it => `<span class="store ${it.store==="Shopee"?"sh":"ml"}">${storeName(it)}</span>`;
// Foto do produto. Quando a automação de foto regerada existir, basta preencher "img_clube" no products.json.
// Linha escrita à mão no card: o "por que entrou" da curadoria; sem ele, a descrição sem a nota da loja (que vai pra ficha).
const shortSpec = s => String(s||"").replace(/\.?\s*Nota\s+\d.*$/i,"").trim() || s;
/* link que o cliente abre: direto no anúncio quando houver (it.link), senão o link de afiliado (it.url) */
const go = it => it.link || it.url;
/* "em breve": o anúncio saiu do ar e ainda não há outro confiável; o card não leva para a loja */
const outAttrs = (it, rel) => it.em_breve ? `href="#ficha-${it._id}" data-ficha="${it._id}"` : `href="${esc(go(it))}" ${rel}`;
const localPhoto = it => it.img_clube || it.img;
const photo = it => localPhoto(it) || (it.img_ml ? `https://http2.mlstatic.com/D_NQ_NP_2X_${it.img_ml}-F.webp` : it.img_shopee ? `https://down-br.img.susercontent.com/file/${it.img_shopee}` : null);
// versão pequena (360 px) gerada por robo/fotos.py em assets/img/sm/
const localSmall = src => src.replace("assets/img/", "assets/img/sm/");
/* Foto do anúncio direto da loja (img_ml / img_shopee, atualizados pelo robô); a foto local fica de reserva. */
const ML_IMG = id => [`https://http2.mlstatic.com/D_NQ_NP_${id}-O.webp`, `https://http2.mlstatic.com/D_NQ_NP_2X_${id}-F.webp`];
const SH_IMG = id => [`https://down-br.img.susercontent.com/file/${id}_tn`, `https://down-br.img.susercontent.com/file/${id}`];
function pics(it){
  if(it.img_ml) return ML_IMG(it.img_ml);
  if(it.img_shopee) return SH_IMG(it.img_shopee);
  const src = localPhoto(it); return src ? [localSmall(src), src] : null;
}
const small = it => { const p = pics(it); return p ? p[0] : ""; };
const fallback = it => { const src = localPhoto(it); return src && (it.img_ml || it.img_shopee) ? ` onerror="this.onerror=null;this.removeAttribute('srcset');this.src='${localSmall(src)}'"` : ""; };
/* foco: "x% y% zoom" para aproximar o produto quando a foto da loja tem sobra ou texto nas bordas */
const focoStyle = it => { if(!it.foco) return ""; const [x="50%", y="50%", z="1"] = String(it.foco).split(/\s+/); return ` style="--fx:${esc(x)};--fy:${esc(y)};--z:${esc(z)}"`; };
const imgSet = (it, sizes) => { const [sm, lg] = pics(it); return `src="${sm}" srcset="${sm} 500w, ${lg} 1200w" sizes="${sizes}"${fallback(it)}${focoStyle(it)}`; };

function sealSvg(){
  const id = "sp" + (++sealN);
  return `<svg viewBox="0 0 100 100" aria-hidden="true"><defs><path id="${id}t" d="M50 50 m-36 0 a36 36 0 1 1 72 0 a36 36 0 1 1 -72 0"/></defs>
    <circle cx="50" cy="50" r="49" fill="#CADB4E"/>
    <text font-family="DM Sans, sans-serif" font-weight="700" font-size="8.7" letter-spacing="1.35" fill="#1F3D2B"><textPath href="#${id}t">APROVADO PELO CLUBE ✦ THE 5AM CLUB ✦ </textPath></text>
    <g transform="translate(37 38) scale(.26)"><circle cx="50" cy="50" r="50" fill="#F79A3E" clip-path="url(#reflexo)"/></g></svg>`;
}

/* selo "loja oficial": roseta lima com check, chama atenção sem pesar na foto */
const ROSETA = (()=>{ let d=""; for(let i=0;i<24;i++){ const r = i%2 ? 8.6 : 10, a = Math.PI*i/12; d += (i?"L":"M") + (12+r*Math.cos(a)).toFixed(2) + " " + (12+r*Math.sin(a)).toFixed(2); } return `<svg class="roseta" viewBox="0 0 24 24" aria-hidden="true"><path d="${d}Z" fill="#CADB4E"/><path d="M7.6 12.3l3 3 5.8-6" fill="none" stroke="#1F3D2B" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"/></svg>`; })();

function card(it, cat){
  const id = it._id;
  const {fresh, best, ref, pct} = priceInfo(it);
  const chips = [];
  if(pct>=5) chips.push(`<span class="tag hot">-${pct}%</span>`);
  if(fresh && it.event) chips.push(`<span class="tag ev">${esc(it.event)}</span>`);
  if(fresh && it.lowest_30d) chips.push(`<span class="tag low">menor preço em 30 dias</span>`);
  const rel = `target="_blank" rel="nofollow sponsored noopener"`;
  let deal;
  const outRecent = it.available===false && lidoAgora(it);
  if(it.em_breve){
    chips.length = 0; chips.push(`<span class="tag">em breve</span>`);
    deal = `<div class="deal"><span class="lbl">em breve</span><span class="seen">A gente está procurando um anúncio confiável deste produto.</span></div>`;
  } else if(outRecent){
    deal = `<div class="deal"><span class="lbl">indisponível no momento</span>
      <span class="seen">Anúncio pausado ou sem estoque na checagem ${ago(it.checked_at)}. Pode voltar a qualquer hora.</span></div>
      <a class="buy" href="${esc(go(it))}" ${rel}>ver <span class="s-short">na loja</span><span class="s-long">${storeIn(it)}</span> ↗</a>`;
  } else if(fresh){
    const note = it.pix_price ? `no Pix · ${brl(it.price)} em outros meios` : (it.price_note||"");
    deal = `<div class="deal"><div class="row1"><span class="now">${brl(best)}</span>${ref?`<span class="was">${brl(ref)}</span>`:""}</div>
      ${ref?`<span class="save">economize ${brl(ref-best)}</span>`:""}
      ${note?`<span class="pay">${esc(note)}</span>`:""}
      <span class="seen">Preço atualizado ${ago(it.checked_at)}</span>${it._other?`<span class="other">${it._other.store==="Shopee"?"na Shopee":"no Mercado Livre"}: ${brl(it._other.best)}</span>`:""}</div>
      <a class="buy" href="${esc(go(it))}" ${rel}>ver <span class="s-short">na loja</span><span class="s-long">${storeIn(it)}</span> ↗</a>`;
  } else if(rangeOk(it)){
    const lo = Math.floor(Math.min(...it.seen.map(x=>x.p))), hi = it.ref_high;
    const last = new Date(Math.max(...it.seen.map(x=>new Date(x.t).getTime())));
    deal = `<div class="deal"><span class="lbl">faixa de preço</span><span class="range">${brl0(lo)===brl0(hi)?brl0(hi):`${brl0(lo)} <i>a</i> ${brl0(hi)}`}</span>
      <span class="seen">Referência de ${last.toLocaleDateString("pt-BR",{day:"2-digit",month:"2-digit"})}. Confira o valor de hoje na loja.</span></div>
      <a class="buy" href="${esc(go(it))}" ${rel}>preço de hoje <span class="s-long">${storeIn(it)}</span> ↗</a>`;
  } else {
    deal = `<a class="buy" href="${esc(go(it))}" ${rel}>ver preço <span class="s-long">${storeIn(it)}</span> ↗</a>`;
  }
  return `<article class="card" data-id="${esc(id)}" data-f="${esc(it.f)}">
    <div class="media">
      <a class="art-link" ${outAttrs(it, rel)} aria-label="Ver ${esc(it.n)} ${storeIn(it)}"><div class="art">${photo(it)?`<img ${imgSet(it, "(min-width:640px) 260px, 50vw")} alt="${esc(it.n)}" loading="lazy" decoding="async" width="720" height="720">`:`<svg aria-hidden="true"><use href="#${cat.icon}"/></svg>`}</div></a>
      ${chips.length?`<div class="tags">${chips.join("")}</div>`:""}
      ${it.official&&!it.em_breve?`<span class="official">${ROSETA}loja oficial</span>`:""}
      <button class="seal" type="button" data-ficha="${id}" aria-label="Aprovado pelo The 5am Club: ver a ficha de ${esc(it.n)}">${sealSvg()}</button>
    </div>
    <div class="body">
      ${it.marca?`<span class="brand">${esc(it.marca)}</span>`:""}
      <h3><a class="title-link" ${outAttrs(it, rel)}>${esc(it.n)}</a></h3>
      ${it.opcoes?`<p class="opts"><i aria-hidden="true"></i>mais opções: ${esc(it.opcoes)}</p>`:""}
      <button class="open-ficha" type="button" data-ficha="${id}">ver ficha do clube</button>
      <div class="where">${storeBadge(it)}</div>
      ${deal}
    </div>
  </article>`;
}

/* ---------- Ficha do clube (abre pelo selo; o card continua levando direto pra loja) ---------- */
function autoChecks(it){
  const out = [];
  if(it.official) out.push("loja oficial");
  const nota = /Nota\s*(\d[,.]\d)/i.exec(it.s||""); if(nota) out.push(`nota ${nota[1]} de quem comprou`);
  const vend = /mais de ([\d.,]+\s*(mil)?)\s*vendidos/i.exec(it.s||""); if(vend) out.push(`mais de ${vend[1].trim()} vendidos`);
  if(it.checked_at) out.push(`preço conferido em ${new Date(it.checked_at).toLocaleDateString("pt-BR",{day:"2-digit",month:"2-digit"})}`);
  return out;
}
function dots(n){ n = Math.max(0, Math.min(5, Math.round(+n||0))); return `<span class="dots" aria-label="${n} de 5">${[1,2,3,4,5].map(i=>`<i class="${i<=n?"":"off"}"></i>`).join("")}</span>`; }
const resumo = it => { const c = it.curadoria || {}; return c.resumo || c.por_que || shortSpec(it.s); };
const ficha = document.getElementById("ficha");
function openFicha(id, push=true){
  const rec = ITEMS[id]; if(!rec) return;
  const {it, cat} = rec, cur = it.curadoria || {};
  const {fresh, best, ref} = priceInfo(it);
  const notas = Object.entries(cur.notas||{}).filter(([,v])=>v!=null && v!=="");
  const media = notas.length ? (notas.reduce((a,[,v])=>a+ +v,0)/notas.length).toLocaleString("pt-BR",{minimumFractionDigits:1,maximumFractionDigits:1}) : null;
  const checks = [...autoChecks(it), ...(cur.checou||[])];
  const m = catMeta(cat);
  ficha.innerHTML = `<div class="ficha-in">
    <div class="ficha-scroll">
      <div class="f-top" style="background:${m.cor}">
        <button class="f-close" type="button" aria-label="Fechar ficha" data-close><svg width="18" height="18" viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7" fill="none" stroke="#1F3D2B" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg></button>
        <div class="pic">${photo(it)?`<img ${imgSet(it, "220px")} alt="${esc(it.n)}" decoding="async">`:""}<div class="f-seal">${sealSvg()}</div></div>
      </div>
      <div class="f-body">
        <div class="f-kicker">${it.marca?esc(it.marca)+" · ":""}${esc(m.nome)}</div>
        <h2>${esc(it.n)}</h2>
        ${it.opcoes?`<p class="opts"><i aria-hidden="true"></i>mais opções: ${esc(it.opcoes)}</p>`:""}
        <div class="f-why"><div class="lbl">em resumo</div><p class="txt">${esc(resumo(it))}</p></div>
        ${notas.length?`<div><div class="f-h"><h3>nota do clube</h3><span class="score">${media}<small>/5</small></span></div>
          <div class="notes">${notas.map(([k,v])=>`<div class="note">${esc(k)}${dots(v)}</div>`).join("")}</div></div>`:""}
        ${checks.length?`<div><div class="f-h"><h3>o que a gente checou</h3></div>
          <div class="checks">${checks.map(c=>`<span class="check"><svg width="12" height="12"><use href="#i-check"/></svg>${esc(c)}</span>`).join("")}</div></div>`:""}
      </div>
    </div>
    <div class="f-buy">
      <div class="top">
        <div class="badges">${storeBadge(it)}${it.official?`<span class="of">✓ loja oficial</span>`:""}</div>
        ${fresh?`<div class="p"><b>${brl(best)}</b>${ref?`<s>${brl(ref)}</s>`:""}</div>`:""}
      </div>
      ${it.em_breve?"":fresh?`<div class="note2">Preço atualizado ${ago(it.checked_at)}. Pode mudar na loja.</div>`:`<div class="note2">O preço muda com as promoções: confira o valor de hoje na loja.</div>`}
      ${it.em_breve?`<div class="note2">em breve: a gente está procurando um anúncio confiável deste produto.</div>`:`<a class="btn" href="${esc(go(it))}" target="_blank" rel="nofollow sponsored noopener">comprar ${storeIn(it)} ↗</a>`}
    </div>
  </div>`;
  if(!ficha.open) ficha.showModal();
  ficha.querySelector(".ficha-scroll").scrollTop = 0;
  if(push) history.replaceState(null, "", "#ficha-" + id);
}
ficha.addEventListener("click", e=>{ if(e.target===ficha || e.target.closest("[data-close]")) ficha.close(); });
ficha.addEventListener("close", ()=>{ if(location.hash.startsWith("#ficha-")) history.replaceState(null, "", location.pathname + location.search); });
document.addEventListener("click", e=>{ const b = e.target.closest("[data-ficha]"); if(b){ e.preventDefault(); openFicha(b.dataset.ficha); } });

/* ---------- Compre pela sua rotina ---------- */
function momentItems(m, CATS){
  const out = [];
  for(const r of (m.regras||[])){
    // regra por momento do dia ({"m":"5h00"}): pega o momento principal de qualquer categoria
    for(const c of CATS){
      if(r.cat && c.id!==r.cat) continue;
      for(const it of c.items) if(it.url && (!r.f || it.f===r.f) && (!r.m || it.momento===r.m) && !out.some(o=>o.it===it)) out.push({it, cat:c});
    }
  }
  return out;
}
function renderManha(MANHA, CATS){
  const times = document.getElementById("times"), box = document.getElementById("moment");
  if(!MANHA || !MANHA.length){ document.getElementById("manha").hidden = true; return; }
  const lists = MANHA.map(m=>momentItems(m, CATS));
  times.innerHTML = MANHA.map((m,i)=>{
    const cor = COLORS.includes(m.cor) ? m.cor : "lima";
    return `<button type="button" class="tc bg-${cor}${cor==="matcha"?" inv":""}" data-m="${i}" aria-pressed="false">
      <svg class="rays" viewBox="0 0 60 40" aria-hidden="true"><use href="#i-rays"/></svg>
      <span class="n">${String(i+1).padStart(2,"0")}</span>
      <span class="t">${esc(m.titulo)}</span>${m.sub?`<span class="l">${esc(m.sub)}</span>`:""}</button>`;
  }).join("");
  let atual = -1;
  function pick(i){
    const dir = atual<0 ? 0 : Math.sign(i-atual); atual = i;
    times.querySelectorAll(".tc").forEach(b=>b.setAttribute("aria-pressed", b.dataset.m==i));
    const m = MANHA[i], list = lists[i];
    box.innerHTML = `<div class="moment-head"><p>${esc(m.titulo)}</p><span class="hand">${list.length} ${list.length===1?"aprovado":"aprovados"}</span></div>
      <div class="grid">${list.slice().sort((a,b)=>score(b.it)-score(a.it)).slice(0,4).map(x=>card(x.it, x.cat)).join("")}</div>`;
    deslizar(box.querySelector(".grid"), dir);
  }
  times.addEventListener("click", e=>{ const b = e.target.closest(".tc"); if(b) pick(+b.dataset.m); });
  pick(0);
}

/* ---------- Categorias: nome, ícone e cor iguais aos da faixa de categorias ---------- */
const CAT_ORDER = ["skin","corpo-cabelo","moda","suplementos","alimentacao","equipamentos-tech"];
const CAT_META = {
  skin:{nome:"skincare", cor:"var(--cat-skin)"},
  "corpo-cabelo":{nome:"corpo e cabelo", cor:"var(--cat-corpo-cabelo)"},
  moda:{nome:"moda fit", cor:"var(--cat-moda)"},
  suplementos:{nome:"suplementos", cor:"var(--cat-suplementos)"},
  alimentacao:{nome:"alimentação", cor:"var(--cat-alimentacao)", inv:true},
  "equipamentos-tech":{nome:"equipamentos e tech", cor:"var(--cat-equipamentos-tech)"},
};
/* endereços antigos das categorias (links compartilhados antes da migração de 30/11/2026) */
const OLD_CAT = {skincare:"skin", equipamentos:"equipamentos-tech", acessorios:"equipamentos-tech"};
const catMeta = c => { const m = CAT_META[c.id] || {nome:String(c.title||"").toLowerCase(), cor:"var(--ceu)"}; return {...m, cor: m.inv ? "var(--ceu)" : m.cor}; };
const catIcon = c => { const m = CAT_META[c.id] || {}; return `<span class="c ${m.inv?"inv":""}" style="background:${m.cor||"var(--ceu)"}"><svg aria-hidden="true"><use href="#${c.icon}"/></svg></span>`; };
const catUrl = c => `categoria.html?c=${encodeURIComponent(c.id)}`;
const real = c => c.items.filter(it=>it.url);   // o "em breve" sem link não aparece mais
const countTxt = n => `${n} ${n===1?"aprovado":"aprovados"} pelo clube`;
/* nomes das subcategorias na tela (o código no products.json continua o mesmo) */
const SUB_NOME = {"Ritual e ferramentas":"ritual e ferramentas", "Proteína":"whey e proteína"};
const subNome = f => (SUB_NOME[f] || f).toLowerCase();
const catHead = (c, tag) => `<div class="cat-head">${catIcon(c)}<div><${tag}>${esc(catMeta(c).nome)}</${tag}><span class="count"><svg width="13" height="13" style="color:var(--sunrise)"><use href="#i-spark"/></svg>${countTxt(real(c).length)}</span></div></div>`;

/* ---------- Home: 4 destaques por categoria; o resto fica na página da categoria ---------- */
const TOP_N = 4;
function render(CATS){
  // categoria sem produto ainda não aparece na faixa de categorias
  document.querySelectorAll(".rail [data-cat]").forEach(a=>{ const c = CATS.find(x=>x.id===a.dataset.cat); a.hidden = !c || !real(c).length; });
  document.getElementById("shelves").innerHTML = CATS.filter(c=>real(c).length).map(c => {
    const list = real(c);
    return `<section class="shelf" id="${c.id}">
    <div class="wrap">
      ${catHead(c, "h2")}
      <div class="grid">${list.slice(0,TOP_N).map(it=>card(it,c)).join("")}</div>
      ${list.length>TOP_N?`<a class="see-all" href="${catUrl(c)}">ver todos de ${esc(catMeta(c).nome)} (${list.length}) →</a>`:""}
    </div>
  </section>`; }).join("");
}

/* ---------- Página da categoria: subcategoria, ordenação e carregamento aos poucos ---------- */
const PAGE = 12;
const SORTS = {
  relevancia: {nome:"relevância", fn:(a,b)=>score(b)-score(a)},
  desconto:   {nome:"maior desconto", fn:(a,b)=>priceInfo(b).pct-priceInfo(a).pct || score(b)-score(a)},
  menor:      {nome:"menor preço", fn:(a,b)=>(priceInfo(a).best??1e9)-(priceInfo(b).best??1e9)},
  maior:      {nome:"maior preço", fn:(a,b)=>(priceInfo(b).best??-1)-(priceInfo(a).best??-1)},
  oficial:    {nome:"loja oficial primeiro", fn:(a,b)=>(!!b.official)-(!!a.official) || score(b)-score(a)},
};
function renderCategoria(CATS){
  const pedido = new URLSearchParams(location.search).get("c"), id = OLD_CAT[pedido] || pedido;
  const c = CATS.find(x=>x.id===id);
  if(c && id!==pedido) history.replaceState(null, "", catUrl(c) + location.hash);
  if(!c){ location.replace("./"); return null; }
  const m = catMeta(c), all = real(c);
  document.title = `${m.nome} · The 5am Club`;
  document.getElementById("catHead").innerHTML = catHead(c, "h1");
  const subs = (c.filters||[]).filter(f=>f!=="Todos" && all.some(it=>it.f===f));
  const chips = document.getElementById("subs");
  chips.innerHTML = subs.length>1 ? [`<button type="button" class="chip" aria-pressed="true" data-filter="*">todos</button>`, ...subs.map(f=>`<button type="button" class="chip" aria-pressed="false" data-filter="${esc(f)}">${esc(subNome(f))}</button>`)].join("") : "";
  const sel = document.getElementById("ordem");
  sel.innerHTML = Object.entries(SORTS).map(([k,v])=>`<option value="${k}">${v.nome}</option>`).join("");
  const grid = document.getElementById("lista"), more = document.getElementById("maisProdutos"), info = document.getElementById("listaInfo");
  const st = {f:"*", q:"", sort:"relevancia", shown:0, list:[]};
  function apply(){
    const words = norm(st.q).split(/\s+/).filter(Boolean);
    st.list = all.filter(it => (st.f==="*" || it.f===st.f) && words.every(w=>searchText(it, c).includes(w))).sort(SORTS[st.sort].fn);
    const antes = posicoes(grid);
    st.shown = 0; grid.innerHTML = ""; page(); reordenar(grid, antes);
    const n = st.list.length;
    if(n) contar(info, n, k=>`${k} ${k===1?"produto":"produtos"}`); else { info.textContent = ""; info.dataset.n = 0; }
    document.getElementById("listaVazia").hidden = !!st.list.length;
  }
  function page(){
    const next = st.list.slice(st.shown, st.shown+PAGE);
    grid.insertAdjacentHTML("beforeend", next.map(it=>card(it,c)).join(""));
    st.shown += next.length;
    more.hidden = st.shown >= st.list.length;
  }
  chips.addEventListener("click", e=>{ const b = e.target.closest(".chip"); if(!b) return; chips.querySelectorAll(".chip").forEach(x=>x.setAttribute("aria-pressed", x===b)); st.f = b.dataset.filter; apply(); });
  sel.addEventListener("change", ()=>{ st.sort = sel.value; apply(); });
  more.addEventListener("click", page);
  if("IntersectionObserver" in window) new IntersectionObserver(es=>{ if(es.some(e=>e.isIntersecting) && !more.hidden) page(); }, {rootMargin:"600px"}).observe(more);
  apply();
  return q => { st.q = q; apply(); return st.list.length; };
}

/* ---------- Busca (lupa do cabeçalho) ---------- */
const norm = t => (t||"").toString().normalize("NFD").replace(/[̀-ͯ]/g,"").toLowerCase();
const searchText = (it, c) => it._q || (it._q = norm([it.n, it.s, it.f, subNome(it.f||""), it.marca, it.opcoes, c.title, catMeta(c).nome, (it.curadoria||{}).resumo].join(" ")));
function setupSearch(CATS, filtrarCategoria){
  const input = document.getElementById("busca"), clr = document.getElementById("buscaLimpar"), info = document.getElementById("buscaInfo");
  const box = document.getElementById("resultados");
  let t;
  function run(push){
    const q = input.value.trim(), words = norm(q).split(/\s+/).filter(Boolean);
    clr.hidden = !q;
    let n = 0;
    if(filtrarCategoria){ n = filtrarCategoria(q); }
    else {
      document.body.classList.toggle("searching", !!q);
      const hits = [];
      if(q) for(const c of CATS) for(const it of real(c)) if(words.every(w=>searchText(it, c).includes(w))) hits.push({it, c});
      n = hits.length;
      box.innerHTML = !q ? "" : n ? `<div class="wrap"><div class="grid">${hits.sort((a,b)=>score(b.it)-score(a.it)).map(x=>card(x.it, x.c)).join("")}</div></div>`
        : `<div class="wrap search-empty">Nada encontrado para <b>“${esc(q)}”</b>. Tente outra palavra, como <i>protetor</i>, <i>legging</i> ou <i>whey</i>.</div>`;
    }
    info.textContent = q ? (n ? `${n} ${n===1?"produto encontrado":"produtos encontrados"}` : "nenhum produto encontrado") : "";
    if(push!==false){
      const u = new URL(location); q ? u.searchParams.set("q", q) : u.searchParams.delete("q"); u.hash = "";
      history.replaceState(null, "", u);
    }
  }
  input.addEventListener("input", ()=>{ clearTimeout(t); t = setTimeout(run, 120); if(!filtrarCategoria && input.value.trim()) window.scrollTo({top:0}); });
  input.addEventListener("keydown", e=>{ if(e.key==="Enter"){ e.preventDefault(); run(); input.blur(); } if(e.key==="Escape"){ abrir(false); } });
  clr.addEventListener("click", ()=>{ input.value=""; run(); input.focus(); });
  const lupa = document.getElementById("abreBusca"), caixa = document.getElementById("caixaBusca");
  function abrir(on){ caixa.hidden = !on; lupa.setAttribute("aria-expanded", on); if(on) input.focus(); else if(input.value){ input.value=""; run(); } }
  lupa.addEventListener("click", ()=>abrir(caixa.hidden));
  const q0 = new URLSearchParams(location.search).get("q");
  if(q0){ input.value = q0; caixa.hidden = false; lupa.setAttribute("aria-expanded", true); run(false); }
}

/* ---------- Dados estruturados para o Google (Product + Offer) ----------
   Gerados a partir do products.json, só com o que é verdade: nome, marca, foto, loja e o preço lido pelo robô.
   Sem nota nem avaliação (o clube não dá nota de uso). Produto sem preço atualizado fica de fora. */
function seoData(CATS){
  const abs = u => u && !/^https?:/.test(u) ? new URL(u, location.origin + "/").href : u;
  const list = [];
  for(const c of CATS) for(const it of c.items){
    // só produto de marca: o Google pede um identificador (marca ou GTIN), e item genérico não tem
    if(!it.url || !photo(it) || !it.marca) continue;
    const {fresh, best} = priceInfo(it);
    // sem preço atualizado não entra: o Google exige "offers" (o clube não usa nota nem avaliação)
    if(!fresh) continue;
    const prod = {"@type":"Product", name: it.n, image: abs(pics(it)[1]), category: c.title,
      url: location.origin + "/#ficha-" + it._id, description: resumo(it) || it.n};
    prod.brand = {"@type":"Brand", name: it.marca};
    prod.offers = {"@type":"Offer", price: best.toFixed(2), priceCurrency:"BRL", url: go(it),
      availability:"https://schema.org/InStock", seller:{"@type":"Organization", name: storeName(it)}};
    list.push(prod);
  }
  const el = document.createElement("script"); el.type = "application/ld+json"; el.id = "ld-produtos";
  el.textContent = JSON.stringify({"@context":"https://schema.org","@type":"ItemList","name":"Curadoria The 5am Club",
    itemListElement: list.map((p,i)=>({"@type":"ListItem", position:i+1, item:p}))});
  document.head.appendChild(el);
}

fetch("data/products.json", {cache:"no-store"}).then(r=>r.json()).then(d=>{
  if(d.fresh_hours) FRESH_HOURS = d.fresh_hours;
  const CATS = d.categories.slice().sort((a,b)=>{ const i = x => { const k = CAT_ORDER.indexOf(x.id); return k<0 ? 99 : k; }; return i(a)-i(b); });
  for(const c of CATS){
    c.items = c.items.map(pickOffer);
    // destaques primeiro: mais vendidos (empate: ganho por venda); quem ainda não tem dado fica na ordem da curadoria
    const pos = new Map(c.items.map((it,i)=>[it,i]));
    c.items.sort((a,b)=> (score(b)-score(a)) || (pos.get(a)-pos.get(b)));
  }
  for(const c of CATS) for(const it of c.items){
    let id = slug(it.n), k = 2; while(ITEMS[id]) id = slug(it.n) + "-" + (k++);
    it._id = id; ITEMS[id] = {it, cat:c};
  }
  let filtrar = null;
  if(document.body.dataset.page === "categoria"){
    filtrar = renderCategoria(CATS);
    if(!filtrar) return;
  } else {
    renderManha(d.manha, CATS);
    render(CATS);
    seoData(CATS);
    document.getElementById("shelves").removeAttribute("aria-busy");
  }
  setupSearch(CATS, filtrar);
  const h = decodeURIComponent(location.hash);
  if(h.startsWith("#ficha-")) openFicha(h.slice(7), false);
  else if(h.length>1){
    // link antigo para a prateleira (#skin, #skincare...): abre a página da categoria
    const alvo = OLD_CAT[h.slice(1)] || h.slice(1), c = CATS.find(x=>x.id===alvo);
    if(c && !filtrar) location.replace(catUrl(c));
    else { const el = document.getElementById(alvo); if(el) el.scrollIntoView(); }
  }
}).catch(err=>{ console.warn(err); const el = document.getElementById("shelves") || document.getElementById("lista"); el.innerHTML = '<div class="wrap"><p>Não foi possível carregar o catálogo agora. Recarregue a página.</p></div>'; });

/* Configurações do site (data/site.json): contato, WhatsApp e Google Analytics com consentimento. */
fetch("data/site.json",{cache:"no-store"}).then(r=>r.json()).then(cfg=>{
  const parts=[];
  if(cfg.email) parts.push(`Contato: <a href="mailto:${esc(cfg.email)}">${esc(cfg.email)}</a>`);
  if(cfg.instagram){ const ig = cfg.instagram.replace("@",""); parts.push(`<a class="ig" href="https://instagram.com/${ig}" target="_blank" rel="noopener"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5.5" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="12" cy="12" r="4.2" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="17.4" cy="6.6" r="1.3" fill="currentColor"/></svg>@${ig}</a>`); }
  if(parts.length){ const c=document.getElementById("contato"); c.innerHTML=parts.join(" · "); c.hidden=false; }
  if(cfg.whatsapp){
    const n=cfg.whatsapp.replace(/\D/g,"");
    document.body.insertAdjacentHTML("beforeend",`<a class="wa" href="https://wa.me/${n}?text=${encodeURIComponent("Oi! Vim pelo site do The 5am Club.")}" target="_blank" rel="noopener" aria-label="Falar no WhatsApp"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm5.3 14.2c-.2.6-1.3 1.2-1.8 1.2-.5.1-1 .2-3.3-.7-2.8-1.1-4.5-3.9-4.7-4.1-.1-.2-1.1-1.5-1.1-2.8s.7-2 1-2.3c.2-.3.5-.3.7-.3h.5c.2 0 .4 0 .6.5l.8 2c.1.2.1.4 0 .5l-.4.6-.3.3c-.1.2-.3.3-.1.6.2.3.8 1.3 1.7 2.1 1.2 1 2.1 1.3 2.4 1.5.3.1.5.1.6-.1l.9-1c.2-.3.4-.2.6-.1l1.9.9c.3.1.5.2.5.3.1.1.1.6-.1 1.2z"/></svg></a>`);
  }
  // grupo de ofertas: só aceita convite do próprio WhatsApp
  if(!cfg.whatsapp && /^https:\/\/chat\.whatsapp\.com\/[\w-]+$/.test(cfg.whatsapp_grupo||"")){
    document.body.insertAdjacentHTML("beforeend",`<a class="grupo" href="${cfg.whatsapp_grupo}" target="_blank" rel="noopener">achadinhos no whatsapp</a>`);
    document.querySelector(".grupo").addEventListener("click",()=>{ if(window.gtag) gtag("event","entrar_grupo"); });
  }
  if(cfg.ga_id) setupConsent(cfg.ga_id);
}).catch(()=>{});
function loadGA(id){
  if(window.gtag) return;
  const s=document.createElement("script"); s.async=true; s.src=`https://www.googletagmanager.com/gtag/js?id=${id}`; document.head.appendChild(s);
  window.dataLayer=window.dataLayer||[]; window.gtag=function(){dataLayer.push(arguments)};
  gtag("js",new Date()); gtag("config",id,{anonymize_ip:true});
  document.addEventListener("click",e=>{ const a=e.target.closest("a[rel~=sponsored]"); if(a) gtag("event","clique_loja",{link_url:a.href}); });
}
function setupConsent(id){
  let pref=null; try{ pref=localStorage.getItem("5am-cookies"); }catch(e){}
  const prefs=document.getElementById("cookiePrefs"); prefs.hidden=false;
  const ask=()=>{
    if(document.querySelector(".consent")) return;
    document.body.insertAdjacentHTML("beforeend",`<div class="consent" role="dialog" aria-label="Aviso de cookies"><span>Usamos cookies de análise (Google Analytics) para entender quais produtos interessam mais. As lojas parceiras também usam cookies para registrar a indicação. <a href="privacidade.html" style="text-decoration:underline">Saiba mais</a></span><div class="row"><button type="button" data-c="no">Recusar</button><button type="button" class="ok" data-c="yes">Aceitar</button></div></div>`);
    document.querySelector(".consent").addEventListener("click",e=>{
      const b=e.target.closest("button"); if(!b) return;
      try{ localStorage.setItem("5am-cookies",b.dataset.c); }catch(err){}
      document.querySelector(".consent").remove();
      if(b.dataset.c==="yes") loadGA(id);
      else if(window.gtag){
        // recusou depois de ter aceitado: apaga os cookies do Analytics e recarrega sem ele
        document.cookie.split(";").map(c=>c.split("=")[0].trim()).filter(n=>n.startsWith("_ga")).forEach(n=>{
          for(const dom of ["", location.hostname, "."+location.hostname]) document.cookie = `${n}=; Max-Age=0; path=/${dom?"; domain="+dom:""}`;
        });
        location.reload();
      }
    });
  };
  prefs.addEventListener("click",e=>{e.preventDefault(); ask();});
  if(pref==="yes") loadGA(id); else if(!pref) ask();
}
