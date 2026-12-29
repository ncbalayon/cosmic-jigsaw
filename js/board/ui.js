/* Panels, case file, search, filters, stats, welcome dialog and list view */
const TI={},NI={};T.forEach((t,i)=>TI[t.n]=i);NODES.forEach((x,j)=>NI[x.n]=j);
[...LINKS.flatMap(l=>[l[0],l[1]]),...NODES.flatMap(x=>x.to)].forEach(n=>{if(TI[n]==null)console.warn('Unknown theory',n)});
TRAILS.forEach(t=>t.steps.forEach(s=>{if(TI[s]==null&&NI[s]==null)console.warn('Unknown step',s)}));
const ncount=n=>LINKS.filter(l=>l[0]===n||l[1]===n).length+NODES.filter(x=>x.to.includes(n)).length;
function relate(a,b){/* explain how a and b connect, or '' */
 if(TI[a]!=null&&TI[b]!=null){const l=LINKS.find(l=>(l[0]===a&&l[1]===b)||(l[0]===b&&l[1]===a));return l?`<span class="lt" style="color:${LT[l[2]].c}">${LT[l[2]].n}</span> ${l[3]}`:''}
 const nd=NODES[NI[a]]||NODES[NI[b]],th=TI[a]!=null?a:b;
 if(nd&&TI[th]!=null&&nd.to.includes(th))return nd.k==='rel'?`<span class="lt" style="color:#f6e7b8">In the cosmology of</span> ${nd.n}: ${nd.d}`:nd.k==='fig'?`<span class="lt" style="color:#ffd76a">${nd.rel||'Proposed or spread by'}</span> ${nd.n}: ${nd.d}`:`<span class="lt" style="color:#7fd8ff">Checked by</span> ${nd.n}: ${nd.d}`;
 return''}
function conns(name){const ls=LINKS.filter(l=>l[0]===name||l[1]===name),fg=NODES.filter(x=>x.k==='fig'&&x.to.includes(name)),ck=NODES.filter(x=>x.k==='chk'&&x.to.includes(name)),rl=NODES.filter(x=>x.k==='rel'&&x.to.includes(name));let h='';
 if(fg.length)h+=`<h4>People involved</h4><div class="chips">${fg.map(x=>`<button class="jump fig" data-n="${x.n}">${x.n}</button>`).join('')}</div>`;
 if(ls.length)h+=`<h4>Connected theories</h4><ul class="cx">${ls.map(l=>{const o=l[0]===name?l[1]:l[0],ty=LT[l[2]];return`<li><button class="jump" data-t="${o}">${o}</button> <span class="lt" style="color:${ty.c}">${ty.n}</span><br>${l[3]}</li>`}).join('')}</ul>`;
 if(rl.length)h+=`<h4>Related faith traditions</h4><div class="chips">${rl.map(x=>`<button class="jump rel" data-n="${x.n}">${x.n}</button>`).join('')}</div>`;
 if(ck.length)h+=`<h4>Who checked it</h4><div class="chips">${ck.map(x=>`<button class="jump chk" data-n="${x.n}">${x.n}</button>`).join('')}</div>`;
 if(!h)h='<h4>Connections</h4><p style="color:var(--dim)">No strong links to other theories on this map.</p>';return h}
function showNode(j){const x=NODES[j],fig=x.k==='fig';if(x.k==='rel')return showFaith(j);
 card.classList.add('open');card.innerHTML=`<button class="x" type="button" aria-label="Close case file">×</button><div class="meta"><span style="color:${fig?'#ffd76a':'#7fd8ff'};font-weight:600">${fig?'Person behind the idea':'Evidence checker'}</span><span>· ${x.w}</span></div><button class="share" type="button">Copy link</button><h3>${x.n}</h3><p>${x.d}</p>
 <h4>${fig?'Ideas they proposed or spread':'Theories this evidence tests'}</h4><ul class="cx">${x.to.map(n=>{const t=T[TI[n]];return`<li><button class="jump" data-t="${n}">${n}</button> <span class="pill" style="color:${VOF(t).c}">${VOF(t).n}</span></li>`}).join('')}</ul>
 <div class="try">${fig?'Follow the strings: tracing a claim back to the person who first made it often explains more than the claim itself.':'These are observations anyone can look up or repeat.'}</div>`;card.scrollTop=0}
function showFaith(j){const x=NODES[j];
 card.classList.add('open');card.innerHTML=`<button class="x" type="button" aria-label="Close case file">×</button><div class="meta"><span style="color:#f6e7b8;font-weight:600">Faith and the cosmos</span><span>· ${x.w}</span></div><button class="share" type="button">Copy link</button><h3>${x.n}</h3><span class="pill" style="color:#f6e7b8">Not rated</span>
 <h4>How it pictures the universe</h4><p>${x.d}</p>${x.more?`<ul>${x.more.map(e=>`<li>${e}</li>`).join('')}</ul>`:''}
 <h4>Linked pieces on the map</h4><ul class="cx">${x.to.map(n=>{const t=T[TI[n]];return`<li><button class="jump" data-t="${n}">${n}</button> <span class="pill" style="color:${VOF(t).c}">${VOF(t).n}</span></li>`}).join('')}</ul>
 <div class="try">Faith traditions sit outside the rings on purpose. They are beliefs to understand, not claims to test. The strings show which theories, myths and legends borrow from or echo this tradition.</div>${x.src?`<h4>Sources</h4><ul class="srcs">${x.src.map(s=>`<li><a href="${s.u}" target="_blank" rel="noopener">${s.t}</a></li>`).join('')}</ul>`:''}`;card.scrollTop=0}
function showTrail(k){const tr=TRAILS[k];
 card.classList.add('open');card.innerHTML=`<button class="x" type="button" aria-label="Close case file">×</button><div class="meta"><span style="color:var(--amber);font-weight:600">Investigation trail</span><span>· ${tr.steps.length} steps</span></div><button class="share" type="button">Copy link</button><h3>${tr.n}</h3><button class="tourplay" type="button" data-k="${k}">&#9654; Play as a tour</button><p style="color:var(--dim)">${tr.d}</p>
 <ol class="steps">${tr.steps.map((s,i)=>{let why='';for(let j=i-1;j>=0&&!why;j--)why=relate(tr.steps[j],s);const isT=TI[s]!=null,c=isT?'':NODES[NI[s]].k;
  return`<li><button class="jump ${c}" ${isT?`data-t="${s}"`:`data-n="${s}"`}>${s}</button>${why?`<br>${why}`:''}</li>`}).join('')}</ol>
 <div class="try">Click any step to open its case file. Press Escape to clear the trail.</div>`;card.scrollTop=0}

function thumb(t){if(!t.m)return'';const im=t.m.find(x=>x.t==='img');if(im)return`<img class="th" loading="lazy" src="${im.s}" alt="" onerror="this.style.visibility='hidden'">`;const sv=t.m.find(x=>x.t==='svg');return sv?`<div class="th">${ART[sv.k]||''}</div>`:''}
const ctl=document.getElementById('ctl'),shown=CATS.map(()=>true);
ctl.innerHTML=CATS.map((c,i)=>`<button data-c="${i}" aria-pressed="true"><i style="background:${c.c}"></i>${c.n}</button>`).join('');
const ringOn=V.map(()=>true);document.getElementById('ringf').innerHTML=V.map((v,k)=>`<button data-r="${k}" aria-pressed="true" style="color:${v.c}">${v.n}</button>`).join('');
document.getElementById('legend').innerHTML=[...V,REAL].map(v=>`<div><b style="color:${v.c}">${v.n}</b>${v.d}</div>`).join('');
const grid=document.getElementById('grid');
grid.innerHTML=T.map((t,i)=>`<button class="t" data-i="${i}"><span class="frame">${thumb(t)||'<div class="th"></div>'}<span class="vbadge" style="--bc:${VOF(t).c}">${VOF(t).n}</span></span><h3><span class="no">[${String(i+1).padStart(2,'0')}]</span> ${t.n}</h3><span class="tmeta"><span style="color:${CATS[t.c].c}">${CATS[t.c].n}</span> · <span style="color:${VOF(t).c}">${VOF(t).n}</span> · ${ncount(t.n)} links</span><p>${t.claim}</p></button>`).join('');

const card=document.getElementById('card'),stage=document.getElementById('stage');
function media(t){if(!t.m)return'';return'<div class="media">'+t.m.map(x=>x.t==='svg'?`<figure class="ill">${ART[x.k]||''}<figcaption>${x.c}</figcaption></figure>`:x.t==='vid'
 ?`<figure><video controls preload="none" playsinline poster="${x.p}" src="${x.s}"></video><figcaption>${x.c}${nasa(x.s)}</figcaption></figure>`
 :`<figure><a href="${x.s}" target="_blank" rel="noopener"><img loading="lazy" src="${x.s}" alt="${x.c.split('. Credit')[0]}" onerror="this.closest('figure').remove()"></a><figcaption>${x.c}${nasa(x.s)}</figcaption></figure>`).join('')+'</div>'}
function nasa(u){const m=/images-assets\.nasa\.gov\/(?:image|video)\/([^/]+)\//.exec(u||'');return m?` <a href="https://images.nasa.gov/details/${m[1]}" target="_blank" rel="noopener">Source</a>`:''}
function show(i){const t=T[i],c=CATS[t.c],v=VOF(t);window.__markRead&&window.__markRead(t.n);
 card.classList.add('open');card.innerHTML=`<button class="x" type="button" aria-label="Close case file">×</button><div class="meta"><span style="color:${c.c};font-weight:600">${c.n}</span><span>· ${t.w}</span></div><button class="share" type="button">Copy link</button>
 <h3>${t.n}</h3><span class="pill" style="color:${v.c}">${v.n}</span>${media(t)}
 <h4>The claim</h4><p>${t.claim}</p>
 <h4>What the evidence shows</h4><ul>${t.ev.map(e=>`<li>${e}</li>`).join('')}</ul>
 <div class="try">${t.test}</div>${t.note?`<div class="note">${t.note}</div>`:''}${conns(t.n)}${t.src?`<h4>Sources</h4><ul class="srcs">${t.src.map(x=>`<li><a href="${x.u}"${x.u.startsWith('http')?' target="_blank" rel="noopener"':''}>${x.t}</a></li>`).join('')}</ul>`:''}`;card.scrollTop=0}
function intro(){card.classList.remove('open');card.innerHTML=`<div class="meta">${T.length} theories · ${CATS.length} themes · 4 rings</div><h3>How to read the map</h3>
 <p style="color:var(--dim)">Pieces closer to the centre are better supported by evidence. Inner rings hold real open questions; the outer ring holds claims that have failed checks you can repeat yourself.</p>
 <h4>Rings, inside out</h4><ul>${V.map(v=>`<li><b style="color:${v.c}">${v.n}</b>: ${v.d}</li>`).join('')}</ul>
 <h4>Investigation strings</h4><ul><li>Coloured strings link theories that feed, borrow from or get confused with each other.</li><li><b style="color:#ffd76a">Gold diamonds above</b> are the people who proposed or spread an idea. Their names appear when you open a case or zoom in.</li><li><b style="color:#7fd8ff">Blue boxes below</b> are the sources that checked it.</li><li><b style="color:#f6e7b8">Cream rings around the edge</b> are faith traditions. They are not rated: they show how each faith pictures the universe and which pieces borrow from it.</li></ul>
 <div class="try">Click any label to open its case file, or follow one of the trails under the map.</div>`}
intro();
{const b=document.getElementById('boot');window.__booted=()=>{if(b&&!b.classList.contains('done')){b.classList.add('done');setTimeout(()=>b.remove(),900)}};if(!window.THREE)window.__booted();setTimeout(window.__booted,6000)}

let go=i=>show(i),goNode=j=>showNode(j),goTrail=k=>showTrail(k);
window.__cardIntro=()=>{intro();card.scrollTop=0};
grid.addEventListener('click',ev=>{const b=ev.target.closest('.t');if(!b)return;if(window.openCasePage)window.openCasePage(+b.dataset.i);else{go(+b.dataset.i);scrollTo({top:0,behavior:'smooth'})}});
card.addEventListener('click',ev=>{if(ev.target.closest('.x')){resetFn();return}
 const sh=ev.target.closest('.share');if(sh){const u=location.href,done=()=>{sh.textContent='Link copied';setTimeout(()=>sh.textContent='Copy link',1800)};
  if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(u).then(done,()=>prompt('Copy this link:',u));else prompt('Copy this link:',u);return}const b=ev.target.closest('.jump');if(!b)return;if(b.dataset.t!=null&&TI[b.dataset.t]!=null)go(TI[b.dataset.t]);else if(b.dataset.n!=null&&NI[b.dataset.n]!=null)goNode(NI[b.dataset.n])});
const trSel=document.getElementById('trailSel');
trSel.insertAdjacentHTML('beforeend',TRAILS.map((t,k)=>`<option value="${k}">${t.n} · ${t.steps.length} steps</option>`).join(''));
let resetFn=()=>intro();
trSel.addEventListener('change',()=>{if(trSel.value==='')resetFn();else goTrail(+trSel.value)});
document.getElementById('resetBtn').addEventListener('click',()=>resetFn());
/* search */
const qIn=document.getElementById('q'),qList=document.getElementById('qlist');
qList.innerHTML=[...T.map(t=>t.n),...NODES.map(x=>x.n)].map(n=>`<option value="${n.replace(/"/g,'&quot;')}">`).join('');
function runSearch(){const v=qIn.value.trim().toLowerCase();if(!v)return;
 const all=[...T.map((t,i)=>({n:t.n,f:()=>go(i)})),...NODES.map((x,j)=>({n:x.n,f:()=>goNode(j)}))];
 const hit=all.find(a=>a.n.toLowerCase()===v)||all.find(a=>a.n.toLowerCase().startsWith(v))||all.find(a=>a.n.toLowerCase().includes(v));
 if(hit){hit.f();qIn.blur();if(scrollY>40)scrollTo({top:0,behavior:'smooth'})}}
qIn.addEventListener('change',runSearch);qIn.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();runSearch()}});
addEventListener('keydown',e=>{if(e.key==='/'&&document.activeElement.tagName!=='INPUT'){e.preventDefault();qIn.focus()}});
/* stats */
document.getElementById('stats').innerHTML=[[T.length,'theories'],[NODES.filter(x=>x.k==='fig').length,'people'],[NODES.filter(x=>x.k==='chk').length,'checkers'],[NODES.filter(x=>x.k==='rel').length,'faiths'],[LINKS.length,'connections'],[TRAILS.length,'trails']].map(([n,l])=>`<div><b>${n}</b><span>${l}</span></div>`).join('');
/* panel toggle */
let relayout=()=>{};
{const app=document.getElementById('app'),pt=document.getElementById('ptog'),lab=pt.querySelector('span');
 const set=h=>{app.classList.toggle('clean',h);pt.setAttribute('aria-pressed',h);lab.textContent=h?'Show panels':'Hide panels';pt.setAttribute('aria-label',h?'Show panels':'Hide panels');setTimeout(relayout,20);setTimeout(()=>window.__refit&&window.__refit(),30)};
 pt.addEventListener('click',()=>set(!app.classList.contains('clean')));
 addEventListener('keydown',e=>{if((e.key==='h'||e.key==='H')&&!/INPUT|SELECT|TEXTAREA/.test(document.activeElement.tagName)&&!e.ctrlKey&&!e.metaKey){e.preventDefault();set(!app.classList.contains('clean'))}});
 window.__showPanels=()=>{if(app.classList.contains('clean'))set(false)}}
/* HUD counters */
{const cu=(id,n)=>{const el=document.getElementById(id);if(!el)return;let t0=null;const step=ts=>{t0??=ts;const k=Math.min(1,(ts-t0)/1200);el.textContent=Math.round(n*(1-Math.pow(1-k,3)));if(k<1)requestAnimationFrame(step)};requestAnimationFrame(step)};
 cu('hsT',T.length);cu('hsL',LINKS.length);cu('hsD',T.filter(t=>t.v===3).length);cu('hsP',NODES.filter(x=>x.k==='fig').length);cu('hsC',NODES.filter(x=>x.k==='chk').length);document.getElementById('caseCount').textContent=T.length}
/* sidebar drawer (mobile) */
{const side=document.getElementById('side'),sb=document.getElementById('sideBtn'),sx=document.getElementById('sideX');
 const set=o=>{side.classList.toggle('open',o);sb.setAttribute('aria-expanded',o)};
 sb.addEventListener('click',()=>set(!side.classList.contains('open')));sx.addEventListener('click',()=>set(false));
 window.__closeSide=()=>{if(innerWidth<=900)set(false)}}
/* welcome dialog */
{const wd=document.getElementById('welcome'),go=document.getElementById('wgo');let seen=false;try{seen=localStorage.getItem('uvc-welcome')==='1'}catch(e){}
 const close=()=>{wd.hidden=true;try{localStorage.setItem('uvc-welcome','1')}catch(e){}};
 if(!seen){wd.hidden=false;setTimeout(()=>{go.focus({preventScroll:true});wd.querySelector('.wbox').scrollTop=0},50)}
 go.addEventListener('click',close);document.getElementById('wclose').addEventListener('click',close);wd.addEventListener('click',e=>{if(e.target===wd)close()});addEventListener('keydown',e=>{if(e.key==='Escape'&&!wd.hidden)close()})}
/* tip */
const tip=document.getElementById('tip');const hideTip=()=>tip.classList.add('gone');tip.querySelector('button').onclick=hideTip;
/* list filter */
let gv=-1;const gq=document.getElementById('gq'),gvEl=document.getElementById('gv'),gc=document.getElementById('gcount');
gvEl.innerHTML=`<button data-v="-1" aria-pressed="true">All</button>`+V.map((v,k)=>`<button data-v="${k}" aria-pressed="false" style="color:${v.c}">${v.n}</button>`).join('')+`<button data-v="r" aria-pressed="false" style="color:${REAL.c}">${REAL.n}</button>`;
function filterGrid(){const q=gq.value.trim().toLowerCase();let n=0;grid.querySelectorAll('.t').forEach(b=>{const t=T[+b.dataset.i];const ok=(gv===-1||(gv==='r'?!!t.real:(!t.real&&t.v===gv)))&&(!q||(t.n+' '+t.claim).toLowerCase().includes(q));b.hidden=!ok;if(ok)n++});gc.textContent=`${n} of ${T.length}`}
gq.addEventListener('input',filterGrid);gvEl.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;gv=b.dataset.v==='r'?'r':+b.dataset.v;gvEl.querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',x===b));filterGrid()});filterGrid();
document.getElementById('lg2').innerHTML=Object.values(LT).map(x=>`<span><i style="background:${x.c}"></i>${x.n}</span>`).join('')+
 `<span><i style="background:#ffd76a"></i>Proposed or spread by</span><span><i style="background:#7fd8ff"></i>Checked by</span><span><i style="background:#f6e7b8"></i>In the cosmology of</span>`+
 `<label><input type="checkbox" id="lyL" checked> Theory strings</label><label><input type="checkbox" id="lyF" checked> People</label><label><input type="checkbox" id="lyC" checked> Checkers</label><label><input type="checkbox" id="lyR" checked> Faiths</label>`;
const pressTrail=k=>{trSel.value=k<0?'':String(k)};

/* connection finder: shortest chain between any two pieces */
const ADJ={};const addE=(a,b)=>{(ADJ[a]??=new Set()).add(b);(ADJ[b]??=new Set()).add(a)};
LINKS.forEach(l=>addE(l[0],l[1]));NODES.forEach(x=>x.to.forEach(n=>addE(x.n,n)));
function findPath(a,b){if(!ADJ[a]||!ADJ[b])return null;if(a===b)return[a];const prev={[a]:null},q=[a];
 while(q.length){const v=q.shift();for(const w of ADJ[v]){if(w in prev)continue;prev[w]=v;if(w===b){const p=[b];let c=v;while(c!=null){p.unshift(c);c=prev[c]}return p}q.push(w)}}return null}
function resolveName(v){v=(v||'').trim().toLowerCase();if(!v)return null;const all=[...T.map(t=>t.n),...NODES.map(x=>x.n)];
 return all.find(n=>n.toLowerCase()===v)||all.find(n=>n.toLowerCase().startsWith(v))||all.find(n=>n.toLowerCase().includes(v))||null}
function showPath(steps){const a=steps[0],b=steps[steps.length-1];
 card.classList.add('open');card.innerHTML=`<button class="x" type="button" aria-label="Close case file">×</button><div class="meta"><span style="color:var(--teal);font-weight:600">Connection found</span><span>· ${steps.length-1} step${steps.length>2?'s':''}</span></div>${'<button class="share" type="button">Copy link</button>'}<h3>${a} → ${b}</h3>
 <ol class="steps">${steps.map((s,i)=>{const why=i?relate(steps[i-1],s):'';const isT=TI[s]!=null,c=isT?'':NODES[NI[s]].k;
  return`<li><button class="jump ${c}" ${isT?`data-t="${s}"`:`data-n="${s}"`}>${s}</button>${why?`<br>${why}`:''}</li>`}).join('')}</ol>
 <div class="try">Every piece on this map connects to every other. This is the shortest chain of strings between these two. Click any step to open its case file.</div>`;card.scrollTop=0}
let goPath=steps=>showPath(steps);
function noPath(msg){card.classList.add('open');card.innerHTML=`<button class="x" type="button" aria-label="Close">×</button><h3>Connection finder</h3><p style="color:var(--dim)">${msg}</p>`}
{const A=document.getElementById('cfA'),B=document.getElementById('cfB');
 const run=()=>{const a=resolveName(A.value),b=resolveName(B.value);if(!a||!b){noPath('Type or pick two pieces from the list, for example "Bakunawa" and "Area 51".');return}
  A.value=a;B.value=b;const p=findPath(a,b);if(!p){noPath('These two are not connected yet.');return}goPath(p);if(scrollY>40)scrollTo({top:0,behavior:'smooth'})};
 document.getElementById('cfGo').addEventListener('click',run);[A,B].forEach(el=>el.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();run()}}));
 document.getElementById('cfRand').addEventListener('click',()=>{let a,b,p;for(let k=0;k<20;k++){a=T[Math.floor(Math.random()*T.length)].n;b=T[Math.floor(Math.random()*T.length)].n;if(a===b)continue;p=findPath(a,b);if(p&&p.length>=4)break}A.value=a;B.value=b;run()})}


/* While orbiting the 3D view, block text selection on the whole page so a drag never highlights anything */
(function(){var s=document.getElementById('stage');if(!s)return;
function off(){document.body.classList.remove('nosel')}
s.addEventListener('pointerdown',function(){document.body.classList.add('nosel');var g=window.getSelection&&window.getSelection();if(g&&g.removeAllRanges)g.removeAllRanges()});
window.addEventListener('pointerup',off);window.addEventListener('pointercancel',off);window.addEventListener('blur',off);
s.addEventListener('dblclick',function(){var g=window.getSelection&&window.getSelection();if(g&&g.removeAllRanges)g.removeAllRanges()});
})();
