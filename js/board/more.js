/* Read next, theme case maps, badges and the share card image */
(function(){
const esc=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/"/g,'&quot;');
const TIx={};T.forEach((t,i)=>{TIx[t.n]=i});
const readSet=()=>{try{return new Set(JSON.parse(localStorage.getItem('cj-read')||'[]'))}catch(e){return new Set()}};
const nbrs=n=>LINKS.filter(l=>l[0]===n||l[1]===n).map(l=>l[0]===n?l[1]:l[0]).filter(x=>TIx[x]!=null);

/* ---------- Read next: three related cases you have not read yet ---------- */
window.__readNext=t=>{const rd=readSet(),seen=new Set([t.n]),out=[];
 const add=n=>{if(out.length<3&&!seen.has(n)&&!rd.has(n)){seen.add(n);out.push(n)}};
 nbrs(t.n).forEach(add);
 NODES.filter(x=>x.to&&x.to.includes(t.n)).forEach(x=>x.to.forEach(n=>{if(TIx[n]!=null)add(n)}));
 T.filter(x=>x.c===t.c).forEach(x=>add(x.n));
 if(!out.length)return '';
 return `<section class="readnext"><h2>Read next</h2><div class="rn-list">${out.map(n=>{const x=T[TIx[n]],v=VOF(x),c=CATS[x.c];
  return `<button type="button" class="jump rn-card" data-t="${esc(n)}"><span class="rn-k" style="color:${c.c}">${c.n}</span><span class="rn-n">${esc(n)}</span><span class="rn-v" style="color:${v.c}">${v.n}</span></button>`}).join('')}</div></section>`};

/* ---------- Overlay helper, same look as the glossary and compare ---------- */
function overlay(cls,label,head){const el=document.createElement('div');el.className='qz xp '+cls;el.hidden=true;el.setAttribute('role','dialog');el.setAttribute('aria-modal','true');el.setAttribute('aria-label',label);
 el.innerHTML=`<div class="qz-box xp-box"><div class="qz-top"><span class="qz-pos">${head}</span><button class="qz-x" type="button" aria-label="Close">&times;</button></div><div class="ov-body"></div></div>`;
 document.body.appendChild(el);let last=null,wasLocked=false;
 const close=()=>{el.hidden=true;if(!wasLocked)document.documentElement.classList.remove('cp-lock');if(last&&last.focus)last.focus({preventScroll:true})};
 const open=()=>{last=document.activeElement;wasLocked=document.documentElement.classList.contains('cp-lock');el.hidden=false;document.documentElement.classList.add('cp-lock');el.querySelector('.qz-box').scrollTop=0;el.querySelector('.qz-x').focus({preventScroll:true})};
 el.addEventListener('click',e=>{if(e.target===el||e.target.closest('.qz-x'))close()});
 el.addEventListener('keydown',e=>{if(e.key==='Escape'){e.stopPropagation();close()}});
 return{el,body:el.querySelector('.ov-body'),open,close}}
const openCase=(i,ov)=>{ov.el.hidden=true;document.documentElement.classList.remove('cp-lock');
 if(window.__cpJump&&!document.getElementById('casepage').hidden)window.__cpJump('t',i);else window.openCasePage(i)};

/* ---------- Theme case maps: one theme as a small web ---------- */
const tm=overlay('tmap','Theme case map','Theme maps');let theme=null;
function drawMap(ci){theme=ci;const ids=T.map((t,i)=>i).filter(i=>T[i].c===ci),names=new Set(ids.map(i=>T[i].n)),c=CATS[ci],N=ids.length;
 const S=900,cx=S/2,cy=S/2,R=S/2-210,rd=readSet();
 /* order by ring so the circle reads from debunked round to confirmed */
 ids.sort((a,b)=>(T[b].v-T[a].v)||(T[a].n<T[b].n?-1:1));
 const P={};ids.forEach((i,k)=>{const a=k/N*Math.PI*2-Math.PI/2;P[T[i].n]=[cx+Math.cos(a)*R,cy+Math.sin(a)*R,a]});
 const inner=LINKS.filter(l=>names.has(l[0])&&names.has(l[1]));
 const deg=n=>inner.filter(l=>l[0]===n||l[1]===n).length;
 const edges=inner.map(l=>{const [x1,y1]=P[l[0]],[x2,y2]=P[l[1]];return `<path d="M${x1.toFixed(1)} ${y1.toFixed(1)} Q${cx} ${cy} ${x2.toFixed(1)} ${y2.toFixed(1)}" class="tm-e" data-a="${esc(l[0])}" data-b="${esc(l[1])}"/>`}).join('');
 const dots=ids.map(i=>{const t=T[i],[x,y,a]=P[t.n],v=VOF(t),r=5+Math.min(6,deg(t.n)),deg2=a*180/Math.PI,flip=Math.cos(a)<0,lab=t.n.length>30?t.n.slice(0,28)+'…':t.n;
  const lx=x+Math.cos(a)*(r+6),ly=y+Math.sin(a)*(r+6);
  return `<g class="tm-n${rd.has(t.n)?' seen':''}" data-i="${i}" data-n="${esc(t.n)}" tabindex="0" role="button" aria-label="${esc(t.n)}, ${esc(v.n)}"><title>${esc(t.n)}</title><circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r}" fill="${v.c}"/><text x="${lx.toFixed(1)}" y="${ly.toFixed(1)}" transform="rotate(${(flip?deg2+180:deg2).toFixed(1)} ${lx.toFixed(1)} ${ly.toFixed(1)})" text-anchor="${flip?'end':'start'}" dominant-baseline="middle">${esc(lab)}</text></g>`}).join('');
 const chips=CATS.map((k,j)=>T.some(t=>t.c===j)?`<button type="button" class="tm-chip${j===ci?' on':''}" data-c="${j}" style="--c:${k.c}">${k.n}</button>`:'').join('');
 const leg=[3,2,1,0].map(v=>`<span><i style="background:${V[v].c}"></i>${V[v].n}</span>`).join('')+`<span><i style="background:${REAL.c}"></i>${REAL.n}</span>`;
 tm.body.innerHTML=`<h2 class="xp-h">Theme maps</h2><p class="xp-sub">Each theme as its own small web. Dot colour shows the ring, bigger dots have more links inside the theme, and faded dots are ones you have read. Tap a dot to open the case.</p>
 <div class="tm-chips">${chips}</div><div class="tm-stat"><b style="color:${c.c}">${c.n}</b> · ${N} cases · ${inner.length} links inside this theme</div>
 <svg class="tm-svg" viewBox="0 0 ${S} ${S}" xmlns="http://www.w3.org/2000/svg">${edges}${dots}</svg><div class="tm-leg">${leg}</div>`}
tm.body.addEventListener('click',e=>{const ch=e.target.closest('.tm-chip');if(ch){drawMap(+ch.dataset.c);return}
 const g=e.target.closest('.tm-n');if(g)openCase(+g.dataset.i,tm)});
tm.body.addEventListener('keydown',e=>{const g=e.target.closest('.tm-n');if(g&&(e.key==='Enter'||e.key===' ')){e.preventDefault();openCase(+g.dataset.i,tm)}});
const hl=(n,on)=>{tm.body.querySelectorAll('.tm-e').forEach(p=>{const hit=on&&(p.dataset.a===n||p.dataset.b===n);p.classList.toggle('hot',hit)});tm.body.querySelector('.tm-svg').classList.toggle('focus',!!on)};
tm.body.addEventListener('pointerover',e=>{const g=e.target.closest('.tm-n');if(g)hl(g.dataset.n,true)});
tm.body.addEventListener('pointerout',e=>{const g=e.target.closest('.tm-n');if(g)hl(g.dataset.n,false)});
tm.body.addEventListener('focusin',e=>{const g=e.target.closest('.tm-n');if(g)hl(g.dataset.n,true)});
window.openThemeMap=ci=>{if(ci==null){const cur=window.__cpCur&&!document.getElementById('casepage').hidden&&window.__cpCur();ci=cur&&cur[0]==='t'?T[cur[1]].c:(theme!=null?theme:T[0].c)}drawMap(ci);tm.open()};
const mg=document.getElementById('mapgo');if(mg)mg.addEventListener('click',()=>window.openThemeMap());

/* ---------- Badges, saved on this device ---------- */
const PH=T.filter(t=>t.tl).map(t=>t.n);
const themes=[...new Set(T.map(t=>t.c))];
const get=k=>{try{return localStorage.getItem(k)}catch(e){return null}};
const stats=()=>{const rd=readSet(),r=T.filter(t=>rd.has(t.n));let st={n:0};try{st=JSON.parse(get('cj-streak'))||st}catch(e){}
 const full=themes.filter(c=>T.filter(t=>t.c===c).every(t=>rd.has(t.n))).length;
 return{n:r.length,ph:r.filter(t=>t.tl).length,real:r.filter(t=>t.real).length,deb:r.filter(t=>t.v===3).length,th:new Set(r.map(t=>t.c)).size,full,quiz:+get('cj-quizbest')||0,streak:st.n||0}};
const B=[
 ['first','First case','Read your first case.',s=>s.n>=1,s=>[s.n,1]],
 ['ten','Curious mind','Read 10 cases.',s=>s.n>=10,s=>[s.n,10]],
 ['fifty','Investigator','Read 50 cases.',s=>s.n>=50,s=>[s.n,50]],
 ['hundred','Archivist','Read 100 cases.',s=>s.n>=100,s=>[s.n,100]],
 ['all','Cosmic completist','Read every case on the map.',s=>s.n>=T.length,s=>[s.n,T.length]],
 ['tour','Grand tour','Read at least one case in every theme.',s=>s.th>=themes.length,s=>[s.th,themes.length]],
 ['theme','Theme master','Read every case in one theme.',s=>s.full>=1,s=>[s.full,1]],
 ['ph','Kapuluan','Read 10 Philippine cases.',s=>s.ph>=10,s=>[s.ph,Math.min(10,PH.length)]],
 ['phall','Anak ng bayan','Read every Philippine case.',s=>s.ph>=PH.length,s=>[s.ph,PH.length]],
 ['real','Truth finder','Read 5 cases marked Confirmed true.',s=>s.real>=5,s=>[s.real,5]],
 ['deb','Myth buster','Read 25 debunked cases.',s=>s.deb>=25,s=>[s.deb,25]],
 ['quiz7','Sharp eye','Score 7 or more in the quiz.',s=>s.quiz>=7,s=>[s.quiz,7]],
 ['quiz10','Perfect score','Score 10 out of 10 in the quiz.',s=>s.quiz>=10,s=>[s.quiz,10]],
 ['streak3','Three in a row','Keep a 3-day case-of-the-day streak.',s=>s.streak>=3,s=>[s.streak,3]],
 ['streak7','Week of wonders','Keep a 7-day case-of-the-day streak.',s=>s.streak>=7,s=>[s.streak,7]]];
const ICON={first:'★',ten:'◎',fifty:'⌕',hundred:'▤',all:'✦',tour:'◍',theme:'◆',ph:'☀',phall:'✸',real:'✔',deb:'✕',quiz7:'◉',quiz10:'✪',streak3:'③',streak7:'⑦'};
let have=new Set();try{have=new Set(JSON.parse(get('cj-badges')||'[]'))}catch(e){}
const toast=document.createElement('div');toast.className='bd-toast';toast.setAttribute('role','status');toast.hidden=true;document.body.appendChild(toast);let tt=0;
function check(quiet){const s=stats(),now=B.filter(b=>b[3](s)).map(b=>b[0]),fresh=now.filter(k=>!have.has(k));
 if(fresh.length){fresh.forEach(k=>have.add(k));try{localStorage.setItem('cj-badges',JSON.stringify([...have]))}catch(e){}
  if(!quiet){const b=B.find(x=>x[0]===fresh[fresh.length-1]);toast.innerHTML=`<span class="bd-ic">${ICON[b[0]]}</span><span><b>Badge earned: ${b[1]}</b><br>${b[2]}</span>`;toast.hidden=false;clearTimeout(tt);tt=setTimeout(()=>{toast.hidden=true},3800)}}
 return s}
window.__badgeCheck=()=>check(false);
const mr=window.__markRead;if(mr)window.__markRead=n=>{mr(n);check(false)};
const bv=overlay('badges','Badges','Badges');
function drawBadges(){const s=check(true),n=B.filter(b=>have.has(b[0])).length;
 bv.body.innerHTML=`<h2 class="xp-h">Badges</h2><p class="xp-sub">You have earned <b>${n}</b> of ${B.length}. Badges are saved on this device only.</p><div class="bd-grid">${B.map(b=>{const on=have.has(b[0]),[x,y]=b[4](s),p=Math.max(0,Math.min(100,Math.round(x/Math.max(1,y)*100)));
  return `<div class="bd${on?' on':''}"><span class="bd-ic" aria-hidden="true">${ICON[b[0]]}</span><b>${b[1]}</b><span class="bd-d">${b[2]}</span>${on?'<span class="bd-ok">Earned</span>':`<span class="bd-bar"><i style="width:${p}%"></i></span><span class="bd-p">${Math.min(x,y)} / ${y}</span>`}</div>`}).join('')}</div>`}
window.openBadges=()=>{drawBadges();bv.open()};
const bg=document.getElementById('badgego');if(bg)bg.addEventListener('click',window.openBadges);
check(true);

/* ---------- Share card image: title, verdict and illustration as a picture ---------- */
const SITE='ncbalayon.github.io/cosmic-jigsaw';
function wrap(ctx,text,max){const w=text.split(' '),lines=[];let l='';w.forEach(x=>{const t=l?l+' '+x:x;if(ctx.measureText(t).width>max&&l){lines.push(l);l=x}else l=t});if(l)lines.push(l);return lines}
function svgImg(svg){return new Promise(res=>{if(!svg){res(null);return}const im=new Image();im.onload=()=>res(im);im.onerror=()=>res(null);im.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg)})}
async function makeCard(i){const t=T[i],v=VOF(t),c=CATS[t.c],W=1200,H=630,cv=document.createElement('canvas');cv.width=W;cv.height=H;const x=cv.getContext('2d');
 x.fillStyle='#07070f';x.fillRect(0,0,W,H);
 const m=(t.m||[]).find(z=>z.t==='svg'),im=await svgImg(m&&ART[m.k]);
 if(im){x.drawImage(im,560,0,640,360);const g=x.createLinearGradient(560,0,760,0);g.addColorStop(0,'#07070f');g.addColorStop(1,'#07070f00');x.fillStyle=g;x.fillRect(560,0,200,360);const g2=x.createLinearGradient(0,240,0,380);g2.addColorStop(0,'#07070f00');g2.addColorStop(1,'#07070f');x.fillStyle=g2;x.fillRect(560,240,640,140)}
 x.fillStyle=c.c;x.fillRect(0,0,12,H);
 x.font='600 26px Inter,system-ui,sans-serif';x.fillStyle=c.c;x.fillText(c.n.toUpperCase(),60,80);
 x.font='700 54px Inter,system-ui,sans-serif';x.fillStyle='#f2f0ff';let y=160;const tl=wrap(x,t.n,im?470:1080).slice(0,4);tl.forEach(l=>{x.fillText(l,60,y);y+=64});
 y+=20;x.font='700 30px Inter,system-ui,sans-serif';const lab=v.n,pw=x.measureText(lab).width+48;x.fillStyle=v.c+'22';x.strokeStyle=v.c;x.lineWidth=3;
 if(x.roundRect){x.beginPath();x.roundRect(60,y-36,pw,52,26);x.fill();x.stroke()}else{x.fillRect(60,y-36,pw,52);x.strokeRect(60,y-36,pw,52)}
 x.fillStyle=v.c;x.fillText(lab,84,y);y+=70;
 x.font='400 26px Inter,system-ui,sans-serif';x.fillStyle='#c8c6dc';wrap(x,t.note||t.claim,1080).slice(0,Math.max(1,Math.floor((H-90-y)/36))).forEach(l=>{x.fillText(l,60,y);y+=36});
 x.font='600 24px Inter,system-ui,sans-serif';x.fillStyle='#8f8da8';x.fillText('The Cosmic Jigsaw · '+SITE,60,H-44);
 return new Promise(r=>cv.toBlob(b=>r(b),'image/png'))}
window.__makeCard=makeCard;
document.getElementById('casepage').addEventListener('click',async e=>{const b=e.target.closest('.cp-card');if(!b)return;const cur=window.__cpCur&&window.__cpCur();if(!cur||cur[0]!=='t')return;
 const old=b.textContent;b.textContent='Making image…';b.disabled=true;
 try{const blob=await makeCard(cur[1]),fn=T[cur[1]].n.replace(/[^\w\s-]/g,'').trim().replace(/\s+/g,'-').toLowerCase().slice(0,60)+'.png',file=new File([blob],fn,{type:'image/png'});
  if(navigator.canShare&&navigator.canShare({files:[file]})&&matchMedia('(pointer:coarse)').matches){await navigator.share({files:[file],title:T[cur[1]].n}).catch(()=>{})}
  else{const u=URL.createObjectURL(blob),a=document.createElement('a');a.href=u;a.download=fn;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),4000);b.textContent='Image saved';await new Promise(r=>setTimeout(r,1500))}}
 catch(err){b.textContent='Could not make image';await new Promise(r=>setTimeout(r,1500))}
 b.textContent=old;b.disabled=false});
})();
