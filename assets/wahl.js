/* Bildauswahl: ein Grundbild, darüber freigestellte Ebenen. Auswahl steht in der Adresse, der Link lässt sich so weitergeben. */
(function(){
document.querySelectorAll('[data-wahl]').forEach(function(w){
 const C=JSON.parse(w.querySelector('script[type="application/json"]').textContent),S=Object.assign({},C.start),q=new URLSearchParams(location.search),box=w.querySelector('.schau'),txt=w.querySelector('[data-text]');
 for(const k in S){const v=q.get(k);if(v&&w.querySelector('[data-k="'+k+'"][data-v="'+CSS.escape(v)+'"]'))S[k]=v;}
 let lauf=0;
 const lade=u=>new Promise((ok,no)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=no;i.src=u;i.alt='';});
 async function zeige(){const n=++lauf;
  w.querySelectorAll('[data-k]').forEach(b=>b.setAttribute('aria-pressed',S[b.dataset.k]===b.dataset.v));
  const L=C.ebenen.map(e=>{const f=e.replace(/\{(\w+)\}/g,(m,k)=>S[k]);return C.dateien[f]?C.pfad+f+'?v='+C.dateien[f]:null;}).filter(Boolean);
  const name=k=>{const b=w.querySelector('[data-k="'+k+'"][data-v="'+CSS.escape(S[k])+'"]');return b?b.dataset.n||b.textContent.trim():'';};
  if(txt)txt.textContent=C.text.replace(/\{(\w+)\}/g,(m,k)=>name(k));
  try{const I=await Promise.all(L.map(lade));if(n!==lauf)return;box.replaceChildren(...I);box.setAttribute('aria-label',txt?txt.textContent:'');}
  catch(e){if(n===lauf&&txt)txt.textContent='Das Bild konnte nicht geladen werden. Bitte noch einmal antippen.';}
 }
 function merke(){const p=new URLSearchParams(location.search);for(const k in S)S[k]===C.start[k]?p.delete(k):p.set(k,S[k]);const s=p.toString();try{history.replaceState(null,'',location.pathname+(s?'?'+s:'')+location.hash);}catch(e){}}
 w.addEventListener('click',e=>{const b=e.target.closest('[data-k]'),s=e.target.closest('[data-setz]');
  if(b){S[b.dataset.k]=b.dataset.v;merke();zeige();}
  else if(s){Object.assign(S,JSON.parse(s.dataset.setz));merke();zeige();box.scrollIntoView({block:'center',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'});}
  else if(e.target.closest('.schau')){const lb=document.getElementById('lb');if(!lb)return;const im=lb.querySelector('img'),c=document.createElement('canvas'),I=[...box.querySelectorAll('img')];if(!I.length)return;c.width=I[0].naturalWidth;c.height=I[0].naturalHeight;const g=c.getContext('2d');I.forEach(i=>g.drawImage(i,0,0,c.width,c.height));im.src=c.toDataURL('image/jpeg',.92);im.alt=box.getAttribute('aria-label')||'';lb.hidden=false;}});
 zeige();});
const lb=document.getElementById('lb');if(lb&&!lb.dataset.an){lb.dataset.an=1;lb.addEventListener('click',()=>lb.hidden=true);document.addEventListener('keydown',e=>{if(e.key==='Escape')lb.hidden=true;});}
})();
