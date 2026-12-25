/* Küche Kleiststraße 16: Geometrie in Metern. x = nach Westen (Garten), y = oben, z = nach Norden.
   Läuft im Browser und beim Vorberechnen des Lichts; die Reihenfolge der Punkte muss gleich bleiben. */
(function(root){
const W=3.70,L=8.15,H=3.20,F=0.36,TOP=0.92,CAB=0.90,PL=0.10;
function build(){
 let seed=7;const R=(a=0,b=1)=>{seed=(seed*16807)%2147483647;return a+(b-a)*seed/2147483647;};
 const BK=new Map(),parts={};let tag='in',part='',pose='',hid='',xf=null,fill=null;
 const bk=m=>{const k=m+'|'+tag+'|'+part+'|'+hid;let b=BK.get(k);if(!b){b={mat:m,tag,part,hid,p:[],n:[],uv:[],i:[],bp:[],pr:[]};BK.set(k,b);}return b;};
 const nrm=v=>{const l=Math.hypot(...v)||1;return [v[0]/l,v[1]/l,v[2]/l];};
 function put(b,p,n,u,v,q){q=q||p;if(xf){p=xf(p,1);n=xf(n,0);q=xf(q,1);}b.p.push(...p);b.n.push(...n);b.uv.push(u,v);b.bp.push(...q);b.pr.push(pose);return b.p.length/3-1;}
 /* Raster-Fläche: Ecke o, Kanten u und v, Normale u×v */
 function quad(m,o,u,v,uv0,uvu,uvv,st){const b=bk(m),lu=Math.hypot(...u),lv=Math.hypot(...v),nu=Math.max(1,Math.ceil(lu/st)),nv=Math.max(1,Math.ceil(lv/st));
  const n=nrm([u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]]),s0=b.p.length/3;
  const at=(s,t)=>[o[0]+u[0]*s+v[0]*t,o[1]+u[1]*s+v[1]*t,o[2]+u[2]*s+v[2]*t];
  const es=Math.min(.012/lu,.25/nu),et=Math.min(.012/lv,.25/nv);
  for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){const s=i/nu,t=j/nv;
   put(b,at(s,t),n,uv0[0]+uvu[0]*s+uvv[0]*t,uv0[1]+uvu[1]*s+uvv[1]*t,at(Math.min(1-es,Math.max(es,s)),Math.min(1-et,Math.max(et,t))));}
  for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const a=s0+j*(nu+1)+i,c=a+nu+1;b.i.push(a,a+1,c+1,a,c+1,c);}}
 /* Quader; g = Achse der Maserung (0 x, 1 y, 2 z); skip = Flächen, die nie sichtbar sind; inv = Innenseiten */
 function box(x0,x1,y0,y1,z0,z1,m,o){o=o||{};const a=[x0,y0,z0],e=[x1-x0,y1-y0,z1-z0],st=o.st||.12,g=o.g==null?1:o.g,sk=o.skip||'';let of=[R(),R()];if(o.of)of=o.of;
  const ax=(k,l)=>{const r=[0,0,0];r[k]=l;return r;};
  for(let k=0;k<3;k++)for(let s=0;s<2;s++){if(sk.includes('xyzXYZ'[k+3*s]))continue;
   let u=(k+1)%3,v=(k+2)%3;const pos=(s===1)!==!!o.inv;if(!pos)[u,v]=[v,u];
   const q=a.slice();if(s)q[k]+=e[k];
   const inU=u===g||(v!==g&&e[u]>e[v]);
   quad(m,q,ax(u,e[u]),ax(v,e[v]),of,inU?[0,e[u]]:[e[u],0],inU?[e[v],0]:[0,e[v]],st);}}
 /* weich gerundeter Quader für Polster */
 function rbox(cx,cy,cz,w,h,d,r,m,bend){const b=bk(m),N=5,hw=w/2-r,hh=h/2-r,hd=d/2-r;
  for(let k=0;k<3;k++)for(let s=-1;s<=1;s+=2){const u=(k+1)%3,v=(k+2)%3,s0=b.p.length/3;
   const f=t=>{const a=Math.abs(t);return Math.sign(t)*a;};
   for(let j=0;j<=N;j++)for(let i=0;i<=N;i++){const c=[0,0,0],hf=[w/2,h/2,d/2],hi=[hw,hh,hd];c[k]=s*hf[k];
     const mp=(t,ax)=>{const T=[-1,-.86,-.3,.3,.86,1][t];return Math.abs(T)>.5?Math.sign(T)*(hi[ax]+r*(Math.abs(T)-.72)/.28*(Math.abs(T)>.9?1:.4)):T*hi[ax];};
     c[u]=mp(i,u);c[v]=mp(j,v);const q=[0,1,2].map(a=>Math.max(-hi[a],Math.min(hi[a],c[a]))),n=nrm([0,1,2].map(a=>c[a]-q[a]));
     let p=[q[0]+n[0]*r,q[1]+n[1]*r,q[2]+n[2]*r];const uv=[p[u]*1.0,p[v]*1.0];if(bend)p=bend(p);
     put(b,[cx+p[0],cy+p[1],cz+p[2]],n,uv[0],uv[1]);}
   for(let j=0;j<N;j++)for(let i=0;i<N;i++){const a=s0+j*(N+1)+i,c=a+N+1;s>0?b.i.push(a,a+1,c+1,a,c+1,c):b.i.push(a,c+1,a+1,a,c,c+1);}}}
 /* Drehkörper: Profil [r,y] von unten nach oben (Normale nach außen) */
 function lathe(cx,cy,cz,pf,m,seg,us){seg=seg||24;const b=bk(m);let len=0;for(let k=0;k<pf.length-1;k++){const [r0,y0]=pf[k],[r1,y1]=pf[k+1],dl=Math.hypot(r1-r0,y1-y0),nr=(y1-y0)/dl,ny=-(r1-r0)/dl,s0=b.p.length/3,sn=[0,1].map(j=>{const o=pf[j?k+2:k-1];if(!o)return [nr,ny];const e=j?[o[0]-r1,o[1]-y1]:[r0-o[0],y0-o[1]],q=Math.hypot(...e)||1,a=e[1]/q,c=-e[0]/q;if(a*nr+c*ny<.62)return [nr,ny];const l=Math.hypot(a+nr,c+ny);return [(a+nr)/l,(c+ny)/l];});
   for(let j=0;j<2;j++)for(let i=0;i<=seg;i++){const t=i/seg*Math.PI*2,c=Math.cos(t),s=Math.sin(t),r=j?r1:r0,y=j?y1:y0;put(b,[cx+c*r,cy+y,cz+s*r],[c*sn[j][0],sn[j][1],s*sn[j][0]],i/seg*(us||1),len+(j?dl:0));}
   len+=dl;for(let i=0;i<seg;i++){const a=s0+i,d=a+seg+1;b.i.push(a,d+1,a+1,a,d,d+1);}}}
 const cyl=(x,y,z,r,h,m,seg)=>lathe(x,y,z,[[0,0],[r,0],[r,h],[0,h]],m,seg);
 function ball(x,y,z,r,m,sg,sy){const pf=[];const n=8;for(let i=0;i<=n;i++){const t=-Math.PI/2+Math.PI*i/n;pf.push([Math.max(0,Math.cos(t)*r),Math.sin(t)*r*(sy||1)]);}const b=bk(m),s0=b.p.length/3,sgm=sg||12;
  pf.forEach(([q,yy])=>{for(let i=0;i<=sgm;i++){const t=i/sgm*6.28319,c=Math.cos(t),s=Math.sin(t);put(b,[x+c*q,y+yy,z+s*q],nrm([c*q,yy/((sy||1)**2),s*q]),i/sgm,yy);}});
  for(let j=0;j<n;j++)for(let i=0;i<sgm;i++){const a=s0+j*(sgm+1)+i,d=a+sgm+1;b.i.push(a,d+1,a+1,a,d,d+1);}}
 function tube(pts,r,m,sg){sg=sg||10;const b=bk(m),s0=b.p.length/3;pts.forEach((p,k)=>{const a=pts[Math.max(0,k-1)],c=pts[Math.min(pts.length-1,k+1)],t=nrm([c[0]-a[0],c[1]-a[1],c[2]-a[2]]);
   const h=Math.abs(t[1])>.9?[1,0,0]:[0,1,0],u=nrm([t[1]*h[2]-t[2]*h[1],t[2]*h[0]-t[0]*h[2],t[0]*h[1]-t[1]*h[0]]),v=[t[1]*u[2]-t[2]*u[1],t[2]*u[0]-t[0]*u[2],t[0]*u[1]-t[1]*u[0]];
   for(let i=0;i<=sg;i++){const w=i/sg*6.28319,n=[0,1,2].map(q=>u[q]*Math.cos(w)+v[q]*Math.sin(w));put(b,[0,1,2].map(q=>p[q]+n[q]*(r.call?r(k/(pts.length-1)):r)),n,i/sg,k*.1);}});
  for(let j=0;j<pts.length-1;j++)for(let i=0;i<sg;i++){const a=s0+j*(sg+1)+i,d=a+sg+1;b.i.push(a,a+1,d+1,a,d+1,d);}}
 function leaf(p,dir,len,wd,m,fn){const b=bk(m),d=nrm(dir),s=nrm([d[2]+.01,R(-.4,.4),-d[0]]),n=nrm([d[1]*s[2]-d[2]*s[1],d[2]*s[0]-d[0]*s[2],d[0]*s[1]-d[1]*s[0]]),nn=fn||(n[1]<0?n.map(q=>-q):n);
  const at=(t,w)=>[0,1,2].map(q=>p[q]+d[q]*len*t+s[q]*wd*w),i0=[put(b,at(0,0),nn,0,0),put(b,at(.45,.5),nn,1,.5),put(b,at(1,0),nn,0,1),put(b,at(.45,-.5),nn,-1,.5)];b.i.push(i0[0],i0[1],i0[2],i0[0],i0[2],i0[3]);}
 function sprig(x,y,z,n,h,sp,ll,m){for(let k=0;k<n;k++){const a=R(0,6.28),l=R(.1,1)*sp,hh=h*R(.7,1.1),pts=[];for(let i=0;i<=5;i++){const t=i/5;pts.push([x+Math.cos(a)*l*t*t,y+hh*t,z+Math.sin(a)*l*t*t]);}
   tube(pts,.0022,'stem',4);for(let i=1;i<=5;i++)for(let j=0;j<4;j++){const q=pts[i],w=R(0,6.28);leaf([q[0],q[1]-R(0,.04),q[2]],[Math.cos(w),R(-.1,.7),Math.sin(w)],ll*R(.7,1.1),ll*.62,m);}}}

 /* ---------- Hülle ---------- */
 const w=(n,...a)=>{tag=n;box(...a.slice(0,6),a[6]||'wall',Object.assign({st:.14},a[7]));tag='in';};
 quad('floor',[0,0,0],[0,0,L],[W,0,0],[0,0],[0,L],[W,0],.055);
 w('wS',-.3,4,0,H,-.3,0);
 w('wE',-.3,0,0,H,0,1.05);w('wE',-.3,0,2.10,H,1.05,2.40);w('wE',-.3,0,0,H,2.40,3.22);w('wE',-.3,0,2.46,H,3.22,5.32);w('wE',-.3,0,0,H,5.32,8.45);
 w('wW',3.7,4,0,H,0,1.05);w('wW',3.7,4,0,1.0,1.05,2.40);w('wW',3.7,4,2.8,H,1.05,2.40);w('wW',3.7,4,0,H,2.40,3.30);w('wW',3.7,4,2.8,H,3.30,7.25);w('wW',3.7,4,0,H,7.25,8.45);
 w('wN',0,.8,0,H,8.15,8.45);w('wN',.8,2.8,0,1.0,8.15,8.45);w('wN',.8,2.8,2.8,H,8.15,8.45);w('wN',2.8,3.7,0,H,8.15,8.45);
 [[-.3,4,-.3,3.85],[-.3,4,4.75,8.45],[-.3,1.37,3.85,4.75],[2.27,4,3.85,4.75]].forEach(([a,b,c,d])=>w('ceil',a,b,H,H+.42,c,d,'ceil',{st:.16}));
 tag='ceil';quad('glass',[1.37,H+.40,3.85],[.9,0,0],[0,0,.9],[0,0],[1,0],[0,1],1);
 box(1.33,2.31,H+.42,H+.46,3.81,3.85,'white');box(1.33,2.31,H+.42,H+.46,4.75,4.79,'white');box(1.33,1.37,H+.42,H+.46,3.85,4.75,'white');box(2.27,2.31,H+.42,H+.46,3.85,4.75,'white');tag='in';
 /* Sockelleisten */
 [[0,.012,2.40,3.22],[0,.012,5.32,8.15],[3.688,3.7,3.6,3.3],[3.688,3.7,7.25,8.15]].forEach(([a,b,c,d])=>{if(d>c){tag=a<1?'wE':'wW';box(a,b,0,.06,c,d,'wall',{st:.3});}});tag='wN';box(0,3.7,0,.06,8.138,8.15,'wall',{st:.3});tag='in';
 /* Anschluss Flur (Küchenniveau) und Podest (zwei Eichenstufen, +0,36 m) */
 tag='stub';quad('floor',[-2.2,0,0],[0,0,2.4],[2.2,0,0],[0,0],[0,2.4],[2.2,0],.14);
 box(-2.3,-2.2,0,H,0,2.4,'wall',{st:.3});box(-2.3,-.3,0,H,-.3,0,'wall',{st:.3});box(-2.3,-.3,0,H,2.4,2.7,'wall',{st:.3});box(-2.3,-.3,0,H,6.2,6.4,'wall',{st:.3});box(-2.3,-2.2,F,H,2.7,6.2,'wall',{st:.3});
 quad('herr',[-2.2,F,2.7],[0,0,3.5],[1.9,0,0],[0,0],[0,3.5],[1.9,0],.16);
 tag='wE';box(-.3,0,0,F/2,3.22,5.32,'stufe',{g:2});box(-.31,-.3,0,F,3.22,5.32,'stufe',{g:2});tag='stub';
 quad('ceilS',[-2.2,H-.02,0],[1.9,0,0],[0,0,6.2],[0,0],[1,0],[0,1],.3);
 tag='in';
 /* ---------- Fenster ---------- */
 const fr=(...a)=>{const e=[a[1]-a[0],a[3]-a[2],a[5]-a[4]];box(...a,'win',{st:.4,g:e.indexOf(Math.max(...e))});};
 tag='wW';
 const glz=(z0,z1,y0,y1)=>quad('glass',[3.86,y0,z0],[0,0,z1-z0],[0,y1-y0,0],[0,0],[1,0],[0,1],9);
 fr(3.82,3.90,1.0,1.055,1.05,2.40);fr(3.82,3.90,2.745,2.8,1.05,2.40);fr(3.82,3.90,1.055,2.745,1.05,1.105);fr(3.82,3.90,1.055,2.745,2.345,2.40);glz(1.105,2.345,1.055,2.745);
 box(3.68,3.82,1.0,1.02,1.05,2.40,'stone',{g:2});
 fr(3.81,3.91,0,.03,3.30,7.25);fr(3.81,3.91,2.74,2.8,3.30,7.25);fr(3.81,3.91,.03,2.74,3.30,3.35);fr(3.81,3.91,.03,2.74,7.20,7.25);
 for(let i=0;i<4;i++){const a=3.35+i*.9625,b=a+.9625;fr(3.83,3.89,.03,.11,a,b);fr(3.83,3.89,2.67,2.74,a,b);fr(3.83,3.89,.11,2.67,a,a+.055);fr(3.83,3.89,.11,2.67,b-.055,b);glz(a+.055,b-.055,.11,2.67);}
 box(3.80,3.83,1.02,1.16,4.235,4.255,'steel');
 tag='wN';fr(.8,2.8,1.0,1.055,8.27,8.35);fr(.8,2.8,2.745,2.8,8.27,8.35);fr(.8,.855,1.055,2.745,8.27,8.35);fr(2.745,2.8,1.055,2.745,8.27,8.35);quad('glass',[.855,1.055,8.31],[1.89,0,0],[0,1.69,0],[0,0],[1,0],[0,1],9);
 box(.8,2.8,1.0,1.02,8.13,8.27,'stone',{g:0});tag='in';
 /* ---------- Schränke ---------- */
 const MP={'Z+':(f,a0,a1,y0,y1,d0,d1)=>[a0,a1,y0,y1,f+d0,f+d1],'Z-':(f,a0,a1,y0,y1,d0,d1)=>[a0,a1,y0,y1,f-d1,f-d0],'X-':(f,a0,a1,y0,y1,d0,d1)=>[f-d1,f-d0,y0,y1,a0,a1]};
 const PT={'Z+':(f,a,y,d)=>[a,y,f+d],'Z-':(f,a,y,d)=>[a,y,f-d],'X-':(f,a,y,d)=>[f-d,y,a]},DV={'Z+':[0,0,1],'Z-':[0,0,-1],'X-':[-1,0,0]};
 const lb=(D,f,a0,a1,y0,y1,d0,d1,m,o)=>box(...MP[D](f,a0,a1,y0,y1,d0,d1),m,o);
 let id=0,KS;const G=.0016;
 const hollow=(D,f,a0,a1,y0,y1,dp)=>lb(D,f,a0+.004,a1-.004,y0+.004,y1-.004,-dp,-.021,'gap',{inv:1,st:.6,skip:{'Z+':'Z','Z-':'z','X-':'x'}[D]});
 /* Blickrichtung vor dem Schrank: x nach links/rechts um die Mitte, z = 0 vorn, negativ nach hinten */
 const frame=(D,f,c,y0)=>D==='Z+'?(p,t)=>t?[c+p[0],y0+p[1],f+p[2]]:p:D==='Z-'?(p,t)=>t?[c-p[0],y0+p[1],f-p[2]]:[-p[0],p[1],-p[2]]:(p,t)=>t?[f-p[2],y0+p[1],c+p[0]]:[-p[2],p[1],p[0]];
 const FU=(name,inh,fn,rack)=>{fill={name,inh,fn,rack};};
 function front(D,f,a0,a1,y0,y1,m){lb(D,f,a0+G,a1-G,y0+G,y1-G,-.019,0,m,{st:.12,skip:{'Z+':'z','Z-':'Z','X-':'X'}[D]});const o=pose;pose=part;lb(D,f,a0+G,a1-G,y0+G,y1-G,-.0195,-.019,m,{st:.2,skip:{'Z+':'xyXYZ','Z-':'xyzXY','X-':'yzxYZ'}[D]});pose=o;}
 function drawer(D,f,a0,a1,y0,y1,dp,m){const q=fill||{};fill=null;hollow(D,f,a0,a1,y0,y1,dp);part='d'+id++;parts[part]={t:'slide',v:DV[D],s:dp*.9,c:y0<.2?1:y0<.6?.68:.4,sd:D,blk:f>2&&D!=='X-',name:q.name||'Auszug',inh:q.inh};front(D,f,a0,a1,y0,y1,m);
  pose=hid=part;const h=Math.min(y1-.045,y0+.24),b0=a0+.02,b1=a1-.02,e=-dp+.03,o={st:.12,g:0};
  lb(D,f,b0,b1,y0+.025,y0+.035,e,-.019,'innerw',o);lb(D,f,b0,b0+.014,y0+.02,h,e,-.019,'innerw',o);lb(D,f,b1-.014,b1,y0+.02,h,e,-.019,'innerw',o);lb(D,f,b0,b1,y0+.02,h,e,e+.014,'innerw',o);
  if(q.fn){xf=frame(D,f,(a0+a1)/2,y0+.0352);q.fn(b1-b0-.04,dp-.075);xf=null;}pose=hid=part='';}
 function door(D,f,a0,a1,y0,y1,dp,m,hinge,_,shelves,im,yt){const q=fill||{};fill=null;im=im||'innerw';const me='t'+id++;pose=me;
  lb(D,f,a0+.004,a1-.004,y0+.004,(yt||y1)-.004,-dp,-.021,im,{inv:1,st:.12,skip:{'Z+':'Z','Z-':'z','X-':'x'}[D]});
  (shelves||[]).forEach(y=>lb(D,f,a0+.01,a1-.01,y,y+.016,-dp+.01,q.rack?-.15:-.06,im,{st:.12,g:0}));
  hid=me;if(q.fn){xf=frame(D,f,(a0+a1)/2,0);q.fn(a1-a0-.03,dp-.03);xf=null;}part=me;if(q.rack){xf=frame(D,f,(a0+a1)/2,0);q.rack(a1-a0-.07);xf=null;}hid=pose='';
  const pv=PT[D](f,hinge?a1:a0,0,0),sg=(D==='X-'?-1:D==='Z-'?-1:1)*(hinge?1:-1);parts[me]={t:'hinge',pv,a:sg*1.75,name:q.name||'Schrank',inh:q.inh};front(D,f,a0,a1,y0,y1,m);part='';return me;}
 const rows=(D,f,c,ys,dp,m,ff)=>c.forEach(([a,b],k)=>{for(let i=0;i<ys.length-1;i++){FU(...ff[k][i]);drawer(D,f,a,b,ys[i],ys[i+1],dp,m);}});

 /* ---------- Inhalt: kleine Gegenstände ---------- */
 const B3=(x,y,z,w,h,d,m,g)=>box(x-w/2,x+w/2,y,y+h,z-d/2,z+d/2,m,{st:.12,g:g==null?0:g});
 const plates=(x,y,z,r,n,m)=>{for(let i=0;i<n;i++)lathe(x,y+i*.011,z,[[0,0],[r*.6,0],[r,.016],[r*.97,.018],[r*.58,.005],[0,.005]],i%4===3?'cer2':m||'cer1',22);};
 const bowls=(x,y,z,r,n,m)=>{for(let i=0;i<n;i++)lathe(x,y+i*.022,z,[[0,0],[r*.45,0],[r*.85,r*.35],[r,r*.72],[r*.95,r*.72],[r*.8,r*.38],[0,.012]],m||'cer2',20);};
 const cup=(x,y,z,m,a)=>{lathe(x,y,z,[[0,0],[.034,0],[.041,.03],[.041,.085],[.037,.085],[.036,.03],[0,.008]],m,16);const c=Math.cos(a||0),s=Math.sin(a||0),p=[];for(let i=0;i<=6;i++){const t=-1.3+2.6*i/6;p.push([x+c*(.038+.026*Math.cos(t)),y+.046+.026*Math.sin(t),z+s*(.038+.026*Math.cos(t))]);}tube(p,.0045,m,6);};
 const glas=(x,y,z,h)=>lathe(x,y,z,[[0,0],[.028,0],[.036,h],[.034,h],[.026,.012],[0,.012]],'gls',16);
 const wine=(x,y,z)=>lathe(x,y,z,[[0,0],[.034,.002],[.005,.008],[.004,.085],[.03,.115],[.039,.15],[.032,.205],[.031,.205],[.037,.15],[.028,.118],[0,.092]],'gls',16);
 const pot=(x,y,z,r,h,m,lid)=>{lathe(x,y,z,[[0,0],[r-.006,0],[r,.008],[r,h],[r+.004,h+.003],[r-.004,h+.003],[r-.005,.008],[0,.006]],m,26);[-1,1].forEach(s=>tube([[x+s*r,y+h*.78,z-.03],[x+s*(r+.032),y+h*.8,z-.026],[x+s*(r+.032),y+h*.8,z+.026],[x+s*r,y+h*.78,z+.03]],.0055,m==='steel'?'steel':m,7));
  if(lid){lathe(x,y+h+.004,z,[[r+.003,0],[r*.9,.012],[r*.3,.024],[0,.026]],lid,26);lathe(x,y+h+.028,z,[[0,0],[.008,0],[.008,.012],[.017,.016],[.015,.026],[0,.028]],'brass',14);}};
 const pan=(x,y,z,r,a,m)=>{lathe(x,y,z,[[0,0],[r*.8,0],[r,.045],[r-.005,.045],[r*.78,.006],[0,.006]],m||'iron',28);const c=Math.cos(a),s=Math.sin(a);tube([[x+c*r*.97,y+.04,z+s*r*.97],[x+c*(r+.07),y+.058,z+s*(r+.07)],[x+c*(r+.17),y+.062,z+s*(r+.17)]],.009,'oak',8);};
 const btl=(x,y,z,r,h,m,cap)=>{lathe(x,y,z,[[0,0],[r,0],[r,h*.62],[r*.38,h*.8],[r*.36,h*.95],[0,h*.95]],m,16);lathe(x,y+h*.93,z,[[r*.42,0],[r*.42,h*.07],[0,h*.07]],cap||'brass',12);};
 const jar=(x,y,z,r,h,m,cap)=>{lathe(x,y+.004,z,[[0,0],[r*.93,0],[r*.93,h*.74],[0,h*.76]],m,18);lathe(x,y,z,[[0,0],[r,0],[r,h*.9],[r*.9,h*.93]],'gls',18);lathe(x,y+h*.91,z,[[r*.96,0],[r*.96,h*.09],[0,h*.09]],cap||'oak',18);};
 const carton=(x,y,z,m,h,cap)=>{B3(x,y,z,.07,h||.20,.07,m,1);B3(x,y+(h||.20),z,.07,.018,.012,m);if(cap)cyl(x+.012,y+(h||.2),z+.018,.012,.014,cap,10);B3(x,y+.05,z+.0352,.05,.07,.0008,'white');};
 const pack=(x,y,z,w,h,d,m,lab)=>{B3(x,y,z,w,h,d,m,1);if(lab)B3(x,y+h*.28,z+d/2+.0004,w*.72,h*.42,.0008,lab);};
 const egg=(x,y,z)=>ball(x,y+.026,z,.021,'egg',10,1.28);
 const towel=(x,y,z,w,d,n,ms)=>{for(let i=0;i<n;i++)rbox(x,y+.012+i*.023,z,w,.023,d,.010,ms[i%ms.length]);};
 const roll=(x,y,z,r,l,m)=>{const b=[];tube([[x-l/2,y+r,z],[x+l/2,y+r,z]],r,m,16);[-1,1].forEach(s=>{const o=xf;const bx=x+s*l/2;xf=(p,t)=>{const q=[p[1]*s,-p[0]*s,p[2]];return o(t?[bx+q[0],y+r+q[1],z+q[2]]:q,t);};lathe(0,0,0,[[r,0],[r*.35,.0005]],m,16);xf=o;});};
 const knife=(x,y,z,l,h)=>{B3(x,y+.004,z-l/2-.0,.002+h*.6,.002,l,'steel');B3(x,y,z+.055,.017,.014,.11,'oak',2);};
 const fork=(x,y,z)=>{tube([[x,y+.004,z+.09],[x,y+.004,z-.03]],.0038,'steel',6);B3(x,y+.003,z-.045,.022,.0025,.03,'steel');[-1,0,1].forEach(i=>B3(x+i*.0085,y+.003,z-.08,.0045,.0025,.042,'steel'));};
 const spoon=(x,y,z,k)=>{k=k||1;tube([[x,y+.004,z+.09*k],[x,y+.004,z-.04*k]],.0036,'steel',6);const b=[];lathe(x,y+.001,z-.062*k,[[0,0],[.012*k,.002],[.019*k,.008],[.017*k,.008],[.010*k,.004],[0,.003]],'steel',14);};
 const tknife=(x,y,z)=>{B3(x,y+.002,z+.05,.011,.005,.085,'steel');B3(x,y+.002,z-.045,.015,.002,.105,'steel');};
 const div=(x,z0,z1,h)=>(z1=Math.min(z1,-.022),B3(x,0,(z0+z1)/2,.008,h||.05,z1-z0,'oakl',2));const divx=(x0,x1,z,h)=>B3((x0+x1)/2,0,z,x1-x0,h||.05,.008,'oakl');
 const crate=(x,y,z,w,h,d,m)=>{B3(x,y,z,w,.008,d,m);B3(x-w/2+.004,y,z,.008,h,d,m);B3(x+w/2-.004,y,z,.008,h,d,m);B3(x,y,z-d/2+.004,w,h,.008,m);B3(x,y,z+d/2-.004,w,h,.008,m);};
 const tomato=(x,y,z,r)=>{ball(x,y+r*.9,z,r,'tom',14,.88);for(let i=0;i<5;i++)leaf([x,y+r*1.72,z],[Math.cos(i*1.26),.25,Math.sin(i*1.26)],r*.7,r*.3,'salat');};
 const salad=(x,y,z,r)=>{ball(x,y+r*.8,z,r*.72,'salat',12,.9);for(let i=0;i<46;i++){const a=R(0,6.28),e=R(.1,1.4),q=r*.62;leaf([x+Math.cos(a)*q*Math.sin(e),y+r*.75+q*Math.cos(e)*.8,z+Math.sin(a)*q*Math.sin(e)],[Math.cos(a),R(.2,1),Math.sin(a)],r*.7,r*.7,'salat');}};
 const carrot=(x,y,z)=>{const o=.018;tube([[x,y+o,z+.09],[x,y+o,z+.03],[x,y+o,z-.03]],.014,'karot',10);tube([[x,y+o,z-.03],[x,y+o-.004,z-.085]],.008,'karot',8);for(let i=0;i<4;i++)leaf([x,y+o,z+.09],[R(-.3,.3),R(0,.4),1],.07,.015,'salat');};
 const dose=(x,y,z,w,h,d,m)=>{B3(x,y,z,w-.012,h*.7,d-.012,m);box(x-w/2,x+w/2,y-.001,y+h*.82,z-d/2,z+d/2,'gls',{st:.2});B3(x,y+h*.82,z,w+.006,h*.16,d+.006,'cer1');};
 /* Südwand: Hochschränke x 0–1,48 */
 box(0,3.7,0,PL,0,.55,'plinth',{st:.3,g:0});
 FU('Gefrierfach','Gemüse, Beeren, Brot, Eis und Vorgekochtes',(w,d)=>{[.115,.35,.58].forEach((y,k)=>{crate(0,y,-.30,.66,.12,.46,'gls');
   [[-.24,'mG'],[-.08,'mR'],[.08,'mB'],[.24,'kraft']].forEach(([x,m],i)=>{for(let j=0;j<2;j++)pack(x,y+.012,-.17-j*.17,.13,.135+.02*((i+k+j)%2),.10,['mG','mR','mB','kraft','mY'][(i+k*2+j)%5],'white');});});});
 KS=door('Z+',.62,0,.74,PL,.80,.60,'tall',0,0,[.33,.56],'white');
 FU('Kühlschrank','Obst und Gemüse, Milch, Käse, Eier, Gläser, Reste in Dosen, Getränke in der Tür',(w,d)=>{const z=-.30;
   box(-.33,.33,2.386,2.392,-.40,-.20,'fled',{st:.2});
   /* Gemüsefach */ box(-.35,.35,.82,1.00,-.158,-.152,'gls',{st:.3});salad(-.23,.808,z,.095);tomato(-.08,.808,-.23,.034);tomato(-.01,.808,-.23,.036);tomato(-.045,.808,-.30,.034);tomato(-.05,.86,-.26,.032);[.10,.145,.19].forEach(x=>carrot(x,.808,-.29));[.27,.28].forEach((x,i)=>ball(x,.85,-.23-i*.09,.038,i?'mG':'lemon',14,.95));
   /* Reste */ dose(-.22,1.067,z,.20,.09,.16,'mR');dose(-.22,1.158,z,.19,.07,.15,'pasta');dose(.02,1.067,z,.20,.10,.16,'salat');pot(.24,1.067,z,.085,.10,'emaille','emaille');
   /* Käse, Butter, Aufschnitt */ B3(-.22,1.337,z,.24,.012,.17,'oak');const kz=[-.28,-.20];pack(-.27,1.349,z,.09,.05,.11,'kaese');lathe(-.16,1.349,z,[[0,0],[.045,0],[.045,.035],[0,.035]],'cer1',20);lathe(.05,1.337,z,[[0,0],[.075,0],[.07,.01],[0,.01]],'cer1',20);pack(.05,1.347,z,.09,.035,.05,'kaese');pack(.22,1.337,-.27,.14,.02,.18,'mR','white');pack(.22,1.359,-.27,.14,.02,.18,'kraft','white');pack(.22,1.381,-.28,.13,.02,.17,'mY','white');
   /* Joghurt, Eier */ for(let i=0;i<4;i++){const x=-.29+i*.085;lathe(x,1.617,-.24,[[0,0],[.028,0],[.036,.085],[.038,.088],[0,.09]],i%2?'white':'mB',16);lathe(x,1.617,-.34,[[0,0],[.028,0],[.036,.085],[.038,.088],[0,.09]],i%2?'mR':'white',16);}
   B3(.19,1.617,-.28,.24,.03,.17,'kraft');for(let i=0;i<4;i++)for(let j=0;j<3;j++)egg(.103+i*.058,1.633,-.225-j*.055);
   /* Gläser */ [['mR',.036,.11],['kaf',.034,.10],['mY',.036,.12],['mG',.033,.10],['tom',.038,.12],['pasta',.034,.10]].forEach(([m,r,h],i)=>jar(-.29+i*.115,1.897,-.25-(i%2)*.07,r,h,m,i%2?'white':'brass'));
   pack(-.20,2.157,z,.22,.09,.20,'mB','white');lathe(.06,2.157,z,[[0,0],[.07,0],[.09,.06],[.085,.06],[.066,.008],[0,.008]],'cer1',22);for(let i=0;i<9;i++)ball(.06+R(-.045,.045),2.178+(i>5?.022:0),z+R(-.045,.045),.016,'tom',10);pack(.24,2.157,z,.12,.10,.16,'mG','white');},
  w=>{[.86,1.28,1.70,2.08].forEach((y,k)=>{B3(0,y,-.075,w,.008,.10,'gls');B3(0,y+.012,-.127,w,.05,.005,'gls');B3(0,y+.05,-.127,w,.008,.007,'steel');});
   carton(-.24,.868,-.075,'white',.20,'mB');carton(-.16,.868,-.075,'white',.20,'mB');carton(-.08,.868,-.075,'mY',.20,'mG');btl(.02,.868,-.075,.036,.30,'gflg','brass');btl(.11,.868,-.075,.037,.29,'gflw','white');btl(.21,.868,-.075,.037,.31,'gfln','mB');
   btl(-.22,1.288,-.075,.030,.20,'mR','white');btl(-.14,1.288,-.075,.028,.19,'mY','white');btl(-.06,1.288,-.075,.028,.21,'kaf','mR');btl(.03,1.288,-.075,.032,.24,'gfln','brass');btl(.12,1.288,-.075,.032,.24,'gfln','brass');btl(.21,1.288,-.075,.030,.22,'mG','brass');
   [['mR',-.22],['mG',-.13],['mY',-.04],['kaf',.06],['pasta',.16]].forEach(([m,x])=>jar(x,1.708,-.075,.036,.10,m,'brass'));pack(-.16,2.088,-.075,.12,.06,.07,'kaese','white');pack(.02,2.088,-.075,.12,.05,.07,'mB','white');[.15,.20,.25].forEach(x=>cyl(x,2.088,-.075,.019,.12,'cer1',12));});
 KS=door('Z+',.62,0,.74,.80,2.40,.60,'tall',0,0,[1.05,1.32,1.60,1.88,2.14],'white');parts[KS].light=[.37,2.37,.30,.12,0,1.6];
 const store=(a)=>(w,d)=>{[[-.18,2.406,'korb'],[.17,2.406,a?'cer2':'korb'],[-.18,2.797,'cer1'],[.17,2.797,'korb']].forEach(([x,y,m],i)=>{crate(x,y,-.30,.31,.20,.42,m);if(i%2)towel(x,y+.10,-.30,.26,.36,4,['cloth1','cer1','cloth2']);else for(let j=0;j<3;j++)pack(x-.09+j*.09,y+.01,-.28,.075,.24,.20,['mB','kraft','mR'][(j+i)%3],'white');});};
 FU('Stauraum oben','Selten Gebrauchtes in Körben: Picknick, Feiertagsdeko, Tischwäsche',store(0));door('Z+',.62,0,.74,2.40,H-.01,.60,'tall',0,0,[2.78]);
 FU('Bräter und Auflaufformen','Gusseiserner Bräter, Auflaufformen, Springform',(w,d)=>{pot(-.17,0,-.25,.135,.13,'emaille','emaille');[0,1,2].forEach(i=>{const y=i*.045;crate(.17,y,-.25,.30-i*.03,.055,.36-i*.04,['cer1','mB','cer2'][i]);});lathe(.17,.14,-.25,[[0,0],[.12,0],[.12,.06],[.117,.06],[.117,.004],[0,.004]],'iron',28);});drawer('Z+',.62,.74,1.48,PL,.52,.55,'tall');
 FU('Backzeug','Bleche, Muffinform, Rührschüsseln, Nudelholz, Backpapier',(w,d)=>{for(let i=0;i<3;i++)crate(-.10,i*.022,-.25,.42,.02,.38,i%2?'steel':'iron');B3(-.10,.068,-.25,.34,.006,.26,'iron');for(let i=0;i<4;i++)for(let j=0;j<3;j++)lathe(-.22+i*.08,.074,-.33+j*.08,[[.030,0],[.036,.026],[.033,.026],[.027,.003],[0,.003]],'iron',14);bowls(.22,0,-.35,.095,3,'cer1');roll(.225,.0,-.12,.021,.20,'oakl');roll(.225,.0,-.19,.024,.20,'mB');roll(.225,.042,-.155,.022,.20,'cer1');});drawer('Z+',.62,.74,1.48,.52,.94,.55,'tall');
 FU('Kochbücher und Kuchenplatte','Kochbücher, Etagere, Tortenring',(w,d)=>{['mB','cer1','mR','kaf','salat','cloth1','mY'].forEach((m,i)=>B3(-.31+i*.036,2.096,-.20,.031,.22+(i%3)*.02,.17,m,1));lathe(.16,2.096,-.26,[[0,0],[.06,0],[.02,.02],[.018,.09],[.14,.10],[.145,.112],[0,.108]],'cer1',26);lathe(.16,2.204,-.26,[[.10,0],[.10,.05],[.097,.05],[.097,0]],'steel',26);});door('Z+',.62,.74,1.48,2.09,2.40,.58,'tall',1);
 FU('Stauraum oben','Selten Gebrauchtes in Körben: Raclette, Fondue, große Platten',store(1));door('Z+',.62,.74,1.48,2.40,H-.01,.60,'tall',1,0,[2.78]);
 const app=(y0,y1,n)=>{box(.742,1.478,y0,y1,.05,.612,'tall');box(.80,1.42,y0+.012,y1-.012,.612,.622,'black');box(.82,1.40,y1-.095,y1-.092,.622,.6235,'steel');tube([[.86,y1-.135,.655],[1.36,y1-.135,.655]],.008,'brass');[.88,1.34].forEach(x=>tube([[x,y1-.135,.62],[x,y1-.135,.655]],.006,'brass'));box(1.05,1.17,y1-.068,y1-.038,.622,.6232,'disp');};
 app(.945,1.555);app(1.565,2.085);
 box(0,.0015,PL,H-.01,0,.60,'tall',{st:.6});box(0,1.48,H-.009,H-.006,0,.62,'tall',{st:.6,g:0});box(1.48,3.70,H-.009,H-.006,0,.62,'tall',{st:.6,g:0});box(1.461,1.48,PL,H-.01,0,.60,'tall',{skip:'xyY'});
 /* Unterschränke Süd x 1,48–3,08, Nische, Hängeschränke */
 rows('Z+',.62,[[1.48,2.28]],[PL,.50,.72,CAB],.55,'tall',[[
  ['Kaffee- und Teevorrat','Bohnen, Tee, Kakao, Zucker, Thermoskannen',(w,d)=>{[-.30,-.19,-.08].forEach((x,i)=>{pack(x,0,-.12,.09,.22,.07,i%2?'kraft':'kaf','white');pack(x,0,-.23,.09,.20,.07,i%2?'mR':'kraft','white');});for(let i=0;i<4;i++)pack(-.30+i*.075,0,-.39,.068,.13,.14,['mG','mY','mR','mB'][i],'white');btl(.08,0,-.14,.042,.27,'steel','kaf');btl(.19,0,-.14,.042,.27,'emaille','brass');[[.08,-.30,'cer1'],[.20,-.30,'kaf'],[.30,-.17,'cer2'],[.31,-.32,'mY'],[.14,-.42,'reis']].forEach(([x,z,m])=>jar(x,0,z,.045,.15,m));}],
  ['Tassen','Kaffeebecher, Espressotassen, Untertassen',(w,d)=>{for(let j=0;j<4;j++)for(let i=0;i<5;i++)cup(-.30+i*.105,0,-.07-j*.115,['cer1','cer2','emaille','cer3'][(i+j)%4],.6+(i%2)*.4);plates(.28,0,-.12,.07,7);plates(.28,0,-.28,.07,7,'cer2');for(let i=0;i<2;i++)lathe(.28,i*.055,-.42,[[0,0],[.022,0],[.031,.05],[.028,.05],[0,.008]],'cer1',14);}],
  ['Kaffeezubehör','Kapseln, Löffel, Filter, Siebträgerzubehör',(w,d)=>{[-.17,.05,.22].forEach(x=>div(x,-d,0));for(let i=0;i<4;i++)for(let j=0;j<8;j++)lathe(-.335+i*.043,0,-.04-j*.052,[[0,0],[.013,0],[.018,.026],[.019,.028],[0,.029]],['brass','mR','kaf','mG'][i],12);for(let i=0;i<6;i++)spoon(-.14+i*.03,0,-.13,.75);for(let i=0;i<5;i++)spoon(-.14+i*.035,0,-.34,.95);for(let i=0;i<14;i++)B3(.135,.0005+i*.003,-.16,.13,.0022,.16,i%2?'kraft':'cer1');cyl(.135,0,-.36,.029,.03,'steel',22);cyl(.135,.03,-.36,.014,.04,'oak',14);pack(.30,0,-.13,.10,.055,.15,'cloth1','white');pack(.30,0,-.32,.10,.06,.15,'kraft','white');}]]]);
 FU('Eckschrank','Küchenmaschine, Toaster, Mixer, Wasserkocher',(w,d)=>{const y=.477,z=-.27;B3(-.19,PL+.005,z,.20,.05,.30,'emaille');B3(-.19,PL+.055,z-.10,.11,.14,.09,'emaille');rbox(-.19,PL+.235,z+.01,.12,.10,.30,.045,'emaille');lathe(-.19,PL+.06,z+.06,[[0,0],[.05,0],[.085,.05],[.09,.10],[.086,.10],[0,.01]],'steel',24);B3(.17,PL+.005,z,.20,.18,.30,'steel');[-.04,.04].forEach(o=>B3(.17+o,PL+.186,z,.028,.002,.22,'iron'));B3(.17,PL+.09,z+.157,.03,.015,.02,'iron');lathe(-.22,y,z,[[0,0],[.075,0],[.07,.10],[0,.10]],'steel',22);lathe(-.22,y+.10,z,[[.055,0],[.075,.20],[.072,.20],[0,.01]],'gls',22);lathe(-.22,y+.30,z,[[.077,0],[.07,.025],[0,.03]],'iron',22);lathe(.02,y,z,[[0,0],[.08,0],[.085,.03],[.065,.19],[.02,.215],[0,.215]],'steel',24);tube([[.09,y+.04,z],[.135,y+.07,z],[.13,y+.17,z],[.07,y+.19,z]],.010,'iron',8);bowls(.24,y,z,.095,4,'cer1');});door('Z+',.62,2.28,3.03,PL,CAB,.60,'tall',0,0,[.46]);box(3.03,3.08,PL,CAB,.55,.62,'tall');
 const ST={st:.09,g:0};
 box(1.48,3.70,CAB,TOP,0,.635,'stone',ST);box(1.48,3.70,TOP,2.12,0,.02,'nische',{st:.09,g:0,of:[0,0]});box(3.68,3.70,TOP,2.12,.02,1.05,'nische',{st:.09,g:2,of:[0,0]});
 box(1.48,2.96,1.50,1.53,.02,.27,'stone',ST);box(1.50,2.94,1.494,1.50,.215,.235,'led',{st:.5});
 FU('Gläserschrank','Wassergläser, Weingläser, Karaffen',(w,d)=>{const a=2.128,b=2.497,c=2.857;for(let i=0;i<7;i++)for(let j=0;j<3;j++)glas(-.31+i*.095,a,-.10-j*.10,.12+(i>3?.03:0));for(let i=0;i<7;i++)for(let j=0;j<2;j++)wine(-.30+i*.098,b,-.11-j*.12);[-.2,.02].forEach(x=>lathe(x,c,-.2,[[0,0],[.06,0],[.065,.08],[.028,.17],[.04,.22],[.037,.22],[.025,.17],[0,.012]],'gls',20));lathe(.22,c,-.2,[[0,0],[.06,0],[.08,.10],[.05,.2],[.047,.2],[0,.01]],'cer1',22);});door('Z+',.62,1.48,2.22,2.12,H-.01,.60,'tall',0,0,[2.48,2.84]);
 FU('Vorräte','Nudeln, Reis, Müsli, Mehl, Linsen in Gläsern',(w,d)=>{const M=['pasta','reis','muesli','mR','kaf','kraft','kaese'];for(let i=0;i<6;i++){jar(-.29+i*.115,2.128,-.12,.046,.17+(i%2)*.06,M[i]);jar(-.29+i*.115,2.128,-.24,.046,.25,M[(i+3)%7]);}for(let i=0;i<5;i++)jar(-.28+i*.14,2.497,-.13,.055,.20,M[(i*2+1)%7]);for(let i=0;i<5;i++)pack(-.28+i*.14,2.497,-.27,.11,.26,.07,['kraft','mB','mR','mY','mG'][i],'white');[[-.19,'mB'],[.0,'kraft'],[.19,'mR']].forEach(([x,m])=>pack(x,2.857,-.18,.16,.24,.10,m,'white'));});door('Z+',.62,2.22,2.96,2.12,H-.01,.60,'tall',0,0,[2.48,2.84]);
 FU('Eckfach oben','Vasen, Servierplatten, Schalen',(w,d)=>{plates(-.17,2.128,-.22,.15,5);bowls(.17,2.128,-.22,.13,3,'cer1');[[-.24,.045,.22,'cer3'],[-.08,.06,.17,'emaille'],[.10,.05,.25,'cer1'],[.25,.055,.19,'cer2']].forEach(([x,r,h,m])=>lathe(x,2.497,-.2,[[0,0],[r*.8,0],[r,h*.35],[r*.45,h*.8],[r*.55,h],[r*.48,h],[0,.01]],m,20));crate(0,2.857,-.25,.55,.18,.36,'korb');towel(0,2.95,-.25,.48,.30,4,['cloth1','cer1','cloth2']);});door('Z+',.62,2.96,3.70,2.12,H-.01,.60,'tall',1,0,[2.48,2.84]);
 box(1.48,3.70,2.113,2.122,0,.60,'tall',{g:0});box(1.50,3.68,2.106,2.113,.49,.515,'led',{st:.5});
 /* Gartenzeile z 0,62–2,60 mit Spüle unter dem Fenster */
 box(3.15,3.70,0,PL,.55,2.60,'plinth',{st:.3,g:2});box(3.08,3.15,PL,CAB,.62,.67,'oak');
 rows('X-',3.08,[[.67,1.36]],[PL,.50,.72,CAB],.55,'oak',[[
  ['Getränke und Vorrat','Wasserflaschen, Öl, Kartoffeln, Zwiebeln',(w,d)=>{for(let i=0;i<3;i++)for(let j=0;j<3;j++)btl(-.25+i*.09,0,-.08-j*.10,.039,.30,j===2?'gflg':'gfln',j===2?'brass':'mB');crate(.16,0,-.13,.26,.13,.20,'korb');for(let i=0;i<9;i++)ball(.075+(i%4)*.055,.03+(i>4?.055:0),-.09-(i%2)*.075,.034,'kart',10,.8);crate(.16,0,-.36,.26,.13,.20,'korb');for(let i=0;i<8;i++)ball(.075+(i%4)*.055,.034+(i>4?.05:0),-.32-(i%2)*.075,.033,i%3?'zwie':'mR',12,.95);}],
  ['Vorratsdosen','Dosen mit Deckel, Brotdosen',(w,d)=>{[[-.22,-.12],[0,-.12],[.21,-.12],[-.22,-.35],[0,-.35]].forEach(([x,z],i)=>{dose(x,.002,z,.19,.07,.18,['mR','reis','salat','pasta','mY'][i]);if(i%2===0)dose(x,.074,z,.17,.05,.16,'cer1');});[0,1].forEach(i=>pack(.21,i*.066,-.35,.18,.06,.15,['mB','emaille'][i]));}],
  ['Tücher und Folien','Geschirrtücher, Folie, Beutel, Topflappen',(w,d)=>{div(.03,-d,0);towel(-.22,0,-.13,.17,.20,4,['cloth1','cer1','cloth2','emaille']);towel(-.22,0,-.36,.17,.20,4,['cloth2','emaille','cer1']);towel(-.06,0,-.13,.13,.20,3,['mR','cer1']);towel(-.06,0,-.36,.13,.20,4,['cer1','cloth1']);['mB','kraft','mG','mR'].forEach((m,i)=>pack(.185,0,-.06-i*.075,.28,.055,.055,m));towel(.18,0,-.41,.18,.12,2,['mR','cloth1']);}]]]);
 FU('Spülenschrank','Mülltrennung mit drei Eimern, Spülmittel, Bürsten',(w,d)=>{[[-.19,'mG'],[0,'mB'],[.19,'mY']].forEach(([x,m])=>{B3(x,PL+.006,-.33,.175,.36,.34,'cer3');B3(x,PL+.366,-.33,.18,.02,.345,m);});[[-.22,'mY'],[-.14,'mB'],[-.06,'white']].forEach(([x,m])=>btl(x,PL+.006,-.09,.030,.22,m,'white'));lathe(.05,PL+.006,-.09,[[0,0],[.035,0],[.035,.09],[.032,.09],[0,.01]],'cer1',16);tube([[.05,PL+.02,-.09],[.065,PL+.2,-.09]],.007,'oakl',8);ball(.067,PL+.21,-.09,.022,'cer1',10);pack(.17,PL+.006,-.09,.12,.05,.08,'mY');pack(.17,PL+.056,-.09,.11,.04,.07,'mG');});door('X-',3.08,1.36,2.00,PL,CAB,.58,'oak',0,0,null,null,.69);
 part='g1';parts.g1={t:'flap',pv:[3.08,PL+.02,0],a:1.45,name:'Geschirrspüler',inh:'Teller unten, Tassen und Gläser oben'};box(3.08,3.099,PL+G,CAB-G,2.00+G,2.60-G,'oak');pose='g1';box(3.099,3.12,PL+.03,CAB-.02,2.03,2.57,'sink',{st:.12});part='';
 lb('X-',3.08,2.005,2.595,PL+.02,CAB-.004,-.58,-.042,'sink',{inv:1,st:.1,skip:'x'});hid='g1';xf=frame('X-',3.08,2.30,0);
 [.20,.56].forEach((y,k)=>{for(let i=0;i<9;i++)tube([[-.25+i*.0625,y,-.55],[-.25+i*.0625,y,-.08]],.002,'steel',4);for(let i=0;i<7;i++)tube([[-.26,y,-.55+i*.078],[.26,y,-.55+i*.078]],.002,'steel',4);tube([[-.26,y+.06,-.55],[-.26,y+.06,-.08],[.26,y+.06,-.08],[.26,y+.06,-.55]],.003,'steel',5);});
 {const o=xf;for(let i=0;i<9;i++){const cz=-.12-i*.045;xf=(p,t)=>{const q=[p[0],p[2],-p[1]];return o(t?[-.11+q[0],.325+q[1],cz+q[2]]:q,t);};plates(0,0,0,.115,1,i%3?'cer1':'cer2');}xf=o;}
 pot(.14,.205,-.20,.085,.09,'steel');bowls(.14,.205,-.42,.08,2,'cer1');for(let i=0;i<3;i++)for(let j=0;j<4;j++)cup(-.20+i*.10,.566,-.13-j*.11,['cer1','cer2','emaille'][(i+j)%3],.7);for(let j=0;j<5;j++)glas(.12,.566,-.12-j*.09,.12),glas(.205,.566,-.12-j*.09,.12);xf=null;pose=hid='';box(3.08,3.15,PL,CAB,2.60,2.64,'oak');
 box(3.06,3.18,CAB,TOP,.635,2.60,'stone',{st:.09,g:2});box(3.56,3.70,CAB,TOP,.635,2.60,'stone',{st:.09,g:2});box(3.18,3.56,CAB,TOP,.635,1.40,'stone',{st:.09,g:2});box(3.18,3.56,CAB,TOP,1.96,2.60,'stone',{st:.09,g:2});
 box(3.170,3.570,.695,.898,1.390,1.970,'sink',{skip:'Y',st:.1});box(3.175,3.565,.70,.905,1.395,1.965,'sink',{inv:1,skip:'Y',st:.06});cyl(3.37,.701,1.68,.045,.004,'frame',20);
 {const p=[];for(let i=0;i<=3;i++)p.push([3.625,TOP+i*.09,1.68]);for(let i=1;i<=12;i++){const t=Math.PI*i/12;p.push([3.525+Math.cos(t)*.10,TOP+.27+Math.sin(t)*.10,1.68]);}p.push([3.425,TOP+.21,1.68]);tube(p,.0125,'brass',14);cyl(3.625,TOP,1.68,.024,.012,'brass');tube([[3.625,TOP+.08,1.68],[3.625,TOP+.09,1.755]],.007,'brass');}
 /* Halbinsel 2,10 × 1,00 m, Stauraum von beiden Seiten, Steinwange am Ende */
 box(1.70,3.70,0,PL,2.70,3.50,'plinth',{st:.3,g:0});
 rows('Z-',2.64,[[1.64,2.36],[2.36,3.08]],[PL,.40,.70,CAB],.50,'oak',[[
  ['Töpfe','Drei Töpfe mit Deckel, Nudeltopf, Stielkasserolle',(w,d)=>{pot(-.19,0,-.13,.105,.13,'steel','steel');pot(.17,0,-.14,.12,.16,'steel','steel');pot(-.17,0,-.33,.075,.09,'steel','steel');pot(.05,0,-.345,.07,.08,'copper','copper');pot(.24,0,-.345,.06,.09,'steel','steel');}],
  ['Pfannen','Pfannen in drei Größen, Deckel, Wok',(w,d)=>{pan(-.18,0,-.21,.135,-.55);pan(-.18,.05,-.21,.12,-.35,'copper');pan(-.18,.10,-.21,.105,-.15);[.12,.155,.19,.225].forEach((x,i)=>{const o=xf;xf=(p,t)=>{const q=[-p[1],p[0],p[2]];return o(t?[x+.05+q[0],.115+q[1],-.30+q[2]]:q,t);};lathe(0,0,0,[[.11-.006*i,0],[.10-.006*i,.010],[.02,.018],[0,.018]],i%2?'steel':'copper',24);xf=o;});towel(.20,0,-.09,.18,.14,2,['mR','cloth1']);}],
  ['Besteck','Messer, Gabeln, Löffel, Teelöffel im Eicheneinsatz',(w,d)=>{const x0=-w/2,st=w/6;for(let i=1;i<6;i++)div(x0+i*st,-d,0,.055);divx(x0+4*st,w/2,-.21,.055);for(let k=0;k<2;k++)for(let i=0;i<5;i++){const o=(i-2)*.018,y=k*.009,z=-.14-(k?.03:0);tknife(x0+st*.5+o,y,z);}for(let k=0;k<3;k++)for(let i=0;i<3;i++){const o=(i-1)*.030,y=k*.008;fork(x0+st*1.5+o,y,-.14-k*.03);spoon(x0+st*2.5+o*.98,y,-.14-k*.03);}for(let k=0;k<3;k++)for(let i=0;i<3;i++)fork(x0+st*3.5+(i-1)*.028,k*.008,-.15-k*.03);for(let k=0;k<2;k++)for(let i=0;i<4;i++){spoon(x0+st*4.5+(i-1.5)*.024,k*.007,-.10-k*.02,.72);spoon(x0+st*4.5+(i-1.5)*.024,k*.007,-.31-k*.02,.72);}[0,1].forEach(i=>{fork(x0+st*5.5-.03+i*.05,0,-.10);spoon(x0+st*5.5-.03+i*.05,0,-.31,1);});}]],[
  ['Große Töpfe und Siebe','Suppentopf, Dampfgarer, Sieb, Schüsseln',(w,d)=>{pot(-.18,0,-.21,.14,.18,'emaille','emaille');lathe(.17,0,-.14,[[0,0],[.05,0],[.115,.07],[.125,.09],[.12,.09],[.108,.07],[0,.006]],'steel',28);lathe(.17,.03,-.14,[[0,0],[.05,0],[.105,.07],[.112,.09],[.108,.09],[0,.006]],'cer1',28);pot(.17,0,-.345,.085,.13,'steel','steel');}],
  ['Öle, Gewürze, Essig','Öle, Essig, Salz, Pfeffer, Gewürzgläser neben dem Kochfeld',(w,d)=>{for(let i=0;i<4;i++)btl(-.29+i*.085,0,-.07,.032,.22,['gflg','oel','kaf','gflg'][i],'brass');for(let i=0;i<4;i++)btl(-.29+i*.085,0,-.17,.032,.20,['oel','mR','gflw','oel'][i],'iron');const M=['mR','karot','mY','salat','kaf','muesli','tom','reis','mG'];for(let i=0;i<5;i++)for(let j=0;j<6;j++)jar(.075+i*.055,0,-.06-j*.065,.022,.085,M[(i*2+j)%9],'iron');[-.27,-.17,-.07].forEach((x,i)=>jar(x,0,-.32,.045,.13,['reis','muesli','reis'][i]));}],
  ['Kochbesteck und Messer','Kochmesser, Schneebesen, Pfannenwender, Kellen, Schäler',(w,d)=>{[-.06,.13].forEach(x=>div(x,-d,0,.055));[.20,.17,.15,.12,.10].forEach((l,i)=>knife(-.29+i*.045,0,-.20,l,.05-.006*i));[0,.045,.09].forEach((o,i)=>{const x=-.03+o;tube([[x,.008,-.04],[x,.008,-.26]],.006,i===1?'steel':'oakl',8);if(i===0)B3(x+.008,.004,-.31,.055,.004,.10,'oakl');if(i===1)B3(x+.004,.004,-.31,.05,.003,.09,'steel');if(i===2)lathe(x,.002,-.31,[[0,0],[.022,.003],[.030,.016],[.027,.016],[0,.004]],'oakl',14);});
   {const x=.18;tube([[x,.02,-.03],[x,.02,-.15]],.008,'steel',8);for(let k=0;k<5;k++){const a=k*Math.PI/5,p=[];for(let i=0;i<=8;i++){const t=i/8;p.push([x+Math.cos(a)*.026*Math.sin(t*Math.PI),.027+Math.sin(a)*.022*Math.sin(t*Math.PI),-.15-.13*t]);}tube(p,.0012,'steel',4);tube(p.map(q=>[2*x-q[0],.054-q[1],q[2]]),.0012,'steel',4);}}
   {const x=.25;tube([[x,.008,-.03],[x,.008,-.24]],.005,'steel',8);lathe(x,.0,-.28,[[0,0],[.025,.004],[.040,.03],[.037,.03],[0,.007]],'steel',18);}tube([[.31,.01,-.05],[.31,.01,-.15]],.009,'mR',8);B3(.31,.006,-.18,.03,.004,.05,'steel');tube([[.31,.01,-.24],[.31,.01,-.34]],.009,'oak',8);B3(.31,.006,-.37,.05,.002,.05,'steel');}]]]);
 rows('Z+',3.56,[[1.64,2.327],[2.327,3.013],[3.013,3.70]],[PL,.40,.70,CAB],.38,'oak',[[
  ['Große Teller','Speiseteller und Platten für zehn Personen',(w,d)=>{plates(-.17,0,-.16,.135,12);plates(.13,0,-.16,.135,10,'cer2');}],
  ['Kleine Teller und Schalen','Dessertteller, Müslischalen',(w,d)=>{plates(-.21,0,-.15,.10,10);bowls(.0,0,-.15,.082,5);bowls(.19,0,-.15,.082,5,'cer1');}],
  ['Servietten und Tischsets','Stoffservietten, Untersetzer, Kerzen',(w,d)=>{towel(-.21,0,-.16,.16,.20,4,['cloth1','cer1','cloth2']);towel(-.03,0,-.16,.16,.20,4,['emaille','cloth2']);div(.075,-d,0,.05);[0,1,2,3].forEach(i=>tube([[.105+i*.03,.012,-.03],[.105+i*.03,.012,-.27]],.010,i%2?'cer1':'mR',10));cyl(.27,0,-.08,.045,.012,'oakl',20);cyl(.27,.012,-.08,.045,.012,'oakl',20);cyl(.27,0,-.20,.045,.012,'oakl',20);}]],[
  ['Schüsseln und Salatbesteck','Große Schüsseln, Salatbesteck, Brotkorb',(w,d)=>{bowls(-.17,0,-.16,.145,3,'cer1');lathe(.15,0,-.16,[[0,0],[.08,0],[.13,.09],[.125,.09],[0,.01]],'korb',26);for(let i=0;i<4;i++)ball(.11+(i%2)*.08,.075,-.12-(i>>1)*.08,.045,'kraft',12,.75);}],
  ['Karaffen und Gläser für den Tisch','Wassergläser, Karaffe',(w,d)=>{for(let i=0;i<5;i++)for(let j=0;j<3;j++)glas(-.27+i*.09,0,-.07-j*.09,.11);[.20,.20].forEach((x,i)=>lathe(x+.0,0,-.09-i*.14,[[0,0],[.05,0],[.055,.09],[.028,.16],[.036,.20],[.033,.20],[0,.01]],'gls',20));}],
  ['Tischbesteck','Servierbesteck, Kerzenständer, Streichhölzer',(w,d)=>{[-.10,.12].forEach(x=>div(x,-d,0,.05));for(let i=0;i<5;i++)fork(-.28+i*.036,0,-.15);for(let i=0;i<5;i++)spoon(-.07+i*.038,0,-.15,1.15);[0,1].forEach(i=>lathe(.18+i*.08,0,-.10,[[0,0],[.032,0],[.03,.008],[.012,.014],[.013,.05],[0,.05]],'brass',16));pack(.20,0,-.22,.10,.03,.06,'mR');}]],[
  ['Spielkiste','Kiste mit Bauklötzen und Ball',(w,d)=>{crate(0,0,-.16,.52,.14,.27,'korb');for(let i=0;i<34;i++){const s=R(.03,.05);B3(R(-.22,.22),.01+Math.floor(i/14)*.042,-.16+R(-.10,.10),s*1.3,s,s,['mR','mY','mB','mG','oakl'][i%5]);}ball(.10,.17,-.13,.045,'mR',16);}],
  ['Kindergeschirr','Teller, Becher, Lätzchen, Brotdose',(w,d)=>{plates(-.21,0,-.15,.085,3,'mB');plates(-.21,.036,-.15,.085,3,'mY');bowls(-.01,0,-.10,.06,2,'mG');[0,1,2].forEach(i=>lathe(-.05+i*.075,0,-.24,[[0,0],[.028,0],[.034,.075],[.031,.075],[0,.006]],['mR','mB','mY'][i],16));towel(.19,0,-.12,.18,.14,4,['cloth1','mY','cer1']);pack(.20,0,-.26,.16,.055,.09,'emaille');}],
  ['Krimskrams','Stifte, Block, Batterien, Klebeband, Taschenlampe',(w,d)=>{div(-.05,-d,0,.05);div(.14,-d,0,.05);['mR','mB','kaf','mG','mY'].forEach((m,i)=>tube([[-.28+i*.018,.006,-.05],[-.28+i*.018,.006,-.19]],.004,m,6));B3(-.13,0,-.15,.12,.014,.17,'cer1');B3(-.13,.014,-.15,.12,.001,.17,'white');for(let i=0;i<5;i++)tube([[-.02+i*.022,.008,-.05],[-.02+i*.022,.008,-.10]],.0075,i%2?'brass':'iron',8);lathe(.045,0,-.20,[[.022,0],[.045,0],[.045,.022],[.022,.022],[.022,0]],'oel',20);roll(.22,.0,-.12,.017,.13,'iron');pack(.22,0,-.23,.12,.03,.07,'mB');}]]]);
 box(1.60,3.70,CAB,TOP,2.60,3.60,'stone',{st:.07,g:0});box(1.61,1.64,0,CAB,2.615,3.585,'wange',{st:.08,g:1});
 box(2.10,2.90,TOP,TOP+.005,2.70,3.22,'black',{st:.1});box(2.26,2.74,TOP+.005,TOP+.007,2.945,2.985,'plinth');
 [[2.25,2.83,.09],[2.25,3.09,.075],[2.75,2.83,.09],[2.75,3.09,.075]].forEach(([x,z,r])=>lathe(x,TOP+.0055,z,[[r+.002,0],[r,0.0003]],'ring',36));
 /* ---------- Essplatz ---------- */
 const TX=1.89,TZ=6.13,TA=.55,TB=1.30,TN=2.5;tag='dine';
 /* ovale Körper: Superellipse, Profil [Anteil, y], Maserung längs */
 const se=(t,A,B,n)=>{const c=Math.cos(t),q=Math.sin(t);return [Math.sign(c)*Math.pow(Math.abs(c),2/n)*A,Math.sign(q)*Math.pow(Math.abs(q),2/n)*B];};
 function oval(cx,cy,cz,A,B,n,pf,m,seg,sm){const b=bk(m),N=pf.map((p,k)=>{const f=(i,j)=>{const dr=(pf[j][0]-pf[i][0])*Math.min(A,B),dy=pf[j][1]-pf[i][1],l=Math.hypot(dr,dy)||1;return [dy/l,-dr/l];};return f;});
  for(let k=0;k<pf.length-1;k++){const s0=b.p.length/3;for(let j=0;j<2;j++){const K=k+j;let q=N[k](k,k+1);if(sm){const o=j?k+1:k-1;if(o>=0&&o<pf.length-1){const w=N[o](o,o+1);q=[q[0]+w[0],q[1]+w[1]];const l=Math.hypot(...q);q=[q[0]/l,q[1]/l];}}
    for(let i=0;i<=seg;i++){const t=i/seg*6.283185,[x,z]=se(t,A,B,n),r=pf[K][0],gx=Math.sign(x)*Math.pow(Math.abs(x/A),n-1)/A,gz=Math.sign(z)*Math.pow(Math.abs(z/B),n-1)/B,l=Math.hypot(gx,gz)||1,px=x*r,pz=z*r;
     const flat=Math.abs(q[1])>.8;put(b,[cx+px,cy+pf[K][1],cz+pz],[gx/l*q[0],q[1],gz/l*q[0]],flat?px+.7:(m==='oak'&&pf.length<9?i/seg*1.3:px+pf[K][1]),flat?pz:(pf.length<9?pf[K][1]:pz));}}
   for(let i=0;i<seg;i++){const a=s0+i,d=a+seg+1;b.i.push(a,d+1,a+1,a,d,d+1);}}}
 tag='ceil';oval(1.82,H+.46,4.30,.48,.48,5,[[1,0],[.97,.06],[.86,.13],[.66,.185],[.36,.215],[0,.225]],'glass',40,1);tag='dine';
 oval(TX,.71,TZ,TA,TB,TN,[[0,-.0],[.25,0],[.5,0],[.72,0],[.90,0],[.955,.010],[.985,.021],[1,.030],[.998,.036],[.985,.040],[.93,.040],[.82,.040],[.7,.040],[.56,.040],[.42,.040],[.28,.040],[.14,.040],[0,.040]],'oak',72);
 [-.62,.62].forEach(o=>{oval(TX,0,TZ+o,.17,.24,2.3,[[1.12,0],[1.12,.012],[1.02,.03],[.93,.18],[.88,.36],[.93,.54],[1.06,.71]],'oak',36,1);});
 box(TX-.05,TX+.05,.655,.705,TZ-.62,TZ+.62,'oak',{g:2,skip:'zZ'});
 /* Stuhl: gepolsterte Schale, Lehne läuft um den Sitz, schlanke Holzbeine */
 function chair(x,z,a){const c=Math.cos(a),s=Math.sin(a);xf=(p,t)=>[p[0]*c+p[2]*s+(t?x:0),p[1],-p[0]*s+p[2]*c+(t?z:0)];
  oval(0,.395,0,.245,.235,2.7,[[0,0],[.6,0],[.90,.002],[.985,.016],[1,.036],[.995,.058],[.95,.076],[.82,.086],[.5,.090],[0,.091]],'fabric',28,1);
  /* Lehne */ {const b=bk('fabric'),s0=b.p.length/3,NP=26,NS=14,MX=1.5;for(let i=0;i<=NP;i++){const u=Math.sin((-1+2*i/NP)*Math.PI/2),f=u*MX,e=Math.sqrt(Math.max(0,1-Math.pow(Math.abs(u),9))),co=Math.cos(Math.abs(u)*1.45),hh=(.050+.062*co)*Math.max(.02,e),th=.027*Math.max(.02,e),yc=.655+.075*co,R0=.262+.012*co,P=[Math.sin(f)*R0,yc,Math.cos(f)*R0*.98+.01],tl=.10*Math.cos(u*1.5);
    for(let j=0;j<=NS;j++){const w=j/NS*6.283185,cw=Math.cos(w),sw=Math.sin(w),k=2/2.6,ra=Math.sign(cw)*Math.pow(Math.abs(cw),k)*th,up=Math.sign(sw)*Math.pow(Math.abs(sw),k)*hh,rr=ra+up*tl;let nr=Math.sign(cw)*Math.pow(Math.abs(cw),2-k)/th,ny=Math.sign(sw)*Math.pow(Math.abs(sw),2-k)/hh;const l=Math.hypot(nr,ny);nr/=l;ny/=l;
     put(b,[P[0]+Math.sin(f)*rr,P[1]+up,P[2]+Math.cos(f)*rr],[Math.sin(f)*nr,ny,Math.cos(f)*nr],f*.27,j/NS*.4);}}
   for(let i=0;i<NP;i++)for(let j=0;j<NS;j++){const a=s0+i*(NS+1)+j,d=a+NS+1;b.i.push(a,d+1,a+1,a,d,d+1);}}
  const lg=(...q)=>tube(q,k=>.0105+.006*Math.sin(Math.min(1,k*1.25)*Math.PI*.62),'oak',9);
  [-1,1].forEach(q=>{lg([q*.225,0,-.205],[q*.205,.22,-.185],[q*.185,.41,-.165]);lg([q*.225,0,.255],[q*.205,.22,.225],[q*.185,.42,.215],[q*.176,.62,.232]);});
  tube([[-.19,.375,-.168],[.19,.375,-.168]],.009,'oak',7);tube([[-.188,.375,.216],[.188,.375,.216]],.009,'oak',7);[-1,1].forEach(q=>tube([[q*.188,.375,-.168],[q*.188,.375,.216]],.009,'oak',7));xf=null;}
 [-.74,0,.74].forEach(o=>{const hw=TA*Math.pow(1-Math.pow(Math.abs(o)/TB,TN),1/TN);[-1,1].forEach(q=>chair(TX+q*(hw+.10),TZ+o+R(-.015,.015),Math.atan2(q,Math.sign(o)*(Math.abs(o)>.5?.16:0)+R(-.05,.05))));});
 lathe(1.89,.75,5.92,[[0,0],[.06,0],[.085,.05],[.09,.10],[.07,.17],[.038,.21],[.042,.24]],'cer1',28);sprig(1.89,.96,5.92,8,.30,.24,.055,'leaf');
 lathe(1.86,.75,6.42,[[0,0],[.09,.004],[.15,.05],[.155,.055],[.145,.052],[.085,.014],[0,.012]],'cer2',30);[[-.05,.02],[.045,.04],[0,-.055]].forEach(([a,b],i)=>ball(1.86+a,.805,6.42+b,.036,'lemon',14,.9));
 tag='in';
 /* ---------- Kleinteile ---------- */
 box(3.20,3.24,TOP,TOP+.34,2.74,3.0,'oak');box(3.245,3.27,TOP,TOP+.27,2.76,2.96,'innerw');
 lathe(1.86,TOP,3.28,[[0,0],[.055,0],[.075,.06],[.07,.15],[.04,.21],[.045,.23]],'cer2',26);sprig(1.86,TOP+.2,3.28,9,.40,.26,.05,'leaf');
 cyl(3.42,TOP,2.40,.05,.17,'cer1',22);[[.01,.02],[-.015,-.01],[.02,-.02]].forEach(([a,b],i)=>tube([[3.42+a,TOP+.1,2.40+b],[3.42+a*3,TOP+.33-i*.02,2.40+b*3]],.006,'innerw',6));
 /* Kaffeestation */
 box(1.74,2.02,TOP,TOP+.03,.14,.52,'steel');box(1.74,2.02,TOP+.03,TOP+.36,.14,.34,'steel');box(1.74,2.02,TOP+.26,TOP+.36,.34,.48,'steel');cyl(1.88,TOP+.215,.41,.032,.045,'brass',18);tube([[1.88,TOP+.235,.44],[1.88,TOP+.23,.57]],.010,'oak',8);cyl(1.88,TOP+.03,.41,.035,.06,'cer1',18);
 cyl(2.22,TOP,.30,.05,.16,'cer2',20);cyl(2.22,TOP+.16,.30,.052,.015,'oak',20);cyl(2.36,TOP,.27,.045,.11,'cer3',20);cyl(2.36,TOP+.11,.27,.047,.015,'oak',20);
 [[1.60,.05,.09],[1.72,.045,.12],[2.30,.06,.07],[2.44,.04,.15],[2.86,.05,.10]].forEach(([x,r,h],i)=>lathe(x,1.53,.14,[[0,0],[r*.8,0],[r,h*.4],[r*.85,h],[r*.78,h],[r*.8,h*.4],[0,.01]],'cer'+(1+i%3),22));
 for(let i=0;i<5;i++)lathe(2.02,1.53+i*.012,.15,[[0,0],[.05,0],[.09,.014],[0,.012]],i%2?'cer1':'cer2',26);
 ['cer3','leaf','cer1','plinth'].forEach((m,i)=>box(2.58+i*.04,2.612+i*.04,1.53,1.75-i%2*.03,.06,.22,m));
 /* Pflanze an der Glasfront */
 lathe(3.28,0,7.72,[[0,0],[.15,0],[.20,.16],[.21,.36],[.19,.38],[.18,.34],[0,.33]],'cer2',30);
 for(let k=0;k<5;k++){const a=k*1.3,p=[];for(let i=0;i<=8;i++){const t=i/8;p.push([3.28+Math.cos(a+t)*.20*t*t,.33+(1.25-.1*k)*t,7.72+Math.sin(a+t)*.20*t*t-.02*t]);}tube(p,.007,'stem',6);
  for(let j=0;j<46;j++){const t=R(.4,1),q=p[Math.round(t*8)],w=R(0,6.28);leaf([q[0]+R(-.03,.03),q[1]+R(-.08,.06),q[2]+R(-.03,.03)],[Math.cos(w),R(-.3,.7),Math.sin(w)],R(.09,.15),.04,'olive');}}
 /* ---------- Leuchten ---------- */
 const lights=[];
 [1.95,2.55,3.15].forEach(x=>{const y=1.80,z=3.10;tube([[x,y+.13,z],[x,H,z]],.0025,'frame',5);cyl(x,H-.02,z,.045,.02,'brass',20);lathe(x,y,z,[[.085,-.11],[.085,.11]],'trav',32,2);lathe(x,y,z,[[.078,.10],[.078,-.11]],'trav',32,2);lathe(x,y,z,[[.078,-.11],[.085,-.11]],'trav',32);cyl(x,y+.11,z,.087,.014,'brass',32);
  lathe(x,y-.05,z,[[0,0],[.077,0.0005]],'lamp',24);lights.push([x,y-.058,z,.07,0,3.2]);});
 tag='dine';[5.38,6.13,6.88].forEach(z=>{const x=1.89,y=1.49,pf=[],pi=[];for(let i=0;i<=10;i++){const t=i/10*Math.PI/2;pf.push([.20*Math.cos(t)+.0001,.155*Math.sin(t)]);pi.unshift([.195*Math.cos(t)+.0001,.15*Math.sin(t)]);}
  tube([[x,y+.17,z],[x,H,z]],.0025,'frame',5);cyl(x,H-.02,z,.045,.02,'brass',20);lathe(x,y,z,pf,'linen',36,4);lathe(x,y,z,pi,'linenI',36,4);cyl(x,y+.153,z,.026,.035,'brass',18);ball(x,y+.05,z,.045,'lamp',16);lights.push([x,y-.005,z,.15,0,3.0]);});tag='in';
 lights.push([2.59,2.10,.50,1.08,.012,1.5],[2.22,1.488,.225,.72,.01,.7]);
 /* ---------- Garten (Platzhalter) ---------- */
 tag='out';quad('terr',[4.0,-.02,1.6],[0,0,6.9],[2.62,0,0],[0,0],[0,6.9],[2.62,0],.35);quad('lawn',[4.0,-.12,-14],[0,0,40],[24,0,0],[0,0],[0,40],[24,0],1.4);quad('lawn',[-10,-.12,8.45],[0,0,16],[14,0,0],[0,0],[0,16],[14,0],1.4);
 box(6.62,6.64,-.12,-.02,1.6,8.5,'terr');
 for(let z=-6;z<20;z+=.8)rbox(16+R(-.15,.15),.85,z,1.3,2.0,1.1,.35,'hedge');for(let x=-6;x<16;x+=.8)rbox(x,.85,13+R(-.15,.15),1.1,2.0,1.2,.35,'hedge');
 for(let i=0;i<2600;i++){const q=i%3<2;leaf(q?[15.42+R(-.06,.08),R(0,1.86),R(-6,13)]:[R(-4,16),R(0,1.86),12.38+R(-.06,.08)],q?[-R(.2,1),R(-.6,.8),R(-1,1)]:[R(-1,1),R(-.6,.8),-R(.2,1)],.22,.14,'hedge',nrm(q?[-1,R(-.25,.35),R(-.4,.4)]:[R(-.4,.4),R(-.25,.35),-1]));}
 [[12.5,-1.5,3.6],[13.8,9.4,3.0]].forEach(([x,z,h])=>{tube([[x,-.1,z],[x+.1,h*.5,z],[x,h,z+.1]],.09,'gap',8);for(let i=0;i<1500;i++){const a=R(0,6.28),e=Math.acos(R(-.6,1)),q=1.7*Math.cbrt(R(.3,1));leaf([x+Math.sin(e)*Math.cos(a)*q,h+.5+Math.cos(e)*q*.85,z+Math.sin(e)*Math.sin(a)*q],[Math.cos(a),R(-.6,.5),Math.sin(a)],.24,.17,'olive');}});
 [[7.2,3.2],[7.0,7.8]].forEach(([x,z])=>{for(let j=0;j<90;j++){const w=R(0,6.28);leaf([x+R(-.3,.3),-.1,z+R(-.5,.5)],[Math.cos(w)*.35,1,Math.sin(w)*.35],R(.4,.85),.03,'hedge');}});
 tag='in';
 return {buckets:[...BK.values()],parts,lights};
}
/* Sonnenstand Oldenburg (53,14° N, 8,21° O), Ortszeit; Haus vereinfacht genau nach Norden ausgerichtet */
const DAYS={sommer:{n:172,tz:2},herbst:{n:80,tz:1},winter:{n:355,tz:1}};
function sun(key,h){const d=DAYS[key],r=Math.PI/180,B=2*Math.PI*(d.n-81)/364,eq=9.87*Math.sin(2*B)-7.53*Math.cos(B)-1.5*Math.sin(B),st=h-d.tz+8.21/15+eq/60,ha=(st-12)*15*r,de=23.44*r*Math.sin(2*Math.PI*(284+d.n)/365),la=53.14*r;
 const sa=Math.sin(la)*Math.sin(de)+Math.cos(la)*Math.cos(de)*Math.cos(ha),north=Math.cos(la)*Math.sin(de)-Math.sin(la)*Math.cos(de)*Math.cos(ha),west=Math.cos(de)*Math.sin(ha);return [west,sa,north];}
const SUNS={sommer:[6,8,10,12,14,16,18,20,21.5],herbst:[8,10,12,14,16,18],winter:[9,11,13,15,16]};
root.KUECHE={build,sun,SUNS,DAYS,W,L,H,F,TOP};
})(typeof window!=='undefined'?window:globalThis);
