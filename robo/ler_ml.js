(async()=>{
// Lê o card de todos os links meli.la do catálogo, num único script, e devolve só o que mudou.
// Rodar numa aba do mercadolivre.com.br (ver robo/ROTINA.md, "Rodada econômica").
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
let D;for(const h of['the5amclub.com.br','the5amclub.github.io']){try{D=await(await fetch('https://'+h+'/data/products.json?t='+Date.now())).json();break}catch(e){}}
if(!D)return'ERRO: não li o products.json';
const L=[];for(const c of D.categories)for(const it of c.items){if(!it.url)continue;for(const o of[it,it.alt])if(o&&/meli\.la/.test(o.url||''))L.push(o)}
const cod=o=>o.url.replace(/\/+$/,'').split('/').pop();
// assinatura da lista lida: o montar.py recusa se o catálogo local tiver outros links
const H=[...L.map(cod).sort().join(',')].reduce((s,c)=>(s*31+c.charCodeAt(0))%1000000007,7);
const SO=window.__SO,Q=SO?L.filter(o=>SO.includes(cod(o))):L; // __SO: reler só estes códigos
const num=s=>+s.replace(/\./g,'').replace(',','.');
const money=s=>{const m=(s||'').match(/(\d[\d.]*) rea(?:is|les|l)(?: co[mn] (\d+) centavos?)?/i);return m?+(m[1].replace(/\./g,'')+'.'+(m[2]||'0').padStart(2,'0')):null};
const r2=x=>x==null?null:Math.round(x*100)/100;
const eq=(a,b)=>r2(a==null?null:+a)===r2(b);
const EV={'BLACK FRIDAY':'B','OFERTA DO DIA':'D','OFERTA RELÂMPAGO':'R','CYBER MONDAY':'C'};
const EVN={B:'Black Friday',D:'Oferta do dia',R:'Oferta relâmpago',C:'Cyber Monday'};
const BR=v=>v.toLocaleString('pt-BR',{minimumFractionDigits:2,maximumFractionDigits:2});
// frase de anúncio fora do ar: vale em qualquer lugar da página
const FORA=/an[úu]ncio (pausado|finalizado)|publica[çc][ãa]o (pausada|finalizada)/i;
// palavras soltas só valem dentro do card do produto
const FORA_CARD=/pausad|finalizad|esgotad|indispon[ií]vel|sem estoque/i;
const ids=u=>(String(u||'').split('#')[0].replace(/[?&]matt_[^&]*/g,'').match(/MLBU?-?\d+/g)||[]).map(x=>x.replace('-',''));
const parse=(d,o)=>{
 const b=d.body.innerText;
 if(FORA.test(b))return{pz:1};
 const bts=[...d.querySelectorAll('a,button')].filter(e=>/Ir para produto/.test(e.textContent)),bt=bts[0];
 // sobe do botão até achar o preço, sem sair do card: nunca até a página inteira
 let card=bt;while(card&&!card.querySelector('.andes-money-amount')){if(FORA_CARD.test((card.innerText||'').replace(/cupom indispon[ií]vel/gi,'')))return{pz:1};card=card.parentElement;if(card&&(/^(BODY|HTML|MAIN)$/.test(card.tagName)||(card.innerText||'').length>1500))card=null}
 if(!card)return{nc:1};
 if(FORA_CARD.test(card.innerText.replace(/cupom indispon[ií]vel/gi,'')))return{pz:1};
 // a cliente clica em "link": o card tem que apontar para o mesmo anúncio
 const a=ids(o.link),h=ids(bt.href);if(a.length&&h.length&&!a.some(x=>h.includes(x)))return{tr:1};
 const t=card.innerText.replace(/\s+/g,' ').replace(/ , /g,',');
 const A=[...card.querySelectorAll('.andes-money-amount')].map(e=>{const l=e.getAttribute('aria-label')||'';return{p:l,c:/previous/.test(e.className+' '+(e.parentElement?e.parentElement.className:''))||/^Antes/.test(l)}});
 const pv=A.find(x=>x.c),cu=A.find(x=>!x.c);
 let price=money(cu&&cu.p),orig=pv?money(pv.p):null,pix=null,n=null,v=null,sj=false,fl='';
 if(price==null)return{nc:1};
 const im=t.match(/(\d+)x R\$ ([\d.]+(?:,\d+)?)( sem juros)?/);if(im){n=+im[1];v=num(im[2]);sj=!!im[3]}
 if(/% OFF no Pix/i.test(t)){pix=price;const om=t.match(/R\$ ([\d.]+,\d+) em outros meios/);const reg=om?num(om[1]):n?r2(n*v):orig;if(reg){if(orig&&Math.abs(orig-reg)<0.06){price=orig;orig=null}else price=reg}}
 let note=(n&&sj)?'ou '+n+'x de R$ '+BR(v)+' sem juros':'';
 const oo=t.match(/Outra op[çc][ãa]o de compra R\$ ([\d.]+(?:,\d+)?)/);
 if(oo&&num(oo[1])<(pix||price)){price=num(oo[1]);orig=null;pix=null;n=null;note='na opção de compra mais barata do anúncio';fl='O'}
 if(orig&&(orig<=price||orig>price*2))orig=null;
 if(pix&&pix>=price)pix=null;
 const em=t.match(/BLACK FRIDAY|OFERTA DO DIA|OFERTA RELÂMPAGO|CYBER MONDAY/i);
 const vm=t.match(/\+(\d+)( ?mil)? vendidos/);
 return{price:r2(price),orig:r2(orig),pix:r2(pix),n:(n&&sj&&!fl)?n:null,v,note,ev:em?EV[em[0].toUpperCase()]:'',vend:vm?(+vm[1])*(vm[2]?1000:1):null,fl};
};
const read=o=>new Promise(res=>{
 const f=document.createElement('iframe');f.style.cssText='position:absolute;width:1200px;height:900px;left:-5000px;top:0';f.src=o.url;document.body.appendChild(f);
 let k=0;const iv=setInterval(()=>{k++;let d,b='';try{d=f.contentDocument;b=d.body?d.body.innerText:''}catch(e){}
  if(/Ir para produto/.test(b)||FORA.test(b)||k>50){clearInterval(iv);setTimeout(()=>{let r;try{r=parse(d,o)}catch(e){r={nc:1}}f.remove();res(r)},300)}},500)});
const same=(o,r)=>eq(o.price,r.price)&&eq(o.original_price,r.orig)&&eq(o.pix_price,r.pix)&&(o.price_note||'')===r.note&&(o.event||'')===(EVN[r.ev]||'')&&o.available!==false;
const line=(o,r)=>[o.url.split('/').pop(),r.price,r.orig??'',r.pix??'',r.n?r.n+'x'+r.v:'',r.ev,r.vend??'',r.fl].join('|').replace(/\|+$/,'');
window.__done=0;window.__fin=false;window.__total=Q.length;
const out=[],nc=[];let i=0;
const w=async()=>{while(i<Q.length){const o=Q[i++];let r;try{r=await read(o)}catch(e){r={nc:1}}
 const code=cod(o);
 if(r.nc)nc.push(code);
 else if(r.tr)out.push(code+'|T');
 else if(r.pz){if(o.available!==false)out.push(code+'|P')}
 else if(!same(o,r)||(r.vend!=null&&r.vend!==o.vendidos))out.push(line(o,r));
 window.__done++;await sleep(300)}};
Promise.all(Array.from({length:8},w)).then(()=>{const t=['#N='+L.length+','+H,'#NC='+nc.join(','),...(SO?['#SO='+Q.map(cod).join(',')]:[]),...out].join('\n');window.__txt=t+'\n#FIM='+t.split('\n').filter(x=>x.trim()).length+','+[...t.replace(/\n/g,'')].reduce((s,c)=>(s+c.charCodeAt(0))%65536,0);window.__fin=true});
window.__pg=k=>window.__txt.slice(k*900,(k+1)*900);
window.__W=async()=>{for(let k=0;k<8&&!window.__fin;k++)await sleep(5000);return window.__fin?'FIM, paginas: '+Math.ceil(window.__txt.length/900):window.__done+'/'+window.__total};
return'iniciado '+Q.length;
})()
