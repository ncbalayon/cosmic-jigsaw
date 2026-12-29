/* The 3D target map: rings, slices, pins, people, checkers, strings, labels and camera */
if(!window.THREE){document.getElementById('loading').innerHTML='3D view could not load. <a href="#cases" style="color:#2fd6c3">Browse all cases</a> instead.';}
else{
const E=THREE,ren=new E.WebGLRenderer({antialias:true,alpha:true});
ren.setPixelRatio(Math.min(devicePixelRatio,2));stage.prepend(ren.domElement);document.getElementById('loading').remove();
const scene=new E.Scene(),cam=new E.PerspectiveCamera(45,1,.1,300);
let rnd=(s=>()=>(s=(s*16807)%2147483647)/2147483647)(11);
const cv=document.createElement('canvas');cv.width=cv.height=64;const g=cv.getContext('2d'),gr=g.createRadialGradient(32,32,0,32,32,32);
gr.addColorStop(0,'rgba(255,255,255,1)');gr.addColorStop(.3,'rgba(255,255,255,.5)');gr.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=gr;g.fillRect(0,0,64,64);
const tex=new E.CanvasTexture(cv);
const glow=(col,s,op=1)=>{const m=new E.Sprite(new E.SpriteMaterial({map:tex,color:col,transparent:true,opacity:op,depthWrite:false,blending:E.AdditiveBlending}));m.scale.set(s,s,1);return m};

/* starfield */
{const P=[],C=[],c=new E.Color();for(let i=0;i<4000;i++){const r=60+rnd()*60,a=rnd()*Math.PI*2,z=rnd()*2-1,q=Math.sqrt(1-z*z);
 P.push(r*q*Math.cos(a),r*z,r*q*Math.sin(a));c.setHSL(rnd()<.3?.08:.62,.4,.6+rnd()*.4);C.push(c.r,c.g,c.b)}
 const geo=new E.BufferGeometry();geo.setAttribute('position',new E.Float32BufferAttribute(P,3));geo.setAttribute('color',new E.Float32BufferAttribute(C,3));
 scene.add(new E.Points(geo,new E.PointsMaterial({size:.35,map:tex,vertexColors:true,transparent:true,depthWrite:false,blending:E.AdditiveBlending})))}


/* ---- the floor: evidence rings as bands, themes as slices ---- */
const ringLbls=[],sliceLbls=[];
const world=new E.Group();scene.add(world);
const RB=[1.3,4.7,7.3,10,12.8];
V.forEach((v,k)=>{const band=new E.Mesh(new E.RingGeometry(RB[k],RB[k+1],120).rotateX(Math.PI/2),new E.MeshBasicMaterial({color:v.c,transparent:true,opacity:.05+k*.012,side:E.DoubleSide,depthWrite:false}));band.position.y=-.02;world.add(band);
 const pts=[];for(let a=0;a<=160;a++){const t=a/160*Math.PI*2;pts.push(new E.Vector3(Math.cos(t)*RB[k+1],0,Math.sin(t)*RB[k+1]))}
 const ln=new E.Line(new E.BufferGeometry().setFromPoints(pts),new E.LineDashedMaterial({color:v.c,dashSize:.3,gapSize:.22,transparent:true,opacity:.45}));ln.computeLineDistances();world.add(ln);
 const el=document.createElement('div');el.className='rl';el.textContent=v.n;el.style.color=v.c;stage.appendChild(el);ringLbls.push({p:new E.Vector3(0,0,(RB[k]+RB[k+1])/2),el})});
CATS.forEach((c,i)=>{const n=CATS.length,a0=i/n*Math.PI*2,a1=(i+1)/n*Math.PI*2,col=new E.Color(c.c);
 world.add(new E.Line(new E.BufferGeometry().setFromPoints([new E.Vector3(Math.cos(a0)*RB[0],0,Math.sin(a0)*RB[0]),new E.Vector3(Math.cos(a0)*13.4,0,Math.sin(a0)*13.4)]),new E.LineBasicMaterial({color:0x2c4a55,transparent:true,opacity:.7})));
 const rim=new E.Mesh(new E.RingGeometry(12.95,13.35,40,1,a0+.03,a1-a0-.06).rotateX(Math.PI/2),new E.MeshBasicMaterial({color:col,transparent:true,opacity:.75,side:E.DoubleSide,depthWrite:false}));world.add(rim);
 const wedge=new E.Mesh(new E.RingGeometry(RB[0],12.95,40,1,a0,a1-a0).rotateX(Math.PI/2),new E.MeshBasicMaterial({color:col,transparent:true,opacity:.025,side:E.DoubleSide,depthWrite:false}));wedge.position.y=-.03;world.add(wedge);
 const am=(a0+a1)/2,el=document.createElement('div');el.className='sl3';el.textContent=c.n;el.style.color=c.c;stage.appendChild(el);
 sliceLbls.push({p:new E.Vector3(Math.cos(am)*14.3,0,Math.sin(am)*14.3),el,c:i})});

/* ---- theories: glowing map pins; angle = theme, distance = evidence ---- */
const groups={};T.forEach((t,i)=>{(groups[t.c+'_'+t.v]??=[]).push(i)});
const objs=new Array(T.length);
Object.values(groups).forEach(ids=>ids.forEach((i,j)=>{const t=T[i],n=CATS.length,a0=t.c/n*Math.PI*2,span=Math.PI*2/n;
 const ang=a0+span*(.12+.76*(ids.length===1?.5:j/(ids.length-1)));
 const r=V[t.v].r+(ids.length>2?(j%2?.45:-.45):0);
 const col=new E.Color(CATS[t.c].c);
 const pivot=new E.Group();pivot.rotation.y=-ang;world.add(pivot);
 const body=new E.Group();body.position.set(r,.75,0);pivot.add(body);
 const m=new E.Mesh(new E.SphereGeometry(.24,20,16),new E.MeshBasicMaterial({color:col,transparent:true}));m.userData.i=i;body.add(m);
 const hit=new E.Mesh(new E.SphereGeometry(.55,8,6),new E.MeshBasicMaterial({visible:false}));hit.userData.i=i;body.add(hit);
 body.add(glow(col,1.3,.6));
 const stem=new E.Line(new E.BufferGeometry().setFromPoints([new E.Vector3(r,0,0),new E.Vector3(r,.75,0)]),new E.LineBasicMaterial({color:col,transparent:true,opacity:.55}));pivot.add(stem);
 const foot=new E.Mesh(new E.RingGeometry(.12,.2,20).rotateX(Math.PI/2),new E.MeshBasicMaterial({color:new E.Color(V[t.v].c),transparent:true,opacity:.9,side:E.DoubleSide}));foot.position.set(r,.01,0);pivot.add(foot);
 const el=document.createElement('div');el.className='lbl';el.textContent=t.n;el.style.color=CATS[t.c].c;
 el.onclick=ev=>{ev.stopPropagation();if(Date.now()-pinchT<500)return;go(i);toCard();full('t',i)};
 el.onmouseenter=()=>setHover(i,-1);el.onmouseleave=()=>setHover(-1,-1);stage.appendChild(el);
 objs[i]={pivot,body,m,hit,stem,el}}));
world.updateMatrixWorld(true);
const P=objs.map(o=>o.body.getWorldPosition(new E.Vector3()));

/* people (above) and checkers (below), placed near the theories they touch */
const NM=NODES.map((nd,j)=>{const s=new E.Vector3();nd.to.forEach(n=>{if(TI[n]!=null)s.add(P[TI[n]])});return{nd,j,fig:nd.k==='fig',a:Math.atan2(s.z,s.x)}});
['fig','chk','rel'].forEach(k=>{const L=NM.filter(x=>x.nd.k===k).sort((p,q)=>p.a-q.a),gap=Math.PI*2/Math.max(L.length,1)*.7;
 for(let it=0;it<60;it++)for(let i=0;i<L.length;i++){const p=L[i],q=L[(i+1)%L.length];let d=q.a-p.a;if(i===L.length-1)d+=Math.PI*2;if(d<gap){const f=(gap-d)*.25;p.a-=f;q.a+=f}}});
NM.forEach(x=>{const rl=x.nd.k==='rel';x.rel=rl;x.lk=rl?'R':x.fig?'F':'C';const col=rl?0xf6e7b8:x.fig?0xffd76a:0x7fd8ff,r=rl?15.8:x.fig?8:7,y=rl?2.2:x.fig?6.4:-6.2;
 const g=new E.Group();g.position.set(Math.cos(x.a)*r,y,Math.sin(x.a)*r);world.add(g);
 const m=new E.Mesh(rl?new E.TorusGeometry(.26,.09,10,28):x.fig?new E.OctahedronGeometry(.3):new E.BoxGeometry(.38,.38,.38),new E.MeshBasicMaterial({color:col,transparent:true}));m.userData.node=x.j;g.add(m);
 const wf=new E.Mesh(rl?new E.TorusGeometry(.42,.02,6,32):x.fig?new E.OctahedronGeometry(.42):new E.BoxGeometry(.52,.52,.52),new E.MeshBasicMaterial({color:col,wireframe:true,transparent:true,opacity:.5}));g.add(wf);
 g.add(glow(new E.Color(col),1.1,.45));
 const el=document.createElement('div');el.className='lbl nl'+(rl?' rel':'');el.textContent=x.nd.n;el.style.color=rl?'#f6e7b8':x.fig?'#ffd76a':'#7fd8ff';
 el.onclick=ev=>{ev.stopPropagation();if(Date.now()-pinchT<500)return;goNode(x.j);full('n',x.j)};el.onmouseenter=()=>setHover(-1,x.j);el.onmouseleave=()=>setHover(-1,-1);stage.appendChild(el);
 Object.assign(x,{g,m,el,p:g.position.clone(),vis:true})});

/* strings */
const edges=[];
function string(pa,pb,col,lift,data){const mid=pa.clone().add(pb).multiplyScalar(.5);mid.y+=lift;const pts=[];
 for(let k=0;k<=28;k++){const t=k/28,a=1-t;pts.push(new E.Vector3(a*a*pa.x+2*a*t*mid.x+t*t*pb.x,a*a*pa.y+2*a*t*mid.y+t*t*pb.y,a*a*pa.z+2*a*t*mid.z+t*t*pb.z))}
 const ln=new E.Line(new E.BufferGeometry().setFromPoints(pts),new E.LineBasicMaterial({color:new E.Color(col),transparent:true,opacity:.3,depthWrite:false}));
 world.add(ln);edges.push(Object.assign({ln},data))}
LINKS.forEach(l=>{const a=TI[l[0]],b=TI[l[1]];if(a==null||b==null)return;string(P[a],P[b],LT[l[2]].c,1.4+P[a].distanceTo(P[b])*.14,{kind:'L',a,b})});
NM.forEach(x=>x.nd.to.forEach(n=>{const i=TI[n];if(i!=null)string(x.p,P[i],x.rel?'#f6e7b8':x.fig?'#ffd76a':'#7fd8ff',x.rel?.8:0,{kind:x.lk,a:i,n:x.j})}));

/* state */
let th=.6,ph=.92,dist=34,tgt=new E.Vector3(),want={dist:34},spin=true,sel=-1,selN=-1,focus=null;
const lay={L:true,F:true,C:true,R:true};let bright=1,allLabels=false,hov=-1,hovN=-1;
function setHover(i,j){if(i===hov&&j===hovN)return;hov=i;hovN=j;stage.style.cursor=(i>=0||j>=0)?'pointer':'';refresh()}
const far=()=>{const w=stage.clientWidth;if(w<600)return 82;if(w<=900||document.getElementById('app').classList.contains('clean'))return 34;
 const avail=w-document.getElementById('side').offsetWidth-Math.min(card.offsetWidth+32,w*.45);return 34*Math.min(1.6,Math.max(1,800/Math.max(avail,300)))};
function place(){cam.position.set(tgt.x+dist*Math.sin(ph)*Math.sin(th),tgt.y+dist*Math.cos(ph),tgt.z+dist*Math.sin(ph)*Math.cos(th));cam.lookAt(tgt)}
function size(){const w=stage.clientWidth,h=stage.clientHeight;ren.setSize(w,h,false);cam.aspect=w/h;if(w>900&&!document.getElementById('app').classList.contains('clean')){const sw=document.getElementById('side').offsetWidth,cw=Math.min(card.offsetWidth+32,w*.45);cam.setViewOffset(w,h,(cw-sw)/2,0,w,h)}else cam.clearViewOffset();cam.updateProjectionMatrix();if(sel<0&&selN<0&&!focus)want.dist=far()}
new ResizeObserver(size).observe(stage);size();relayout=size;window.__refit=()=>{if(sel<0&&selN<0&&!focus)want.dist=far()};

const ekey=e=>e.kind==='L'?Math.min(e.a,e.b)+'|'+Math.max(e.a,e.b):'n'+e.n+'|'+e.a;
const touches=e=>focus.mode==='path'?focus.pairs.has(ekey(e)):focus.mode==='trail'||(focus.mode==='t'?(e.a===focus.id||(e.kind==='L'&&e.b===focus.id)):(e.kind!=='L'&&e.n===focus.id));
function refresh(){const tv=i=>shown[T[i].c]&&ringOn[T[i].v];
 objs.forEach((o,i)=>{o.pivot.visible=tv(i)});
 NM.forEach(x=>{x.vis=lay[x.lk]&&x.nd.to.some(n=>TI[n]!=null&&tv(TI[n]));x.g.visible=x.vis});
 edges.forEach(e=>{let vis=tv(e.a)&&(e.kind==='L'?lay.L&&tv(e.b):NM[e.n].vis);e.ln.visible=vis;
  let op=(e.kind==='L'?.14:.07)*bright;
  if(!focus&&(hov>=0||hovN>=0)){const t=hov>=0?(e.a===hov||(e.kind==='L'&&e.b===hov)):(e.kind!=='L'&&e.n===hovN);op=t?.95:op*.35}
  if(focus){const inA=focus.t.has(e.a),inB=e.kind==='L'?focus.t.has(e.b):focus.n.has(e.n);op=inA&&inB&&touches(e)?.95:.03}
  e.ln.material.opacity=op});
 objs.forEach((o,i)=>{const f=!focus||focus.t.has(i);o.el.classList.toggle('dim',!f);o.el.classList.toggle('hov',i===hov);o.m.material.opacity=f?1:.18;o.stem.material.opacity=f?.55:.08;o.body.children[2].material.opacity=f?.6:.08});
 NM.forEach(x=>{const f=!focus||focus.n.has(x.j);x.m.material.opacity=f?1:.18;x.el.classList.toggle('hov',x.j===hovN)})}
function fit(){if(!focus)return;const pts=[...focus.t].map(i=>P[i]).concat([...focus.n].map(j=>NM[j].p));const c=new E.Vector3();pts.forEach(q=>c.add(q));c.multiplyScalar(1/pts.length);
 let m=0;pts.forEach(q=>m=Math.max(m,q.distanceTo(c)));focus.c=c;want.dist=Math.min(Math.max(m*2.6+5,11),far())}
function ensureShown(set){let ch=false;set.forEach(i=>{const r=T[i].v;if(!ringOn[r]){ringOn[r]=true;document.querySelector(`#ringf [data-r="${r}"]`).setAttribute('aria-pressed','true')}const c=T[i].c;if(!shown[c]){shown[c]=true;ch=true;ctl.querySelector(`[data-c="${c}"]`).setAttribute('aria-pressed','true')}})}
const mark=i=>objs.forEach((o,j)=>o.el.classList.toggle('on',j===i));

go=i=>{hideTip();window.__closeSide&&window.__closeSide();window.__showPanels&&window.__showPanels();pressTrail(-1);sel=i;selN=-1;show(i);mark(i);
 const t=new Set([i]),n=new Set();LINKS.forEach(l=>{if(l[0]===T[i].n&&TI[l[1]]!=null)t.add(TI[l[1]]);if(l[1]===T[i].n&&TI[l[0]]!=null)t.add(TI[l[0]])});
 NM.forEach(x=>{if(x.nd.to.includes(T[i].n))n.add(x.j)});focus={mode:'t',id:i,t,n};ensureShown(t);refresh();fit()};
goNode=j=>{hideTip();window.__closeSide&&window.__closeSide();window.__showPanels&&window.__showPanels();pressTrail(-1);sel=-1;selN=j;showNode(j);mark(-1);
 const x=NM[j];if(!lay[x.lk]){lay[x.lk]=true;document.getElementById('ly'+x.lk).checked=true}
 const t=new Set(x.nd.to.map(n=>TI[n]).filter(v=>v!=null));focus={mode:'n',id:j,t,n:new Set([j])};ensureShown(t);refresh();fit()};
goPath=steps=>{hideTip();window.__closeSide&&window.__closeSide();window.__showPanels&&window.__showPanels();pressTrail(-1);sel=-1;selN=-1;showPath(steps);mark(-1);
 const t=new Set(),n=new Set(),pairs=new Set(),id=s=>TI[s]!=null?['t',TI[s]]:['n',NI[s]];
 steps.forEach(s=>{const[k,v]=id(s);(k==='t'?t:n).add(v)});
 for(let i=1;i<steps.length;i++){const[ka,va]=id(steps[i-1]),[kb,vb]=id(steps[i]);if(ka==='t'&&kb==='t')pairs.add(Math.min(va,vb)+'|'+Math.max(va,vb));else if(ka==='n')pairs.add('n'+va+'|'+vb);else pairs.add('n'+vb+'|'+va)}
 lay.F=lay.C=lay.L=lay.R=true;['lyL','lyF','lyC','lyR'].forEach(id=>document.getElementById(id).checked=true);
 focus={mode:'path',t,n,pairs};ensureShown(t);refresh();fit()};
goTrail=k=>{hideTip();window.__closeSide&&window.__closeSide();window.__showPanels&&window.__showPanels();sel=-1;selN=-1;showTrail(k);mark(-1);pressTrail(k);
 const t=new Set(),n=new Set();TRAILS[k].steps.forEach(s=>{if(TI[s]!=null)t.add(TI[s]);else if(NI[s]!=null)n.add(NI[s])});
 lay.F=lay.C=lay.L=lay.R=true;['lyL','lyF','lyC','lyR'].forEach(id=>document.getElementById(id).checked=true);
 focus={mode:'trail',t,n};ensureShown(t);refresh();fit()};
resetFn=()=>reset();
function reset(){sel=-1;selN=-1;focus=null;intro();want.dist=far();mark(-1);pressTrail(-1);refresh()}
ctl.addEventListener('click',ev=>{const b=ev.target.closest('button');if(!b)return;const c=+b.dataset.c;shown[c]=!shown[c];b.setAttribute('aria-pressed',shown[c]);
 if(sel>=0&&T[sel].c===c&&!shown[c])reset();else refresh()});
[['lyL','L'],['lyF','F'],['lyC','C'],['lyR','R']].forEach(([id,k])=>document.getElementById(id).onchange=e=>{lay[k]=e.target.checked;if(selN>=0&&!lay[NM[selN].lk])reset();else refresh()});
document.getElementById('zoom').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const z=b.dataset.z;if(z==='home')resetFn();else want.dist=Math.min(Math.max(want.dist*(z==='in'?.78:1.28),4),70)});
const narrow=()=>stage.clientWidth<600;const toCard=()=>{};
/* On phones, a tap on the 3D map opens the full-screen case page so the details are easy to read */
const phone=()=>matchMedia('(max-width:760px)').matches;
const full=(k,i)=>{if(!phone())return;const f=k==='t'?window.openCasePage:window.openNodePage;if(f)setTimeout(()=>{f(i,'map');window.__cardIntro&&window.__cardIntro()},40)};
document.getElementById('ringf').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const r=+b.dataset.r;ringOn[r]=!ringOn[r];b.setAttribute('aria-pressed',ringOn[r]);if(sel>=0&&T[sel].v===r&&!ringOn[r])reset();else refresh()});
const deg=T.map(t=>ncount(t.n));const sizeNodes=on=>objs.forEach((o,i)=>o.body.scale.setScalar(on?.7+Math.min(deg[i],10)*.1:1));
document.getElementById('gSize').onchange=e=>sizeNodes(e.target.checked);sizeNodes(true);
document.getElementById('gLabels').onchange=e=>{allLabels=e.target.checked};
document.getElementById('gBright').oninput=e=>{bright=e.target.value/100;refresh()};
const spinBox=document.getElementById('spin');spinBox.onchange=e=>{spin=e.target.checked};
const RM=matchMedia('(prefers-reduced-motion: reduce)');const CALM=()=>RM.matches||document.documentElement.classList.contains('calm');
if(CALM()){spin=false;spinBox.checked=false}
window.__setCalm=on=>{if(on){spin=false;spinBox.checked=false}};

/* pointer */
const ptrs=new Map();let pinch0=0,moved=0;const ray=new E.Raycaster(),ndc=new E.Vector2();
/* Fingers that land on a label still count toward a two-finger pinch on phones and tablets */
let pinchT=0;
stage.addEventListener('pointerdown',ev=>{if(ev.target.closest('.zoom,.tip'))return;const onLbl=!!ev.target.closest('.lbl');if(onLbl&&ev.pointerType==='mouse')return;hideTip();ptrs.set(ev.pointerId,{x:ev.clientX,y:ev.clientY});moved=0;if(!onLbl)try{stage.setPointerCapture(ev.pointerId)}catch(e){}
 if(ptrs.size===2){const[a,b]=[...ptrs.values()];pinch0=Math.hypot(a.x-b.x,a.y-b.y)}});
let hq=0;stage.addEventListener('pointermove',ev=>{if(!ptrs.size&&ev.pointerType==='mouse'&&!ev.target.closest('.lbl')&&!hq){hq=requestAnimationFrame(()=>{hq=0;const r=stage.getBoundingClientRect();ndc.set((ev.clientX-r.left)/r.width*2-1,-(ev.clientY-r.top)/r.height*2+1);ray.setFromCamera(ndc,cam);
  const h=ray.intersectObjects([...objs.filter(o=>o.pivot.visible).map(o=>o.hit),...NM.filter(x=>x.vis).map(x=>x.m)])[0];
  if(h){h.object.userData.i!=null?setHover(h.object.userData.i,-1):setHover(-1,h.object.userData.node)}else setHover(-1,-1)})}
 const o=ptrs.get(ev.pointerId);if(!o)return;const dx=ev.clientX-o.x,dy=ev.clientY-o.y;moved+=Math.abs(dx)+Math.abs(dy);
 if(ptrs.size===1){th-=dx*.006;ph=Math.min(Math.max(ph-dy*.006,.15),2.95)}o.x=ev.clientX;o.y=ev.clientY;
 if(ptrs.size===2){const[a,b]=[...ptrs.values()],d=Math.hypot(a.x-b.x,a.y-b.y);if(pinch0&&d>0)want.dist=Math.min(Math.max(want.dist*pinch0/d,4),70);pinch0=d;pinchT=Date.now()}});
const up=ev=>{if(ptrs.size===1&&moved<6&&!ev.target.closest('.lbl')&&Date.now()-pinchT>400){const r=stage.getBoundingClientRect();ndc.set((ev.clientX-r.left)/r.width*2-1,-(ev.clientY-r.top)/r.height*2+1);ray.setFromCamera(ndc,cam);
  const hit=ray.intersectObjects([...objs.filter(o=>o.pivot.visible).map(o=>o.hit),...NM.filter(x=>x.vis).map(x=>x.m)])[0];
  if(hit){if(hit.object.userData.i!=null){go(hit.object.userData.i);full('t',hit.object.userData.i)}else{goNode(hit.object.userData.node);full('n',hit.object.userData.node)}toCard()}}
 ptrs.delete(ev.pointerId);pinch0=0};
stage.addEventListener('pointerup',up);stage.addEventListener('pointerleave',()=>setHover(-1,-1));stage.addEventListener('pointercancel',ev=>{ptrs.delete(ev.pointerId);pinch0=0});
/* Stop the phone zooming the whole page instead of the model (iPhone Safari gestures and multi-touch) */
['gesturestart','gesturechange','gestureend'].forEach(t=>stage.addEventListener(t,e=>e.preventDefault(),{passive:false}));
stage.addEventListener('touchmove',e=>{if(e.touches.length>1)e.preventDefault()},{passive:false});
stage.addEventListener('wheel',ev=>{ev.preventDefault();want.dist=Math.min(Math.max(want.dist*(1+ev.deltaY*.001),4),70)},{passive:false});
addEventListener('keydown',ev=>{if(ev.key==='Escape'&&(sel>=0||selN>=0||focus))resetFn()});

const v=new E.Vector3(),wp=new E.Vector3(),zero=new E.Vector3();
function lab(el,p,dy=0){v.copy(p);v.y+=dy;v.project(cam);const w=stage.clientWidth,h=stage.clientHeight,vis=v.z<1&&Math.abs(v.x)<1.05&&Math.abs(v.y)<1.05;
 el.style.display=vis?'':'none';el.style.left=(v.x*.5+.5)*w+'px';el.style.top=(-v.y*.5+.5)*h+'px'}
const hud=document.getElementById('hud');let hk=0;
function frame(){requestAnimationFrame(frame);
 if(hud&&(hk++%6===0)){const az=((th*180/Math.PI)%360+360)%360,el=90-ph*180/Math.PI;hud.innerHTML=`AZ <b>${az.toFixed(1).padStart(5,'0')}°</b> · EL <b>${el.toFixed(1)}°</b> · RNG <b>${dist.toFixed(1)}</b> · UTC <b>${new Date().toISOString().slice(11,19)}</b>`}
 if(spin&&!ptrs.size)world.rotation.y-=.00025;
 NM.forEach(x=>{x.m.rotation.y+=.004;x.g.children[1].rotation.y-=.0025});
 if(spin&&!ptrs.size&&sel<0&&selN<0)th+=.0002;
 const goal=focus&&focus.c?wp.copy(focus.c).applyMatrix4(world.matrixWorld):zero;
 {const k=CALM()?1:.07,kd=CALM()?1:.06;tgt.lerp(goal,k);dist+=(want.dist-dist)*kd;}place();ren.render(scene,cam);
 placeLabels();if(!frame.b){frame.b=1;setTimeout(()=>window.__booted&&window.__booted(),250)}}

const prio=T.map((t,i)=>i).sort((a,b)=>ncount(T[b].n)-ncount(T[a].n));const rank=[];prio.forEach((i,k)=>rank[i]=k);
const lp=new E.Vector3();
function scr(p,dy){lp.copy(p);lp.y+=dy;lp.project(cam);if(lp.z>1||Math.abs(lp.x)>1.05||Math.abs(lp.y)>1.05)return null;return[(lp.x*.5+.5)*stage.clientWidth,(-lp.y*.5+.5)*stage.clientHeight]}
/* Areas covered by buttons on top of the map: labels are never placed there. Measured again about twice a second. */
let btnAreas=[],btnTick=0;
function buttonAreas(){if(btnTick++%30===0){const s=stage.getBoundingClientRect();btnAreas=[...document.querySelectorAll('.zoom button,.paneltoggle,.sidebtn,.hp-fab')].map(b=>b.getBoundingClientRect()).filter(r=>r.width&&r.height).map(r=>[r.left-s.left-4,r.top-s.top-4,r.right-s.left+4,r.bottom-s.top+4])}return btnAreas}
function placeLabels(){const placed=[...buttonAreas()];const W=stage.clientWidth;
 const put=(el,xy,force)=>{if(!xy){el.style.display='none';return}
  if(el._w==null||el._w===0){el.style.display='';el._w=el.offsetWidth;el._h=el.offsetHeight}
  const w=el._w,h=el._h;/* slide a label in from the edge so its whole name can be read */if(w+12<W)xy=[Math.min(Math.max(xy[0],w/2+6),W-w/2-6),xy[1]];
  const x0=xy[0]-w/2-2,y0=xy[1]-h/2-2,x1=x0+w+4,y1=y0+h+4;
  if(!force&&!allLabels&&placed.some(r=>x0<r[2]&&x1>r[0]&&y0<r[3]&&y1>r[1])){el.style.display='none';return}
  placed.push([x0,y0,x1,y1]);el.style.display='';el.style.left=xy[0]+'px';el.style.top=xy[1]+'px'};
 const forcedT=i=>i===hov||i===sel||(focus&&focus.mode!=='t'&&focus.t.has(i));
 const order=[...prio].sort((a,b)=>(forcedT(b)?1:0)-(forcedT(a)?1:0)||(focus?(focus.t.has(b)?1:0)-(focus.t.has(a)?1:0):0));
 order.forEach(i=>{const o=objs[i];if(!o.pivot.visible){o.el.style.display='none';return}
  if(focus&&!focus.t.has(i)&&!allLabels){o.el.style.display='none';return}
  if(!focus&&!allLabels&&!forcedT(i)&&rank[i]>=(W<600?14:W<1100?36:60)){o.el.style.display='none';return}
  put(o.el,scr(o.body.getWorldPosition(wp),.62),forcedT(i))});
 NM.forEach(x=>{const show=x.vis&&(allLabels||x.j===hovN||(focus?focus.n.has(x.j):(x.rel||dist<22)));if(!show){x.el.style.display='none';return}
  put(x.el,scr(x.g.getWorldPosition(wp),x.rel?.55:x.fig?.6:-.6),x.j===hovN||x.j===selN)});
 sliceLbls.forEach(sl=>{const vis=shown[sl.c];if(!vis){sl.el.style.display='none';return}put(sl.el,scr(world.localToWorld(lp.copy(sl.p)).clone(),0),false)});
 ringLbls.forEach(r=>put(r.el,scr(world.localToWorld(lp.copy(r.p)).clone(),0),false))}
refresh();requestAnimationFrame(frame);
}
