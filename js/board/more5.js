/* More features, batch 5:
   - World map view: a flat map with a pin where each case comes from (data/places.js, data/world.js)
   - Quiz leaderboard (needs supabase/leaderboard.sql)
   - "Myth or fact?" quick game
   - Embed a case on another website (embed.html)
   - Whole-site book to print or save as PDF (book.html)
   - Classroom mode: bigger text and discussion questions on case pages */
(function(){
const esc=s=>String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/"/g,'&quot;');
const slug=s=>s.normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase().replace(/&/g,' and ').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
const root=document.documentElement;const cp=document.getElementById('casepage');
const IX={};T.forEach((t,i)=>{IX[t.n]=i});
const base=()=>location.href.split('#')[0].replace(/[^/]*$/,'');
const acct=()=>window.__acct?window.__acct():{sb:null,user:null};
const curCase=()=>{const c=window.__cpCur&&window.__cpCur();return c&&c[0]==='t'?T[c[1]]:null};
function overlay(cls,label){const el=document.createElement('div');el.className='qz xp '+cls;el.hidden=true;el.setAttribute('role','dialog');el.setAttribute('aria-modal','true');el.setAttribute('aria-label',label);
 el.innerHTML=`<div class="qz-box xp-box"><div class="qz-top"><span class="qz-pos">${label}</span><button class="qz-x" type="button" aria-label="Close">&times;</button></div><div class="ov-body"></div></div>`;
 document.body.appendChild(el);let last=null,wasLocked=false;
 const close=()=>{el.hidden=true;if(!wasLocked)root.classList.remove('cp-lock');if(last&&last.focus)last.focus({preventScroll:true})};
 const open=()=>{last=document.activeElement;wasLocked=root.classList.contains('cp-lock');el.hidden=false;root.classList.add('cp-lock');el.querySelector('.qz-box').scrollTop=0;el.querySelector('.qz-x').focus({preventScroll:true})};
 el.addEventListener('click',e=>{if(e.target===el||e.target.closest('.qz-x'))close()});
 el.addEventListener('keydown',e=>{if(e.key==='Escape'){e.stopPropagation();close()}});
 return {el,body:el.querySelector('.ov-body'),open,close}}
const on=(id,f)=>{const b=document.getElementById(id);if(b)b.addEventListener('click',f)};
const openCase=i=>{window.openCasePage&&window.openCasePage(i)};

/* ---------- World map ---------- */
const wm=overlay('wm','World map');let wmRing=-1,wmDrawn=false;
function drawMap(){const P=typeof PLACES!=='undefined'?PLACES:{},land=typeof WORLD_LAND!=='undefined'?WORLD_LAND:'';
 const pins=Object.entries(P).filter(([n])=>IX[n]!==undefined).map(([n,[la,lo,pl]])=>({n,pl,i:IX[n],x:(lo+180)/360*1000,y:(90-la)/180*500,v:VOF(T[IX[n]])}));
 const rings=[...new Map(pins.map(p=>[p.v.n,p.v])).values()];
 wm.body.innerHTML=`<p class="wm-intro">${pins.length} cases tied to a real place. Tap a pin to see the case.</p>
 <div class="wm-tabs" role="group" aria-label="Filter by rating"><button type="button" data-r="-1" aria-pressed="true">All</button>${rings.map(v=>`<button type="button" data-r="${esc(v.n)}" aria-pressed="false" style="--rc:${v.c}"><i style="background:${v.c}"></i>${esc(v.n)}</button>`).join('')}</div>
 <div class="wm-wrap"><svg class="wm-svg" viewBox="0 0 1000 500" role="img" aria-label="World map with case locations"><rect width="1000" height="500" class="wm-sea"/>${[...Array(11)].map((_,k)=>`<path d="M${k*100} 0V500" class="wm-grid"/>`).join('')}${[...Array(5)].map((_,k)=>`<path d="M0 ${k*100+50}H1000" class="wm-grid"/>`).join('')}<path d="${land}" class="wm-land"/>
 ${pins.map(p=>`<g class="wm-pin" data-i="${p.i}" data-r="${esc(p.v.n)}" transform="translate(${p.x.toFixed(1)},${p.y.toFixed(1)})" tabindex="0" role="button" aria-label="${esc(p.n)}, ${esc(p.pl)}"><circle r="9" class="wm-hit"/><circle r="4.2" fill="${p.v.c}" class="wm-dot"/></g>`).join('')}</svg>
 <div class="wm-pop" hidden></div></div>
 <ul class="wm-list"></ul>`;
 const pop=wm.body.querySelector('.wm-pop'),wrap=wm.body.querySelector('.wm-wrap'),list=wm.body.querySelector('.wm-list');
 const show=g=>{const i=+g.dataset.i,t=T[i],pl=P[t.n][2],v=VOF(t);
  pop.innerHTML=`<span class="wm-pl">${esc(pl)}</span><b>${esc(t.n)}</b><span class="wm-rg" style="color:${v.c}">${esc(v.n)}</span><button type="button" class="wm-go" data-i="${i}">Open case</button>`;
  pop.hidden=false;const r=g.getBoundingClientRect(),w=wrap.getBoundingClientRect();
  let x=r.left-w.left+wrap.scrollLeft+r.width/2,y=r.top-w.top+r.height/2;pop.style.left=Math.max(8,Math.min(wrap.scrollWidth-228,x-110))+'px';pop.style.top=(y>150?y-pop.offsetHeight-12:y+14)+'px'};
 wm.body.querySelectorAll('.wm-pin').forEach(g=>{g.addEventListener('click',e=>{e.stopPropagation();show(g)});g.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();show(g)}})});
 wrap.addEventListener('click',e=>{const b=e.target.closest('.wm-go');if(b){wm.close();openCase(+b.dataset.i);return}if(!e.target.closest('.wm-pop'))pop.hidden=true});
 const filt=()=>{let shown=[];wm.body.querySelectorAll('.wm-pin').forEach(g=>{const ok=wmRing===-1||g.dataset.r===wmRing;g.style.display=ok?'':'none';if(ok)shown.push(+g.dataset.i)});pop.hidden=true;
  list.innerHTML=shown.sort((a,b)=>P[T[a].n][2].localeCompare(P[T[b].n][2])).map(i=>`<li><button type="button" data-i="${i}"><span>${esc(P[T[i].n][2])}</span>${esc(T[i].n)}</button></li>`).join('')};
 list.addEventListener('click',e=>{const b=e.target.closest('button');if(b){wm.close();openCase(+b.dataset.i)}});
 wm.body.querySelectorAll('.wm-tabs button').forEach(b=>b.onclick=()=>{wmRing=b.dataset.r==='-1'?-1:b.dataset.r;wm.body.querySelectorAll('.wm-tabs button').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));filt()});
 filt();wmDrawn=true}
window.openWorldMap=()=>{if(!wmDrawn)drawMap();wm.open()};
on('worldgo',window.openWorldMap);

/* ---------- Quiz leaderboard ---------- */
const lb=overlay('lb','Quiz leaderboard');
const firstName=u=>{const m=(u&&u.user_metadata)||{};const n=(m.full_name||m.name||m.user_name||'').trim().split(/\s+/)[0];return (n||'Reader').slice(0,40)};
async function drawLb(){const {sb,user}=acct();const b=lb.body;const best=+(localStorage.getItem('cj-quizbest')||0);
 if(!sb){b.innerHTML='<p class="bl-note">The leaderboard needs sign-in, which is not available right now.</p>';return}
 b.innerHTML='<p class="bl-note">Loading scores…</p>';
 let rows=[],err=null;try{const r=await sb.from('quiz_scores').select('user_id,display_name,best,updated_at').order('best',{ascending:false}).order('updated_at',{ascending:true}).limit(20);rows=r.data||[];err=r.error}catch(e){err=e}
 if(err){b.innerHTML=`<p class="bl-note">Could not load the leaderboard${err.message?': '+esc(err.message):''}.</p>`;return}
 const mine=user&&rows.find(r=>r.user_id===user.id);
 b.innerHTML=`<p class="bl-intro">Best scores out of 10 from the quiz. Only first names are shown, and only for people who choose to post.</p>
 ${rows.length?`<ol class="lb-list">${rows.map((r,k)=>`<li class="${user&&r.user_id===user.id?'me':''}"><span class="lb-rank">${k+1}</span><span class="lb-name">${esc(r.display_name)}</span><span class="lb-score">${r.best}<small>/10</small></span></li>`).join('')}</ol>`:'<p class="bl-note">No scores yet. Be the first.</p>'}
 <div class="lb-me">${user?(best?`<p>Your best score on this device: <b>${best}/10</b>${mine?` · on the board: <b>${mine.best}/10</b>`:''}</p><div class="lb-acts"><button type="button" class="lb-post">${mine?'Update my score':'Post my score as '+esc(firstName(user))}</button>${mine?'<button type="button" class="lb-del">Remove me</button>':''}</div>`:`<p>Take the quiz first, then post your best score here.</p><div class="lb-acts"><button type="button" class="lb-quiz">Take the quiz</button></div>`)
  :`<p>Sign in to post your best score.</p><div class="lb-acts"><button type="button" class="lb-in">Sign in</button></div>`}</div>`;
 const q=s=>b.querySelector(s);
 if(q('.lb-post'))q('.lb-post').onclick=async()=>{const r=await sb.from('quiz_scores').upsert({user_id:user.id,display_name:firstName(user),best:Math.max(best,mine?mine.best:0),updated_at:new Date().toISOString()},{onConflict:'user_id'});if(r.error)alert('Could not post: '+r.error.message);drawLb()};
 if(q('.lb-del'))q('.lb-del').onclick=async()=>{await sb.from('quiz_scores').delete().eq('user_id',user.id);drawLb()};
 if(q('.lb-in'))q('.lb-in').onclick=()=>{lb.close();window.__signIn&&window.__signIn('Sign in to post your quiz score.')};
 if(q('.lb-quiz'))q('.lb-quiz').onclick=()=>{lb.close();const qb=document.getElementById('quizgo');qb&&qb.click()}}
window.openLeaderboard=()=>{lb.open();drawLb()};
on('lbgo',window.openLeaderboard);

/* ---------- Myth or fact? ---------- */
const mf=overlay('mf','Myth or fact?');let deck=[],pos=0,score=0,streak=0,answered=false;
const isFact=t=>!!t.real;
function newDeck(){const facts=T.map((t,i)=>i).filter(i=>T[i].real),myths=T.map((t,i)=>i).filter(i=>!T[i].real&&T[i].v>=2);
 const sh=a=>{for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
 const f=sh(facts).slice(0,4),m=sh(myths).slice(0,8);deck=sh(f.concat(m));pos=0;score=0;streak=0}
function card(){const b=mf.body;
 if(pos>=deck.length){const best=Math.max(score,+(localStorage.getItem('cj-mofbest')||0));try{localStorage.setItem('cj-mofbest',best)}catch(e){}
  b.innerHTML=`<div class="mf-end"><p class="mf-big">${score} / ${deck.length}</p><p>${score>=deck.length-1?'Excellent judgement!':score>=deck.length*.7?'A sharp eye for evidence.':'Some of these fool almost everyone. The case files explain why.'}</p><p class="bl-note">Your best: ${best} / ${deck.length}</p><div class="lb-acts"><button type="button" class="mf-again">Play again</button></div></div>`;
  b.querySelector('.mf-again').onclick=()=>{newDeck();card()};return}
 const t=T[deck[pos]];answered=false;
 b.innerHTML=`<div class="mf-top"><span>Card ${pos+1} of ${deck.length}</span><span>Score ${score}${streak>1?` · streak ${streak}`:''}</span></div>
 <div class="mf-card" tabindex="-1"><span class="mf-k">${esc(CATS[t.c].n)}</span><p class="mf-claim">${esc(t.n)}</p><p class="mf-hint">Swipe left for myth, right for fact, or use the buttons.</p><div class="mf-res" hidden></div></div>
 <div class="mf-btns"><button type="button" class="mf-b mf-myth" data-a="0">✗ Myth</button><button type="button" class="mf-b mf-fact" data-a="1">✓ Fact</button></div>`;
 b.querySelectorAll('.mf-b').forEach(x=>x.onclick=()=>answer(+x.dataset.a));
 const c=b.querySelector('.mf-card');let sx=null,dx=0;
 c.addEventListener('pointerdown',e=>{if(answered)return;sx=e.clientX;dx=0;c.setPointerCapture(e.pointerId)});
 c.addEventListener('pointermove',e=>{if(sx===null)return;dx=e.clientX-sx;c.style.transform=`translateX(${dx}px) rotate(${dx/20}deg)`;c.classList.toggle('lean-fact',dx>40);c.classList.toggle('lean-myth',dx<-40)});
 const end=()=>{if(sx===null)return;sx=null;c.style.transform='';c.classList.remove('lean-fact','lean-myth');if(Math.abs(dx)>80)answer(dx>0?1:0)};
 c.addEventListener('pointerup',end);c.addEventListener('pointercancel',end)}
function answer(a){if(answered)return;answered=true;const i=deck[pos],t=T[i],right=(a===1)===isFact(t);if(right){score++;streak++}else streak=0;
 const v=VOF(t),r=mf.body.querySelector('.mf-res');const ev=(t.ev&&t.ev[0])||'';
 r.hidden=false;r.innerHTML=`<p class="mf-verdict ${right?'ok':'no'}">${right?'Correct!':'Not quite.'} It's ${isFact(t)?'a fact':'a myth'}.</p><p class="mf-ring" style="color:${v.c}">${esc(v.n)}</p><p>${esc(ev)}</p><div class="lb-acts"><button type="button" class="mf-next">${pos+1<deck.length?'Next card':'See my score'}</button><button type="button" class="mf-read" data-i="${i}">Read the case</button></div>`;
 mf.body.querySelector('.mf-card').classList.add(right?'is-ok':'is-no');mf.body.querySelectorAll('.mf-b').forEach(x=>x.disabled=true);
 r.querySelector('.mf-next').onclick=()=>{pos++;card()};r.querySelector('.mf-read').onclick=()=>{mf.close();openCase(i)};r.querySelector('.mf-next').focus()}
window.openMythOrFact=()=>{newDeck();card();mf.open()};
on('mofgo',window.openMythOrFact);
mf.el.addEventListener('keydown',e=>{if(e.target.matches('input,textarea'))return;if(!answered&&(e.key==='ArrowLeft'||e.key==='ArrowRight')){e.preventDefault();answer(e.key==='ArrowRight'?1:0)}});

/* ---------- Book (PDF) ---------- */
on('bookgo',()=>window.open(base()+'book.html','_blank','noopener'));

/* ---------- Embed a case ---------- */
const em=overlay('em','Embed this case');
function openEmbed(t){const url=base()+'embed.html?c='+slug(t.n);
 const code=`<iframe src="${url}" title="${t.n.replace(/"/g,'&quot;')} (The Cosmic Jigsaw)" width="100%" height="460" style="border:0;border-radius:14px;max-width:560px" loading="lazy"></iframe>`;
 em.body.innerHTML=`<p class="bl-intro">Paste this code into a blog, class website or school page to show a card for <b>${esc(t.n)}</b> that links back here.</p>
 <textarea class="em-code" readonly rows="5">${esc(code)}</textarea><div class="lb-acts"><button type="button" class="em-copy">Copy code</button><a class="em-prev" href="${esc(url)}" target="_blank" rel="noopener">Preview</a></div><p class="bl-note em-ok" hidden>Copied.</p>`;
 em.body.querySelector('.em-copy').onclick=async()=>{const ta=em.body.querySelector('.em-code');try{await navigator.clipboard.writeText(ta.value)}catch(e){ta.select();document.execCommand&&document.execCommand('copy')}em.body.querySelector('.em-ok').hidden=false};
 em.open()}

/* ---------- Classroom mode ---------- */
try{if(localStorage.getItem('cj-class')==='1')root.classList.add('classroom')}catch(e){}
const cb=document.getElementById('classgo');
const paintClass=()=>{const on=root.classList.contains('classroom');if(cb){cb.setAttribute('aria-pressed',String(on));cb.title=on?'Classroom mode is on: bigger text and discussion questions on case pages':'Bigger text and discussion questions, for teachers and classes'}};
if(cb)cb.addEventListener('click',()=>{const v=!root.classList.contains('classroom');root.classList.toggle('classroom',v);try{localStorage.setItem('cj-class',v?'1':'0')}catch(e){}paintClass();addParts(true)});
paintClass();
function questions(t){const q=['What is the strongest piece of evidence on this page, and why?','What evidence would change your mind about this claim?'];
 if(t.real)q.push('How was this confirmed, and who checked it?');else if(t.v===3)q.push('If the evidence is so clear, why do you think this idea still spreads?');
 else if(t.v===2)q.push('What real thing or event was misread here, and how did the story grow?');else if(t.v===1)q.push('Why is it hard or impossible to test this claim scientifically?');else q.push('What evidence is still missing, and how could someone look for it?');
 q.push('Who gains if people believe this claim? Who could be harmed?');return q}

/* ---------- case page additions: Embed button and discussion questions ---------- */
function addParts(force){if(!cp||cp.hidden)return;const t=curCase();if(!t)return;const acts=cp.querySelector('.cp-acts');
 if(acts&&!acts.querySelector('.cp-embed')){const b=document.createElement('button');b.type='button';b.className='cp-embed';b.textContent='Embed';const pr=acts.querySelector('.cp-print');acts.insertBefore(b,pr||null)}
 const old=cp.querySelector('.cq');if(force&&old)old.remove();
 if(root.classList.contains('classroom')&&!cp.querySelector('.cq')){const ev=cp.querySelector('.cp-ev');const anchor=ev?ev.closest('section')||ev:null;
  const html=`<section class="cq"><h2>Discussion questions</h2><ol>${questions(t).map(x=>`<li>${esc(x)}</li>`).join('')}</ol></section>`;
  if(anchor&&anchor.parentNode)anchor.insertAdjacentHTML('afterend',html);else{const m=cp.querySelector('.cp-main');m&&m.insertAdjacentHTML('beforeend',html)}}}
if(cp){new MutationObserver(()=>addParts(false)).observe(cp,{childList:true,subtree:true,attributes:true,attributeFilter:['hidden']})}
document.addEventListener('click',e=>{if(e.target.closest('.cp-embed')){const t=curCase();if(t)openEmbed(t)}});
})();
