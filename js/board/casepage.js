/* Full-page case view for the "Every piece at a glance" grid.
   Clicking a tile opens the whole case file as its own page, over the list,
   instead of scrolling up to the 3D map. Address: #view/<case-slug> */
(()=>{
const slug=s=>s.normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase().replace(/&/g,' and ').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
const bySlug={};T.forEach((t,i)=>bySlug[slug(t.n)]=['t',i]);NODES.forEach((x,j)=>{const k=slug(x.n);if(!bySlug[k])bySlug[k]=['n',j]});
const KIND={fig:['Person','#ffd76a'],chk:['Checker','#7fd8ff'],rel:['Faith tradition','#f6e7b8']};

const el=document.createElement('div');el.id='casepage';el.className='cp';el.hidden=true;
el.setAttribute('role','dialog');el.setAttribute('aria-modal','true');el.setAttribute('aria-label','Case file');
el.innerHTML=`<div class="cp-bar"><button class="cp-back" type="button">&larr; <span class="cp-long">All </span>cases</button>
<span class="cp-pos" aria-live="polite"></span>
<span class="cp-nav"><button class="cp-prev" type="button" aria-label="Previous case">&larr; Prev</button><button class="cp-next" type="button" aria-label="Next case">Next &rarr;</button></span>
<button class="cp-map" type="button"><span class="cp-long">Show on the </span>map</button></div>
<article class="cp-body"></article>`;
document.body.appendChild(el);
const body=el.querySelector('.cp-body'),pos=el.querySelector('.cp-pos'),nav=el.querySelector('.cp-nav'),mapBtn=el.querySelector('.cp-map');
let cur=null,pushed=false,lastTile=null;

const order=()=>[...document.querySelectorAll('#grid .t:not([hidden])')].map(b=>+b.dataset.i);
const lock=on=>{document.documentElement.classList.toggle('cp-lock',on)};

let lang=(()=>{try{return sessionStorage.getItem('cj-ui')==='tl'?'tl':'en'}catch(e){return 'en'}})();
/* Reading size for case pages, remembered on this device */
const SIZES=[.9,1,1.15,1.3,1.45];let SIZE=1;try{const r=localStorage.getItem('cj-size');if(r!==null&&+r>=0&&+r<SIZES.length)SIZE=+r}catch(e){}
function setSize(i){SIZE=Math.max(0,Math.min(SIZES.length-1,i));const b=el.querySelector('.cp-body');if(b)b.style.zoom=SIZES[SIZE];try{localStorage.setItem('cj-size',SIZE)}catch(e){}}
const FIND='<div class="cp-find"><label for="cpq">Jump to another case</label><input id="cpq" type="search" list="cpql" placeholder="Type a name" autocomplete="off"><datalist id="cpql"></datalist></div>';
const pageUrl=name=>location.href.split('#')[0]+'#view/'+slug(name);
function renderCase(i){const t=T[i],c=CATS[t.c],v=VOF(t),n=LINKS.filter(l=>l[0]===t.n||l[1]===t.n).length;
 const L=lang==='tl'&&t.tl?t.tl:null,tla=L?' lang="tl"':'';
 window.__markRead&&window.__markRead(t.n);
 window.__afterCase&&window.__afterCase(t);
 const acts=`<div class="cp-acts"><button class="cp-share" type="button">Share</button><button class="cp-star" type="button" aria-pressed="false">☆ Save</button><button class="cp-debate" type="button" aria-pressed="false">Debate view</button><button class="cp-card" type="button">Share image</button><button class="cp-print" type="button">Print / PDF</button><button class="cp-gloss" type="button">Glossary</button><button class="cp-cmp" type="button">Compare</button><span class="cp-size" role="group" aria-label="Text size"><button class="cp-sz" data-d="-1" type="button" aria-label="Smaller text">A&minus;</button><button class="cp-sz" data-d="1" type="button" aria-label="Larger text">A+</button></span>${t.tl?`<button class="cp-lang" type="button" aria-pressed="${!!L}">${L?'Read in English':'Basahin sa Filipino'}</button>`:''}</div>`+FIND;
 body.innerHTML=`<header class="cp-head"><div class="cp-kicker"><span style="color:${c.c}">${c.n}</span><span>${t.w}</span></div>
 <h1${tla}>${L?L.n:t.n}</h1>${L?`<p class="cp-orig">${t.n}</p>`:''}<div class="cp-tags"><span class="cp-pill" style="color:${v.c}">${v.n}</span><span class="cp-dim">${n} connection${n===1?'':'s'}</span></div>${window.__meter?window.__meter(t):''}${acts}</header>
 ${media(t)}
 <div class="cp-cols"><div class="cp-main">
 <h2>${L?'Ang sinasabi':'The claim'}</h2><p class="cp-claim"${tla}>${L?L.claim:t.claim}</p>${L?'<p class="cp-dim cp-note-tl">The evidence below is in English.</p>':''}
 <h2>What the evidence shows</h2><ul class="cp-ev">${t.ev.map((e,i)=>`<li>${e}${cites(t,i)}</li>`).join('')}</ul>
 <div class="try"><b>Try it yourself.</b> ${t.test}</div>${t.note?`<div class="note"><b>The takeaway.</b> ${t.note}</div>`:''}
 ${t.src?`<h2>Sources</h2>${t.ci?'<p class="src-note">Numbers in the text point to these sources.</p>':''}<ol class="srcs">${t.src.map((x,j)=>`<li id="cpsrc-${j+1}"><a href="${x.u}"${x.u.startsWith('http')?' target="_blank" rel="noopener"':''}>${x.t}</a></li>`).join('')}</ol>`:''}
 ${window.__readNext?window.__readNext(t):''}
 </div><aside class="cp-side">${conns(t.n)}</aside></div>`;
 mapBtn.hidden=false;
 const o=order(),k=o.indexOf(i);nav.hidden=k<0;
 if(k>=0){pos.textContent=`Case ${k+1} of ${o.length}`;el.querySelector('.cp-prev').disabled=k===0;el.querySelector('.cp-next').disabled=k===o.length-1}else pos.textContent='';
 document.title=t.n+' · The Cosmic Jigsaw'}

function renderNode(j){const x=NODES[j],[kn,kc]=KIND[x.k]||['Entry','#a3a1b8'];
 const cases=x.to.filter(n=>TI[n]!=null);
 body.innerHTML=`<header class="cp-head"><div class="cp-kicker"><span style="color:${kc}">${kn}</span>${x.w?`<span>${x.w}</span>`:''}</div><h1>${x.n}</h1><div class="cp-acts"><button class="cp-share" type="button">Share</button><button class="cp-print" type="button">Print / PDF</button><button class="cp-gloss" type="button">Glossary</button><span class="cp-size" role="group" aria-label="Text size"><button class="cp-sz" data-d="-1" type="button" aria-label="Smaller text">A&minus;</button><button class="cp-sz" data-d="1" type="button" aria-label="Larger text">A+</button></span></div>${FIND}</header>
 <div class="cp-cols"><div class="cp-main"><p class="cp-claim">${x.d||''}</p>
 <h2>${x.k==='chk'?'Cases they checked':x.k==='rel'?'Pieces that borrow from or echo it':'Cases they are linked to'}</h2>
 <ul class="cx">${cases.map(n=>`<li><button class="jump" data-t="${n}">${n}</button> <span class="cp-dim">${CATS[T[TI[n]].c].n} · ${VOF(T[TI[n]]).n}</span></li>`).join('')}</ul></div></div>`;
 nav.hidden=true;pos.textContent='';mapBtn.hidden=false;document.title=x.n+' · The Cosmic Jigsaw'}

let origin='cases';
const BACK={cases:'&larr; <span class="cp-long">All </span>cases',map:'&larr; Back<span class="cp-long"> to the map</span>'};
function open(kind,idx,{push=true,from}={}){
 if(el.hidden){lastTile=document.activeElement;el.hidden=false;lock(true);origin=from==='map'||(window.__view&&window.__view()!=='cases')?'map':'cases';el.querySelector('.cp-back').innerHTML=BACK[origin]}
 cur=[kind,idx];kind==='t'?renderCase(idx):renderNode(idx);setSize(SIZE);if(origin==='map')mapBtn.hidden=true;el.scrollTop=0;
 const h='#view/'+slug(kind==='t'?T[idx].n:NODES[idx].n);
 try{if(push){history.pushState({cp:1},'',h);pushed=true}else history.replaceState(history.state,'',h)}catch(e){}
 el.querySelector('.cp-back').focus({preventScroll:true})}

function close({fromHistory=false}={}){if(el.hidden)return;el.hidden=true;lock(false);cur=null;document.title='The Cosmic Jigsaw';
 /* Opened from the 3D map on a phone: going back must not reopen the half-screen card */
 if(origin==='map'&&window.__cardIntro){const fix=()=>window.__cardIntro();addEventListener('hashchange',fix,{once:true});setTimeout(()=>{removeEventListener('hashchange',fix);fix()},300);fix()}
 if(!fromHistory){if(pushed&&history.state&&history.state.cp){pushed=false;history.back();}else{try{history.replaceState(null,'',location.pathname+location.search)}catch(e){}}}
 pushed=false;if(lastTile&&lastTile.focus)lastTile.focus({preventScroll:true})}

function step(d){if(!cur||cur[0]!=='t')return;const o=order(),k=o.indexOf(cur[1]);if(k<0)return;const n=o[k+d];if(n!=null)open('t',n,{push:false})}

/* tile clicks open the page (ui.js calls window.openCasePage) */
window.openCasePage=(i,from)=>open('t',i,{from});
window.openNodePage=(j,from)=>open('n',j,{from});
window.__cpJump=(k,i)=>open(k,i,{push:false});
window.__cpCur=()=>cur;
/* in-text citations: small numbered links after each piece of evidence, pointing to the numbered sources */
function cites(t,i){const c=t.ci&&t.ci[i];if(!c||!c.length||!t.src)return'';return ' '+c.filter(j=>t.src[j]).map(j=>`<a class="cite" href="#cpsrc-${j+1}" data-src="${j+1}" title="${String(t.src[j].t).replace(/"/g,'&quot;')}">[${j+1}]</a>`).join('')}
window.__cites=cites;
el.addEventListener('click',ev=>{const a=ev.target.closest('a.cite');if(!a)return;ev.preventDefault();const li=el.querySelector('#cpsrc-'+a.dataset.src);if(!li)return;
 li.scrollIntoView({behavior:'smooth',block:'center'});li.classList.remove('flash');void li.offsetWidth;li.classList.add('flash')});
window.__setCaseLang=v=>{lang=v==='tl'?'tl':'en';
 /* redraw an open case so its title and claim switch language right away */
 if(!el.hidden&&cur&&cur[0]==='t'&&T[cur[1]].tl){const y=el.scrollTop;renderCase(cur[1]);setSize(SIZE);if(origin==='map')mapBtn.hidden=true;el.scrollTop=y}};

el.addEventListener('click',ev=>{
 if(ev.target.closest('.cp-back')){close();return}
 if(ev.target.closest('.cp-print')){window.print();return}
 if(ev.target.closest('.cp-gloss')){window.openGlossary&&window.openGlossary();return}
 if(ev.target.closest('.cp-cmp')&&cur&&cur[0]==='t'){window.openCompare&&window.openCompare(cur[1]);return}
 const sz=ev.target.closest('.cp-sz');if(sz){setSize(SIZE+(+sz.dataset.d));return}
 if(ev.target.closest('.cp-lang')){lang=lang==='tl'?'en':'tl';if(cur&&cur[0]==='t')renderCase(cur[1]);const b=el.querySelector('.cp-lang');if(b)b.focus({preventScroll:true});return}
 const sh=ev.target.closest('.cp-share');if(sh&&cur){const name=cur[0]==='t'?T[cur[1]].n:NODES[cur[1]].n,u=cur[0]==='t'&&window.__shareUrl?window.__shareUrl(name):pageUrl(name);
  const done=()=>{sh.textContent='Link copied';setTimeout(()=>{sh.textContent='Share'},1800)};
  if(navigator.share&&matchMedia('(pointer:coarse)').matches){navigator.share({title:name+' · The Cosmic Jigsaw',url:u}).catch(()=>{})}
  else if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(u).then(done,()=>prompt('Copy this link:',u))}else prompt('Copy this link:',u);return}
 if(ev.target.closest('.cp-prev')){step(-1);return}
 if(ev.target.closest('.cp-next')){step(1);return}
 if(ev.target.closest('.cp-map')){const c=cur,wasPushed=pushed;close();
  /* after closing, switch to the map page (wait for the history step back to finish first) */
  const toMap=()=>{if(window.__setView){if(location.hash==='#cases'||location.hash==='#about'){try{history.replaceState(history.state,'',location.pathname+location.search)}catch(e){}}window.__setView('map',{scroll:false})}};
  if(wasPushed){let done=false;const f=()=>{if(done)return;done=true;toMap()};addEventListener('hashchange',f,{once:true});setTimeout(f,350)}else toMap();
  setTimeout(()=>{if(c[0]==='t')go(c[1]);else goNode(c[1]);scrollTo({top:0,behavior:'smooth'})},wasPushed?400:60);return}
 const b=ev.target.closest('.jump');if(!b)return;
 /* Moving to a connected case replaces the current one, so a single Back closes the page completely */
 if(b.dataset.t!=null&&TI[b.dataset.t]!=null)open('t',TI[b.dataset.t],{push:false});
 else if(b.dataset.n!=null&&NI[b.dataset.n]!=null)open('n',NI[b.dataset.n],{push:false})});
addEventListener('keydown',ev=>{if(el.hidden)return;
 /* A glossary or quiz open on top handles its own keys */
 if([...document.querySelectorAll('.qz')].some(q=>!q.hidden))return;
 if(ev.key==='Escape'){ev.stopPropagation();close()}
 else if(ev.key==='ArrowLeft'&&!ev.target.closest('input,textarea'))step(-1);
 else if(ev.key==='ArrowRight'&&!ev.target.closest('input,textarea'))step(1)},true);

const fromHash=()=>{const h=decodeURIComponent(location.hash.slice(1));
 if(h.startsWith('view/')){const r=bySlug[h.slice(5)];if(r){open(r[0],r[1],{push:false});return true}}
 return false};
addEventListener('popstate',()=>{if(!fromHash())close({fromHistory:true})});
if(location.hash.startsWith('#view/')&&fromHash()){const w=document.getElementById('welcome');if(w)w.hidden=true}
})();

/* Jump box: suggestions for every case and person, opened on pick or Enter */
(function(){const names=[...T.map((t,i)=>['t',i,t.n]),...NODES.map((x,j)=>['n',j,x.n])];
 const fill=()=>{const dl=document.getElementById('cpql');if(dl&&!dl.childElementCount)dl.innerHTML=names.map(n=>`<option value="${n[2].replace(/"/g,'&quot;')}">`).join('')};
 const go=v=>{v=(v||'').trim().toLowerCase();if(!v)return false;let m=names.find(n=>n[2].toLowerCase()===v)||names.find(n=>n[2].toLowerCase().startsWith(v))||names.find(n=>n[2].toLowerCase().includes(v));
  if(!m)return false;window.__cpJump(m[0],m[1]);return true};
 const root=document.getElementById('casepage');
 root.addEventListener('focusin',e=>{if(e.target.id==='cpq')fill()});
 root.addEventListener('change',e=>{if(e.target.id==='cpq')go(e.target.value)});
 root.addEventListener('keydown',e=>{if(e.target.id==='cpq'){e.stopPropagation();if(e.key==='Enter'){e.preventDefault();if(!go(e.target.value)){e.target.setCustomValidity('No case found');e.target.reportValidity();setTimeout(()=>e.target.setCustomValidity(''),1500)}}}},true);
})();
