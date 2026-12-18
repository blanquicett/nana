{
const NS='http://www.w3.org/2000/svg',D=Math.PI/180;
const $=s=>document.querySelector(s);
const RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
const mk=(t,a,p)=>{const e=document.createElementNS(NS,t);for(const k in a)e.setAttribute(k,a[k]);if(p)p.appendChild(e);return e};
let seed=1;
const rnd=()=>{seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const R=(a,b)=>a+rnd()*(b-a);
const cl=v=>v<0?0:v>1?1:v;
const f1=n=>Math.round(n*100)/100;
const E={
  lin:t=>t,
  out:t=>1-Math.pow(1-t,3),
  io:t=>t<.5?4*t*t*t:1-Math.pow(2-2*t,3)/2,
  back:t=>{const c=1.70158;return 1+(c+1)*Math.pow(t-1,3)+c*Math.pow(t-1,2)},
  el:t=>t<=0?0:t>=1?1:Math.pow(2,-10*t)*Math.sin((t*10-.75)*2.0944)+1
};

/* ---------- mundo 3D: cúpula de flores que gira sobre su eje vertical ---------- */
const CX=300,CY=380,RH=228,RV=220,PZ=1400;
let TH=0,pTH=NaN,spinOK=false,vel=0,drag=null,lastAct=0,needSort=true;
function pj(phi,al,rr){
  const A=(al+TH)*D,sp=Math.sin(phi*D),cp=Math.cos(phi*D),sA=Math.sin(A),cA=Math.cos(A);
  const x=RH*rr*sp*sA,z=RH*rr*sp*cA,y=-RV*rr*cp,f=PZ/(PZ-z);
  return{X:CX+x*f,Y:CY+y*f,z,f,nx:sp*sA,ny:-cp,cA,sp};
}

const root=$('#root');
let L,tws,objs,flw,spat,fItems,lItems,stems,glints,W,t0=Infinity;
const tw=(o,k,a,b,s,d,e)=>tws.push({o,k,a,b,s,d,e:e||E.io});
const ob=o=>{o.dirty=1;objs.push(o);return o};

/* ---------- papel ---------- */
function paper(){
  const pan=[[-64,270,190,0],[64,270,190,0],[-44,325,210,1],[44,325,210,1],[-22,370,200,0],[22,370,200,0]].map(([a,l,w,k])=>{
    const g=mk('g',{},L.pb);
    mk('path',{d:`M0 0 L${f1(-w*.22)} ${f1(-l*.3)} Q${f1(-w*.6)} ${f1(-l*.82)} ${f1(-w*.46)} ${-l} Q${f1(-w*.2)} ${f1(-l*1.06)} 0 ${f1(-l*.97)} Q${f1(w*.2)} ${f1(-l*1.06)} ${f1(w*.46)} ${-l} Q${f1(w*.6)} ${f1(-l*.82)} ${f1(w*.22)} ${f1(-l*.3)} Z`,fill:k?'url(#gt)':'url(#gpB)',stroke:k?'#e2d6ca':'#d48da0','stroke-width':1},g);
    return{g,a};
  });
  const inside=mk('ellipse',{cx:300,cy:455,rx:228,ry:34,fill:'#a9677a'},L.pb);
  mk('path',{d:'M72 455 A228 34 0 0 0 528 455 L300 812Z',fill:'url(#gpF)'},L.pf);
  const fold=mk('path',{fill:'none',stroke:'#b8687e','stroke-width':1.4,opacity:.55},L.pf);
  mk('path',{d:'M72 455 A228 34 0 0 0 528 455',fill:'none',stroke:'#fff','stroke-width':4,opacity:.55},L.pf);
  for(let k=0;k<=30;k++){const a=Math.PI*k/30;mk('circle',{cx:f1(300+228*Math.cos(a)),cy:f1(455+34*Math.sin(a)),r:5.5,fill:'#fff3f6',opacity:.9},L.pf)}
  const cone=ob({p:0,draw(){const y=f1((1-this.p)*260),op=f1(cl(this.p*1.5));L.pf.setAttribute('transform',`translate(0 ${y})`);L.pf.setAttribute('opacity',op);inside.setAttribute('opacity',op)}});
  tw(cone,'p',0,1,2.9,1.2,E.out);
  pan.forEach((q,i)=>{const o=ob({p:0,draw(){const e=Math.max(0,this.p);q.g.setAttribute('transform',`translate(300 520) rotate(${f1(q.a*e)}) scale(${f1(.3+.7*e)})`);q.g.setAttribute('opacity',f1(cl(this.p*2)))}});tw(o,'p',0,1,3.3+i*.09,1.3,E.back)});
  spat.push(ob({draw(){let d='';for(const g of[45,135,225,315]){const A=(g+TH)*D;if(Math.cos(A)>.05)d+=`M${f1(300+228*Math.sin(A))} ${f1(455+34*Math.cos(A))} L300 812 `}fold.setAttribute('d',d||'M0 0')}}));
}

/* ---------- moño (gira con el ramo) ---------- */
function ribbon(){
  const band=mk('path',{d:'M197 650 A103 16 0 0 0 403 650',fill:'none',stroke:'url(#grb)','stroke-width':18},L.rb);
  const bl=band.getTotalLength()+1;band.setAttribute('stroke-dasharray',f1(bl));
  const g=mk('g',{},L.rb);
  mk('path',{d:'M-4 4 L-30 84 L-18 77 L-11 92 L8 6Z',fill:'url(#grb)'},g);
  mk('path',{d:'M4 4 L30 84 L18 77 L11 92 L-8 6Z',fill:'url(#grb)'},g);
  mk('path',{d:'M0 0 C-30 -42 -74 -26 -64 4 C-58 26 -24 18 0 0Z',fill:'url(#grb)'},g);
  mk('path',{d:'M0 0 C30 -42 74 -26 64 4 C58 26 24 18 0 0Z',fill:'url(#grb)'},g);
  mk('path',{d:'M0 0 C-24 -24 -50 -20 -52 0 M0 0 C24 -24 50 -20 52 0',fill:'none',stroke:'#5e0619','stroke-width':1.5,opacity:.5},g);
  mk('ellipse',{rx:12,ry:10,fill:'#b3163a',stroke:'#6d0a20','stroke-width':1.2},g);
  const o=ob({p:0,q:0,draw(){
    band.setAttribute('stroke-dashoffset',f1(bl*(1-this.q)));
    const A=TH*D,c=Math.cos(A),p=Math.max(0,this.p);
    g.setAttribute('visibility',c>.04?'visible':'hidden');
    g.setAttribute('transform',`translate(${f1(300+103*Math.sin(A))} 662) rotate(${f1((1-p)*-25)}) scale(${f1(Math.max(.05,c)*p)} ${f1(p)})`);
  }});
  spat.push(o);
  tw(o,'q',0,1,9,.8,E.io);tw(o,'p',0,1,9.5,1.4,E.el);
}

/* ---------- hojas grandes ---------- */
function leaf(phi,al,len,w,dk,st){
  const g=mk('g',{},L.fo);
  mk('path',{d:`M0 0 C${f1(w)} ${f1(-len*.25)} ${f1(w*.9)} ${f1(-len*.7)} 0 ${f1(-len)} C${f1(-w*.9)} ${f1(-len*.7)} ${f1(-w)} ${f1(-len*.25)} 0 0Z`,fill:dk?'url(#gf2)':'url(#gf)'},g);
  mk('path',{d:`M0 0 Q${f1(w*.12)} ${f1(-len*.5)} 0 ${f1(-len*.95)}`,fill:'none',stroke:'#a6d890','stroke-width':1.2,opacity:.55},g);
  for(let j=1;j<5;j++){const y=-len*j/5.5;mk('path',{d:`M0 ${f1(y)} Q${f1(w*.35)} ${f1(y-8)} ${f1(w*.62)} ${f1(y-16)} M0 ${f1(y)} Q${f1(-w*.35)} ${f1(y-8)} ${f1(-w*.62)} ${f1(y-16)}`,fill:'none',stroke:'#a6d890','stroke-width':.7,opacity:.35},g)}
  const sg=rnd()<.5?1:-1;
  const o=ob({p:0,el:g,z:0,draw(){
    const q=pj(phi,al,.8),kk=Math.max(.18,Math.hypot(q.nx,q.ny)),an=Math.atan2(q.nx,-q.ny)/D,p=Math.max(0,this.p);this.z=q.z;
    g.setAttribute('transform',`translate(${f1(q.X)} ${f1(q.Y)}) rotate(${f1(an+(1-p)*sg*35)}) scale(${f1(p*q.f)} ${f1(p*q.f*kk)})`);
  }});
  spat.push(o);lItems.push(o);tw(o,'p',0,1,st,1.1,E.back);
}

/* ---------- helechos y eucalipto ---------- */
function sprig(phi,al,len,eu,st){
  const g=mk('g',{},L.fo),bend=R(-1,1)*35,P=u=>[bend*u*u,-u*len];
  let d='M0 0';for(let i=1;i<=14;i++){const[x,y]=P(i/14);d+=` L${f1(x)} ${f1(y)}`}
  const rc=mk('path',{d,fill:'none',stroke:eu?'#6f8f7f':'#2e6a2a','stroke-width':2,'stroke-linecap':'round'},g);
  const rl=rc.getTotalLength()+1;rc.setAttribute('stroke-dasharray',f1(rl));
  const it=[],N=eu?9:15;
  for(let i=1;i<=N;i++){
    const u=i/(N+1),[x,y]=P(u),tg=Math.atan2(2*bend*u,len)/D;
    for(const sd of[-1,1]){
      if(eu&&(i%2===0)!==(sd>0))continue;
      const e=mk('g',{},g);
      if(eu){const rr=f1(R(8,11)*(1-u*.35));mk('circle',{cy:-rr,r:rr,fill:'url(#ge)',stroke:'#4b7569','stroke-width':.6},e)}
      else{const ll=22*(1-u*.7)+4;mk('path',{d:`M0 0 C3.2 -4 3.2 ${f1(-ll*.8)} 0 ${f1(-ll)} C-3.2 ${f1(-ll*.8)} -3.2 -4 0 0Z`,fill:'url(#gf)'},e)}
      it.push({e,b:`translate(${f1(x)} ${f1(y)}) rotate(${f1(tg+sd*(eu?70:60))})`,u});
    }
  }
  const o=ob({p:0,pp:-1,el:g,z:0,draw(){
    const q=pj(phi,al,.78),kk=Math.max(.25,Math.hypot(q.nx,q.ny)),an=Math.atan2(q.nx,-q.ny)/D;this.z=q.z;
    g.setAttribute('transform',`translate(${f1(q.X)} ${f1(q.Y)}) rotate(${f1(an)}) scale(${f1(q.f)} ${f1(q.f*kk)})`);
    if(this.p===this.pp)return;this.pp=this.p;const p=this.p;
    rc.setAttribute('stroke-dashoffset',f1(rl*(1-cl(p))));
    for(const q2 of it)q2.e.setAttribute('transform',`${q2.b} scale(${f1(Math.max(0,E.back(cl((p*1.3-q2.u)/.3))))})`);
  }});
  spat.push(o);lItems.push(o);tw(o,'p',0,1,st,eu?1.6:1.9,E.out);
}

/* ---------- rosa ---------- */
const pet=r=>{const a=f1(r*.8),b=f1(r*.15),c=f1(r*.75),d=f1(r*1.05);return`M0 0 C${-a} ${-b} ${-c} ${-d} 0 ${-r} C${c} ${-d} ${a} ${-b} 0 0Z`};
function rose(h,o,w){
  const gr=w?'url(#gw)':'url(#gr)',sc=w?'#bba993':'#56040f';
  for(let i=0;i<5;i++)mk('path',{d:'M0 0 C7 -12 6 -32 0 -48 C-6 -32 -7 -12 0 0Z',fill:'#3b7a31',transform:`rotate(${i*72+36})`},h);
  const lay=[[5,44,0],[5,34,36],[4,24,12],[3,15,58]].map(([n,r,off])=>{const g=mk('g',{},h);for(let i=0;i<n;i++)mk('path',{d:pet(r),fill:gr,stroke:sc,'stroke-width':.9,transform:`rotate(${f1(off+i*360/n+R(-8,8))})`},g);return g});
  mk('circle',{r:8,fill:gr},h);
  mk('path',{d:'M-1 -5 C5 -6 7 2 1 5 C-5 7 -8 -1 -3 -5 C1 -8 8 -4 7 3',fill:'none',stroke:sc,'stroke-width':1.3,'stroke-linecap':'round'},h);
  o.draw=function(){const b=this.b;lay.forEach((g,i)=>{const k=E.out(cl((b-(3-i)*.18)/.46)),z=i===3?.55+.45*k:k;g.setAttribute('transform',`rotate(${f1((1-k)*-60)}) scale(${f1(z)})`);g.setAttribute('opacity',i===3?1:f1(cl(k*2.5)))})};
}

/* ---------- girasol ---------- */
function sun(h,o){
  const c=22,N=18,Lp=50;
  for(let i=0;i<16;i++)mk('path',{d:`M-5 ${-c*.7} L0 ${-c*1.75} L5 ${-c*.7}Z`,fill:'#3f7f33',transform:`rotate(${i*22.5})`},h);
  const sp=(l,w)=>`M0 0 C${w} ${f1(-l*.25)} ${f1(w*.8)} ${f1(-l*.8)} 0 ${f1(-l)} C${f1(-w*.8)} ${f1(-l*.8)} ${-w} ${f1(-l*.25)} 0 0Z`;
  const bk=[],fr=[];
  for(let i=0;i<N;i++)bk.push({e:mk('path',{d:sp(Lp*.92,10),fill:'url(#gs2)'},h),a:i*360/N+10,i});
  for(let i=0;i<N;i++)fr.push({e:mk('path',{d:sp(Lp,9),fill:'url(#gs)',stroke:'#cf8500','stroke-width':.5},h),a:i*360/N+R(-3,3),i});
  const cen=mk('g',{},h);
  mk('circle',{r:c,fill:'url(#gc)'},cen);
  for(let i=1;i<60;i++){const rr=c*.93*Math.sqrt(i/60),an=i*137.508*D;mk('circle',{cx:f1(Math.cos(an)*rr),cy:f1(Math.sin(an)*rr),r:f1(1+rr/c*1.2),fill:i%3?'#3b1f08':'#7a4a16'},cen)}
  mk('circle',{r:c,fill:'none',stroke:'#2a1404','stroke-width':1.6},cen);
  o.draw=function(){
    const b=this.b,g=(arr,d0,sh)=>{for(const q of arr){const k=Math.max(0,E.back(cl((b-d0-q.i/N*.4)/.5)));q.e.setAttribute('transform',`rotate(${f1(q.a)}) translate(0 ${f1(-c*sh)}) scale(${f1(.3+.7*k)} ${f1(k)})`)}};
    g(bk,0,.8);g(fr,.1,.75);
    const k=E.out(cl(b*1.4));cen.setAttribute('transform',`rotate(${f1((1-k)*-140)}) scale(${f1(.5+.5*k)})`);
  };
}

/* ---------- lirio ---------- */
function lily(h,o){
  const Lp=74;
  mk('path',{d:'M-6 4 C-8 15 8 15 6 4 Z',fill:'#3b7a31'},h);
  const P=[0,120,-120,60,180,-60].map((a,i)=>{
    const w=i<3?19:15,l=i<3?Lp:Lp*.94,g=mk('g',{},h);
    mk('path',{d:`M0 0 C${w} ${f1(-l*.22)} ${f1(w*1.05)} ${f1(-l*.62)} 0 ${f1(-l)} C${f1(-w*1.05)} ${f1(-l*.62)} ${-w} ${f1(-l*.22)} 0 0Z`,fill:'url(#gl)',stroke:'#eaa3bd','stroke-width':.7},g);
    mk('path',{d:`M0 -4 Q1.5 ${f1(-l*.35)} 0 ${f1(-l*.75)}`,fill:'none',stroke:'#c2185b','stroke-width':2,opacity:.55,'stroke-linecap':'round'},g);
    for(let j=0;j<5;j++)mk('circle',{cx:f1(R(-w*.45,w*.45)),cy:f1(R(-l*.12,-l*.48)),r:f1(R(.8,1.6)),fill:'#9c0f43'},g);
    return{g,a,d:i<3?0:.12};
  });
  const stm=mk('g',{},h);
  for(let i=0;i<6;i++){const g=mk('g',{transform:`rotate(${f1(i*60+30+R(-8,8))})`},stm);mk('path',{d:'M0 0 Q4 -20 0 -38',fill:'none',stroke:'#d8e9b0','stroke-width':1.3},g);mk('ellipse',{cx:0,cy:-39,rx:5.5,ry:2.2,fill:'#a0441a'},g)}
  mk('path',{d:'M0 0 Q-3 -24 0 -44',fill:'none',stroke:'#b9d58e','stroke-width':2.2},stm);
  mk('circle',{cy:-45,r:3.4,fill:'#8dbb5c'},stm);
  const bud=mk('g',{},h);
  mk('path',{d:'M0 6 C17 -14 13 -64 0 -88 C-13 -64 -17 -14 0 6Z',fill:'url(#gb)',stroke:'#6f9e52','stroke-width':.8},bud);
  mk('path',{d:'M0 2 Q5 -40 0 -86 M-7 -6 Q-8 -40 -2 -80',fill:'none',stroke:'#6f9e52','stroke-width':.8,opacity:.7},bud);
  o.draw=function(){
    const b=this.b;
    for(const q of P){const e=E.io(cl((b-q.d)/.78));q.g.setAttribute('transform',`rotate(${f1(q.a*(.04+.96*e))}) scale(${f1(.45+.55*e)} ${f1(.8+.2*e)})`)}
    bud.setAttribute('opacity',f1(1-cl(b*3.2)));
    stm.setAttribute('transform',`scale(${f1(Math.max(0,E.back(cl((b-.55)/.45))))})`);
  };
}

/* ---------- flor colocada en la cúpula ---------- */
function flower(kind,phi,al,rr,s){
  const h=mk('g',{},L.fl);
  const o={kind,phi,al,rr,s,r:kind==='lily'?0:R(0,360),ph:R(0,6.3),a:0,b:0,el:h,z:0,X:CX,Y:CY};
  (kind==='sun'?sun:kind==='lily'?lily:rose)(h,o,kind==='wr');
  ob(o);flw.push(o);fItems.push(o);return o;
}
function place(o,t,sw){
  const p=pj(o.phi,o.al,o.rr);o.X=p.X;o.Y=p.Y;o.z=p.z;
  const c=1-p.sp*(1-Math.max(.34,Math.abs(p.cA))),lean=o.kind==='lily'?p.nx*40:0,k=p.f*o.s*Math.max(0,o.a);
  o.el.setAttribute('transform',`translate(${f1(p.X)} ${f1(p.Y)}) rotate(${f1(lean+Math.sin(t*1.1+o.ph)*2.4*sw)}) scale(${f1(c*k)} ${f1(k)}) rotate(${f1(o.r)})`);
}
function stem(o,st){
  const xb=CX+R(-18,18),e=mk('path',{fill:'none',stroke:'#3d7a2e','stroke-width':4,'stroke-linecap':'round'},L.st);
  const s={p:0,o,e,xb,len:0,draw(){if(this.p>=1){e.removeAttribute('stroke-dasharray');e.removeAttribute('stroke-dashoffset');return}e.setAttribute('stroke-dashoffset',f1(this.len*(1-this.p)))}};
  stems.push(s);ob(s);tw(s,'p',0,1,st,1,E.io);
}
const stemD=s=>`M${f1(s.xb)} 800 Q${f1(s.xb+(s.o.X-s.xb)*.1)} ${f1((800+s.o.Y)/2-20)} ${f1(s.o.X)} ${f1(s.o.Y)}`;

/* ---------- nube (gypsophila) ---------- */
function gyp(phi,al,st){
  const g=mk('g',{},L.fl),lg=mk('g',{},g),ds=[],n=11;
  for(let i=0;i<n;i++){const x=R(-20,20),y=R(-17,10);mk('path',{d:`M0 20 Q${f1(x*.3)} 6 ${f1(x)} ${f1(y)}`,fill:'none',stroke:'#7fa36b','stroke-width':.8},lg);ds.push({x,y,i})}
  for(const q of ds)q.e=mk('circle',{r:f1(R(2.3,3.8)),fill:'#fffdf6',stroke:'#e6dfcf','stroke-width':.5},g);
  const o=ob({p:0,pp:-1,el:g,z:0,draw(){
    const q=pj(phi,al,1.06);this.z=q.z+4;g.setAttribute('transform',`translate(${f1(q.X)} ${f1(q.Y)}) scale(${f1(q.f)})`);
    if(this.p===this.pp)return;this.pp=this.p;const p=this.p;
    lg.setAttribute('opacity',f1(cl(p*2)));
    for(const d of ds)d.e.setAttribute('transform',`translate(${f1(d.x)} ${f1(d.y)}) scale(${f1(Math.max(0,E.back(cl((p-d.i/n*.5)/.5))))})`);
  }});
  spat.push(o);fItems.push(o);tw(o,'p',0,1,st,.9,E.lin);
}

/* ---------- armar el ramo ---------- */
function build(){
  seed=20;tws=[];objs=[];flw=[];spat=[];fItems=[];lItems=[];stems=[];glints=[];W={sw:0,sp:0,gl:0};
  TH=0;pTH=NaN;needSort=true;
  root.replaceChildren();
  L={};for(const n of['pb','fo','st','fl','pf','rb','gl'])L[n]=mk('g',{},root);
  paper();
  for(let i=0;i<36;i++)leaf(R(56,118),i*137.508+R(-10,10),R(95,130),R(26,34),i%2,1+i*.035);
  for(let i=0;i<16;i++)sprig(R(25,105),i*137.508+40+R(-10,10),R(150,195),i%2,1.3+i*.07);
  const kinds=[];for(const[k,n]of[['rr',22],['wr',20],['lily',14],['sun',14]])for(let i=0;i<n;i++)kinds.push(k);
  for(let i=kinds.length-1;i>0;i--){const j=Math.floor(rnd()*(i+1));[kinds[i],kinds[j]]=[kinds[j],kinds[i]]}
  const N=kinds.length,cm=1-Math.cos(112*D);let ri=0,si=0,li=0;
  kinds.forEach((k,i)=>{
    const phi=Math.acos(1-cm*(i+.5)/N)/D,al=i*137.508+R(-6,6),st=.3+i*.026;
    const o=flower(k,phi,al,R(.93,1.03),k==='sun'?R(.84,.94):k==='lily'?R(.8,.9):R(.9,1.04));
    stem(o,st);
    tw(o,'a',0,1,st+.75,.6,E.back);
    if(k==='lily')tw(o,'b',0,1,6.2+li++*.17,3,E.lin);
    else if(k==='sun')tw(o,'b',0,1,5+si++*.13,2.2,E.lin);
    else tw(o,'b',0,1,4+ri++*.06,1.8,E.lin);
  });
  for(let i=0;i<30;i++)gyp(Math.acos(1-(1-Math.cos(108*D))*(i+.5)/30)/D,i*137.508+68,8+i*.05);
  ribbon();
  for(let i=0;i<12;i++){const e=mk('path',{d:'M0 -11 L1.8 -1.8 L11 0 L1.8 1.8 L0 11 L-1.8 1.8 L-11 0 L-1.8 -1.8Z',fill:'#fffbe6'},L.gl);glints.push({e,f:flw[(i*5+3)%flw.length],ox:R(-18,18),oy:R(-18,18),ph:R(0,6.3)})}
  for(const o of flw)place(o,0,0);
  for(const s of stems){s.e.setAttribute('d',stemD(s));s.len=s.e.getTotalLength()+1;s.e.setAttribute('stroke-dasharray',f1(s.len))}
  tw(W,'sw',0,1,11.5,3,E.io);
  tw(W,'gl',0,1,10,1.5,E.lin);
  tw(W,'sp',0,360,12.8,6,E.io);
}

function sortLayer(g,items){
  items.sort((a,b)=>a.z-b.z);let cur=g.firstChild;
  for(const it of items){if(it.el===cur)cur=cur.nextSibling;else g.insertBefore(it.el,cur)}
}

/* ---------- mariposas ---------- */
const wrap=$('#wrap'),BF=[['#ffd36e','#f07a14'],['#a8e6ff','#2f7fd6'],['#ffc2e0','#d6336c']].map(([c1,c2],i)=>{
  const d=document.createElement('div');d.className='bf';d.style.setProperty('--c1',c1);d.style.setProperty('--c2',c2);d.innerHTML='<i class="wl"></i><i class="wr"></i><b></b>';wrap.appendChild(d);
  return{d,i,w1:.42+i*.09,w2:.9+i*.17,p1:i*2.1,p2:i*1.3,px:0,py:0,ang:0};
});
let WW=wrap.clientWidth,WH=wrap.clientHeight;
addEventListener('resize',()=>{WW=wrap.clientWidth;WH=wrap.clientHeight});
function flyAll(t){
  for(const b of BF){
    const e=E.io(cl((t-9.8-b.i*.8)/2.6));
    if(e<=0||RM){b.d.style.opacity=0;continue}
    const u=t*b.w1+b.p1,s=Math.min(WW,WH*.75),tx=WW/2+Math.sin(u)*s*.48,ty=WH*.42+Math.sin(t*b.w2+b.p2)*WH*.22,zz=Math.cos(u);
    const sx=b.i%2?WW+60:-60,sy=WH*.15,x=sx+(tx-sx)*e,y=sy+(ty-sy)*e;
    const a=Math.atan2(y-b.py,x-b.px)/D+90;if(Math.hypot(x-b.px,y-b.py)>.3)b.ang+=((a-b.ang+540)%360-180)*.12;
    b.px=x;b.py=y;
    b.d.style.opacity=1;b.d.style.zIndex=zz>0?2:0;
    b.d.style.transform=`translate(${f1(x)}px,${f1(y)}px) rotate(${f1(b.ang)}deg) scale(${f1(.7+.35*(zz+1)/2)})`;
  }
}

/* ---------- bucle principal ---------- */
let lastNow=0;
function frame(now){
  const t=t0===Infinity?0:(now-t0)/1000,dt=Math.min(.05,(now-(lastNow||now))/1000);lastNow=now;
  for(const w of tws){if(w.done||t<w.s)continue;const p=cl((t-w.s)/w.d);w.o[w.k]=w.a+(w.b-w.a)*w.e(p);w.o.dirty=1;if(p>=1)w.done=1}
  if(t0!==Infinity){
    if(!spinOK)TH=W.sp;
    else if(!drag){TH+=vel;vel*=.94;if(Math.abs(vel)<.01)vel=0;if(!RM&&!vel&&now-lastAct>2500)TH+=dt*9}
  }
  const moved=TH!==pTH;
  if(moved){pTH=TH;for(const o of spat)o.dirty=1}
  for(const o of objs)if(o.dirty){o.draw(t);o.dirty=0}
  const sw=RM?0:W.sw;
  for(const o of flw)place(o,t,sw);
  if(moved||needSort){
    for(const s of stems)s.e.setAttribute('d',stemD(s));
    sortLayer(L.fl,fItems);sortLayer(L.fo,lItems);needSort=false;
  }
  for(const g of glints){const k=W.gl*(g.f.z>30?1:0)*Math.pow(Math.max(0,Math.sin(t*1.6+g.ph)),14);g.e.setAttribute('transform',`translate(${f1(g.f.X+g.ox)} ${f1(g.f.Y+g.oy)}) rotate(${f1(t*60%360)}) scale(${f1(k)})`)}
  root.setAttribute('transform',`rotate(${f1(Math.sin(t*.6)*1.3*sw)} 300 800)`);
  flyAll(t);
  requestAnimationFrame(frame);
}

/* ---------- giro 360 con el dedo o el ratón ---------- */
const hint=$('#hint');
function enableSpin(){if(spinOK)return;spinOK=true;lastAct=performance.now();wrap.classList.add('spin')}
wrap.addEventListener('pointerdown',e=>{
  if(t0===Infinity||(performance.now()-t0)/1000<11.6)return;
  enableSpin();drag={x:e.clientX,t:performance.now()};vel=0;
  try{wrap.setPointerCapture(e.pointerId)}catch(_){}
});
wrap.addEventListener('pointermove',e=>{
  if(!drag)return;const now=performance.now(),dx=e.clientX-drag.x,d=dx*360/Math.max(320,Math.min(WW,900));
  TH+=d;vel=vel*.5+d*.5;drag.x=e.clientX;drag.t=now;lastAct=now;
  if(Math.abs(dx)>2)hint.classList.remove('show');
});
const up=()=>{if(drag&&performance.now()-drag.t>80)vel=0;drag=null;lastAct=performance.now()};
wrap.addEventListener('pointerup',up);wrap.addEventListener('pointercancel',up);
addEventListener('keydown',e=>{
  if(!spinOK||!/^Arrow(Left|Right)$/.test(e.key))return;
  vel+=e.key==='ArrowLeft'?-2.5:2.5;lastAct=performance.now();hint.classList.remove('show');
});

/* ---------- cielo, luciérnagas, pétalos, corazones ---------- */
const sky=$('#sky'),small=innerWidth<700;
for(let i=0;i<(small?80:150);i++){const s=Math.random()*2+1,d=document.createElement('i');d.className='star';d.style.cssText=`left:${Math.random()*100}%;top:${Math.random()*100}%;width:${s}px;height:${s}px;--d:${2+Math.random()*4}s;--dl:${-Math.random()*5}s`;sky.appendChild(d)}
if(!RM)setInterval(()=>{if(document.hidden||Math.random()<.35)return;const d=document.createElement('i');d.className='shoot';d.style.left=40+Math.random()*60+'%';d.style.top=Math.random()*35+'%';d.addEventListener('animationend',()=>d.remove());sky.appendChild(d)},3800);
const ff=$('#ff');
for(let i=0;i<(small?12:20);i++){const d=document.createElement('i');d.className='fly';d.style.cssText=`left:${5+Math.random()*90}%;top:${5+Math.random()*85}%;--x:${(Math.random()-.5)*120}px;--y:${(Math.random()-.5)*120}px;--d:${4+Math.random()*5}s;--b:${-Math.random()*3}s`;ff.appendChild(d)}

const PC=['#c8102e','#e0334f','#fff8f2','#ffd23f','#f6b4c6','#fff8f2'];
function petal(){
  if(document.hidden||document.querySelectorAll('.pt').length>40)return;
  const d=document.createElement('i'),s=8+Math.random()*10;d.className='pt';
  d.style.cssText=`--x:${Math.random()*100}vw;--s:${f1(s)}px;--c:${PC[Math.random()*PC.length|0]};--du:${f1(6+Math.random()*6)}s;--dx:${f1((Math.random()-.5)*240)}px;--r:${f1(360+Math.random()*720)}deg`;
  d.addEventListener('animationend',()=>d.remove());document.body.appendChild(d);
}
const HC=['#ff6b8b','#ff9ab3','#ffd1dc','#e8213f','#ffd23f'];
function heart(){
  if(RM||document.hidden||document.querySelectorAll('.ht').length>16)return;
  const d=document.createElement('i');d.className='ht';d.textContent='♥︎';
  d.style.cssText=`--x:${f1(Math.random()*96)}vw;--s:${f1(14+Math.random()*18)}px;--c:${HC[Math.random()*HC.length|0]};--du:${f1(7+Math.random()*5)}s;--dx:${f1((Math.random()-.5)*160)}px;--r:${f1((Math.random()-.5)*60)}deg`;
  d.addEventListener('animationend',()=>d.remove());document.body.appendChild(d);
}
function burst(el){
  const b=el.getBoundingClientRect(),cx=b.left+b.width/2,cy=b.top+b.height/2,C=['#ffd23f','#ff8fab','#ffffff','#e8213f'];
  for(let i=0;i<44;i++){
    const d=document.createElement('i'),an=Math.random()*6.283,r=80+Math.random()*220;d.className='sp';
    d.style.cssText=`left:${cx}px;top:${cy}px;background:${C[i%4]};color:${C[i%4]}`;document.body.appendChild(d);
    requestAnimationFrame(()=>requestAnimationFrame(()=>{d.style.transform=`translate(${f1(Math.cos(an)*r)}px,${f1(Math.sin(an)*r)}px) scale(.2)`;d.style.opacity=0}));
    setTimeout(()=>d.remove(),1500);
  }
}

/* ---------- textos letra por letra ---------- */
const split=(el,step,delay)=>{const tx=el.textContent;el.setAttribute('aria-label',tx);el.innerHTML=[...tx].map((c,i)=>`<span class="l" aria-hidden="true" style="transition-delay:${f1(i*step)}s;animation-delay:${f1(delay+i*step)}s">${c===' '?'&nbsp;':c}</span>`).join('')};
split($('#ttl'),.09,0);split($('#itl'),.06,.1);
const sub=$('#sub'),subT=sub.textContent;sub.textContent='';

/* ---------- secuencia ---------- */
let timers=[],loops=[];
const later=(f,s)=>timers.push(setTimeout(f,s*1000));
const heartsIntro=setInterval(heart,650);
function typeSub(){let i=0;sub.classList.add('typing');const id=setInterval(()=>{sub.textContent=subT.slice(0,++i);if(i>=subT.length){clearInterval(id);later(()=>sub.classList.remove('typing'),1.5)}},40);loops.push(id)}
function play(){
  build();document.body.classList.add('go');wrap.classList.remove('fade','spin');
  spinOK=false;vel=0;drag=null;t0=performance.now();
  later(()=>$('#head').classList.add('show'),11.2);
  later(typeSub,12.3);
  later(()=>{ff.classList.add('on');if(!RM){petal();loops.push(setInterval(petal,small?520:340),setInterval(heart,1300))}},11.5);
  later(()=>{enableSpin();hint.classList.add('show');$('#again').classList.add('show')},18.8);
  later(()=>hint.classList.remove('show'),30);
}
$('#env').addEventListener('click',e=>{
  const env=e.currentTarget;if(env.classList.contains('open'))return;
  env.classList.add('open');burst(env);
  setTimeout(()=>{clearInterval(heartsIntro);$('#flash').classList.add('on');$('#intro').classList.add('gone');play()},1600);
  setTimeout(()=>{$('#intro').style.display='none'},3000);
});
$('#again').addEventListener('click',()=>{
  timers.forEach(clearTimeout);loops.forEach(clearInterval);timers=[];loops=[];
  $('#head').classList.remove('show');sub.textContent='';sub.classList.remove('typing');ff.classList.remove('on');
  hint.classList.remove('show');$('#again').classList.remove('show');wrap.classList.add('fade');
  setTimeout(()=>{t0=Infinity;play()},700);
});

build();
requestAnimationFrame(frame);
}
