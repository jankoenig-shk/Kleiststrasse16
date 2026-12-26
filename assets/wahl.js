/* Bildauswahl: ein Grundbild, darüber freigestellte Ebenen. Auswahl steht in der Adresse, der Link lässt sich so weitergeben.
   Ansicht "drehen": 36 Bilder rund ums Haus, eingefärbt im Browser über Maske und Farbkurven. */
(function(){
const ruhig=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
const lade=u=>new Promise((ok,no)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=no;i.src=u;i.alt='';});
function dreher(box,D,pfad,neu){
 const N=D.n,cv=document.createElement('canvas');cv.width=D.w;cv.height=D.h;
 const gl=cv.getContext('webgl',{alpha:false,antialias:false,preserveDrawingBuffer:true});if(!gl)return null;
 const sh=(t,s)=>{const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);return o;},pr=gl.createProgram();
 gl.attachShader(pr,sh(gl.VERTEX_SHADER,'attribute vec2 p;varying vec2 u;void main(){u=vec2(p.x*.5+.5,.5-p.y*.5);gl_Position=vec4(p,0.,1.);}'));
 gl.attachShader(pr,sh(gl.FRAGMENT_SHADER,'precision mediump float;varying vec2 u;uniform sampler2D B,M,A,L;uniform vec4 bx;uniform float fz,az,mitA,K;'+
  'vec3 lut(vec3 c,float z){float y=(z+.5)/K;c=c*(255./256.)+.5/256.;return vec3(texture2D(L,vec2(c.r,y)).r,texture2D(L,vec2(c.g,y)).g,texture2D(L,vec2(c.b,y)).b);}'+
  'void main(){vec3 c=texture2D(B,u).rgb,m=texture2D(M,u).rgb;if(fz>=0.)c=mix(c,lut(c,fz),m.r);if(mitA>.5&&m.g>.004){vec3 a=texture2D(A,(u-bx.xy)/bx.zw).rgb;if(az>=0.)a=mix(a,lut(a,az),m.b);c=mix(c,a,m.g);}gl_FragColor=vec4(c,1.);}'));
 gl.linkProgram(pr);if(!gl.getProgramParameter(pr,gl.LINK_STATUS))return null;gl.useProgram(pr);
 gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW);const ap=gl.getAttribLocation(pr,'p');gl.enableVertexAttribArray(ap);gl.vertexAttribPointer(ap,2,gl.FLOAT,false,0,0);
 const U=n=>gl.getUniformLocation(pr,n),T=['B','M','A','L'].map((n,i)=>{const t=gl.createTexture();gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,t);for(const[k,v]of[[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,k,v);gl.uniform1i(U(n),i);return t;});
 gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL,gl.NONE);
 const tex=(i,im)=>{gl.activeTexture(gl.TEXTURE0+i);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,gl.RGB,gl.UNSIGNED_BYTE,im);};
 const F={},V={},zz=i=>String(i).padStart(2,'0'),url=n=>pfad+'rund/'+n+'?v='+D.v;let pos=0,S=null,lutda=false,zuletzt='',alle=false,tempo=0,af=0,zeigt=-1;
 const lp=lade(url('farben.png')).then(i=>{tex(3,i);gl.uniform1f(U('K'),i.naturalHeight);lutda=true;});
 const bild=i=>F[i]||(F[i]=Promise.all([lade(url('b_'+zz(i)+'.jpg')),lade(url('m_'+zz(i)+'.webp'))]).then(r=>F[i].da=r).catch(e=>{delete F[i];throw e;}));
 const an=(a,i)=>{const k=a+i;return V[k]||(V[k]=lade(url(a+'_'+zz(i)+'.jpg')).then(r=>V[k].da=r).catch(e=>{delete V[k];throw e;}));};
 const quelle=()=>S&&D.anbau[S.anbau]||null;
 const braucht=i=>{const q=quelle(),L=[bild(i)];if(q&&D.box[i])L.push(an(q[0],i));return Promise.all(L);};
 const fertig=i=>{const q=quelle();return F[i]&&F[i].da&&(!q||!D.box[i]||(V[q[0]+i]&&V[q[0]+i].da));};
 function male(){if(!S||!lutda)return;const w=((Math.round(pos)%N)+N)%N;let b=-1;for(let d=0;d<=N/2&&b<0;d++)for(const k of[w-d,w+d]){const i=((k%N)+N)%N;if(fertig(i)){b=i;break;}}
  if(b<0)return;const k=b+S.haus+S.anbau;if(k===zuletzt)return;zuletzt=k;zeigt=b;const q=quelle(),x=D.box[b];tex(0,F[b].da[0]);tex(1,F[b].da[1]);if(q&&x){tex(2,V[q[0]+b].da);gl.uniform4f(U('bx'),x[0]/D.w,x[1]/D.h,(x[2]-x[0])/D.w,(x[3]-x[1])/D.h);}
  gl.uniform1f(U('fz'),D.haus[S.haus]==null?-1:D.haus[S.haus]);gl.uniform1f(U('az'),q&&q[1]!=null?q[1]:-1);gl.uniform1f(U('mitA'),q&&x?1:0);gl.drawArrays(gl.TRIANGLE_STRIP,0,4);}
 async function vorrat(){if(alle)return;alle=true;const L=[];for(const s of[6,3,1])for(let i=0;i<N;i+=s)if(!L.includes(i))L.push(i);let k=0;const lauf=async()=>{while(k<L.length){const i=L[k++];try{await braucht(i);}catch(e){}male();}};await Promise.all([lauf(),lauf(),lauf(),lauf()]);alle=false;}
 const schritt=()=>{af=0;if(Math.abs(tempo)<.02)return;pos+=tempo;tempo*=.93;male();af=requestAnimationFrame(schritt);};
 let x0=null,p0=0,lx=0,lt=0,weg=0;const anf=e=>{if(!aktiv()||e.target.closest('button'))return;x0=lx=e.clientX;p0=pos;lt=e.timeStamp;weg=0;tempo=0;box.classList.add('zieht');try{box.setPointerCapture(e.pointerId);}catch(_){}vorrat();};
 const bew=e=>{if(x0==null)return;const f=N*.62/box.clientWidth,dx=e.clientX-lx;weg+=Math.abs(dx);if(e.timeStamp>lt)tempo=-dx*f*16/(e.timeStamp-lt);lx=e.clientX;lt=e.timeStamp;pos=p0-(e.clientX-x0)*f;if(weg>40)hin.classList.add('k');male();};
 const aus=e=>{if(x0==null)return;x0=null;box.classList.remove('zieht');if(e.timeStamp-lt>80||ruhig())tempo=0;tempo=Math.max(-1.6,Math.min(1.6,tempo));if(!af&&tempo)af=requestAnimationFrame(schritt);};
 box.addEventListener('pointerdown',anf);box.addEventListener('pointermove',bew);box.addEventListener('pointerup',aus);box.addEventListener('pointercancel',aus);
 const hin=document.createElement('div');hin.className='hin';hin.innerHTML='<button type="button" aria-label="Nach links drehen"><svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg></button><span>Ziehen zum Drehen</span><button type="button" aria-label="Nach rechts drehen"><svg viewBox="0 0 24 24"><path d="M9 5l7 7-7 7"/></svg></button>';
 hin.querySelectorAll('button').forEach((b,i)=>b.addEventListener('click',()=>{hin.classList.add('k');vorrat();const z=Math.round(pos)+(i?-3:3);if(ruhig()){pos=z;male();return;}const s=pos,t0=performance.now(),g=t=>{const u=Math.min(1,(t-t0)/420);pos=s+(z-s)*(1-Math.pow(1-u,3));male();if(u<1)requestAnimationFrame(g);};requestAnimationFrame(g);}));
 const aktiv=()=>cv.isConnected;
 return{cv,async an(s){S=Object.assign({},s);zuletzt='';await lp;const i=((Math.round(pos)%N)+N)%N;await braucht(i);if(!aktiv())box.replaceChildren(cv,hin);box.classList.add('dreh');male();if(Object.keys(F).length>1)vorrat();},aus(){tempo=0;box.classList.remove('dreh','zieht');},stand:()=>({pos,zeigt,geladen:Object.values(F).filter(f=>f.da).length})};
}
document.querySelectorAll('[data-wahl]').forEach(function(w){
 const C=JSON.parse(w.querySelector('script[type="application/json"]').textContent),S=Object.assign({},C.start),q=new URLSearchParams(location.search),box=w.querySelector('.schau'),txt=w.querySelector('[data-text]');
 for(const k in S){const v=q.get(k);if(v&&w.querySelector('[data-k="'+k+'"][data-v="'+CSS.escape(v)+'"]'))S[k]=v;}
 const dreh=C.dreh?dreher(box,C.dreh,C.pfad):null;if(C.dreh&&!dreh){const b=w.querySelector('[data-v="drehen"]');if(b)b.remove();if(S.ansicht==='drehen')S.ansicht='strasse';}w._dreh=dreh;
 let lauf=0;
 async function zeige(){const n=++lauf;
  w.querySelectorAll('[data-k]').forEach(b=>b.setAttribute('aria-pressed',S[b.dataset.k]===b.dataset.v));
  const name=k=>{const b=w.querySelector('[data-k="'+k+'"][data-v="'+CSS.escape(S[k])+'"]');return b?b.dataset.n||b.textContent.trim():'';};
  if(txt)txt.textContent=C.text.replace(/\{(\w+)\}/g,(m,k)=>name(k));
  try{if(dreh&&S.ansicht==='drehen'){await dreh.an(S);if(n===lauf)box.setAttribute('aria-label',txt?txt.textContent:'');return;}
   const L=C.ebenen.map(e=>{const f=e.replace(/\{(\w+)\}/g,(m,k)=>S[k]);return C.dateien[f]?C.pfad+f+'?v='+C.dateien[f]:null;}).filter(Boolean);
   const I=await Promise.all(L.map(lade));if(n!==lauf)return;if(dreh)dreh.aus();box.replaceChildren(...I);box.setAttribute('aria-label',txt?txt.textContent:'');}
  catch(e){if(n===lauf&&txt)txt.textContent='Das Bild konnte nicht geladen werden. Bitte noch einmal antippen.';}
 }
 function merke(){const p=new URLSearchParams(location.search);for(const k in S)S[k]===C.start[k]?p.delete(k):p.set(k,S[k]);const s=p.toString();try{history.replaceState(null,'',location.pathname+(s?'?'+s:'')+location.hash);}catch(e){}}
 w.addEventListener('click',e=>{const b=e.target.closest('[data-k]'),s=e.target.closest('[data-setz]');
  if(b){S[b.dataset.k]=b.dataset.v;merke();zeige();}
  else if(s){Object.assign(S,JSON.parse(s.dataset.setz));merke();zeige();box.scrollIntoView({block:'center',behavior:ruhig()?'auto':'smooth'});}
  else if(e.target.closest('.schau')&&!box.classList.contains('dreh')){const lb=document.getElementById('lb');if(!lb)return;const im=lb.querySelector('img'),c=document.createElement('canvas'),I=[...box.querySelectorAll('img')];if(!I.length)return;c.width=I[0].naturalWidth;c.height=I[0].naturalHeight;const g=c.getContext('2d');I.forEach(i=>g.drawImage(i,0,0,c.width,c.height));im.src=c.toDataURL('image/jpeg',.92);im.alt=box.getAttribute('aria-label')||'';lb.hidden=false;}});
 zeige();});
const lb=document.getElementById('lb');if(lb&&!lb.dataset.an){lb.dataset.an=1;lb.addEventListener('click',()=>lb.hidden=true);document.addEventListener('keydown',e=>{if(e.key==='Escape')lb.hidden=true;});}
})();
