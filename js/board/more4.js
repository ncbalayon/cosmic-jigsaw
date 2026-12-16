/* More features, batch 4:
   - "Most believed" page built from the "Did you believe this?" votes
   - Read aloud on case pages, using the browser's own free voices
   - "Calm motion" switch for people who get motion sick (also follows the device's reduce-motion setting) */
(function(){
const esc=s=>String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/"/g,'&quot;');
const slug=s=>s.normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase().replace(/&/g,' and ').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
const root=document.documentElement;
const IX={};T.forEach((t,i)=>{IX[t.n]=i});

/* ---------- small dialog helper (same look as the other panels) ---------- */
function overlay(cls,label){const el=document.createElement('div');el.className='qz xp '+cls;el.hidden=true;el.setAttribute('role','dialog');el.setAttribute('aria-modal','true');el.setAttribute('aria-label',label);
 el.innerHTML=`<div class="qz-box xp-box"><div class="qz-top"><span class="qz-pos">${label}</span><button class="qz-x" type="button" aria-label="Close">&times;</button></div><div class="ov-body"></div></div>`;
 document.body.appendChild(el);let last=null,wasLocked=false;
 const close=()=>{el.hidden=true;if(!wasLocked)root.classList.remove('cp-lock');if(last&&last.focus)last.focus({preventScroll:true})};
 const open=()=>{last=document.activeElement;wasLocked=root.classList.contains('cp-lock');el.hidden=false;root.classList.add('cp-lock');el.querySelector('.qz-box').scrollTop=0;el.querySelector('.qz-x').focus({preventScroll:true})};
 el.addEventListener('click',e=>{if(e.target===el||e.target.closest('.qz-x'))close()});
 el.addEventListener('keydown',e=>{if(e.key==='Escape'){e.stopPropagation();close()}});
 return {el,body:el.querySelector('.ov-body'),open,close}}

/* ---------- Most believed ---------- */
const bel=overlay('bel','Most believed');
let belMode='most',belRows=null;
async function loadRanking(){const a=window.__acct&&window.__acct();if(!a||!a.sb)return null;
 try{const r=await a.sb.rpc('belief_ranking');if(r.error)return null;return (r.data||[]).filter(x=>IX[x.case_name]!==undefined)}catch(e){return null}}
function drawBel(){const b=bel.body;
 if(belRows===null){b.innerHTML='<p class="bl-note">Loading votes…</p>';return}
 if(belRows===false){b.innerHTML='<p class="bl-note">Live votes are not available right now. Open any case and answer "Did you believe this?" to add yours.</p>';return}
 const MIN=3;let rows=belRows.filter(r=>r.total>=MIN).map(r=>({...r,p:Math.round(r.yes*100/r.total)}));
 if(belMode==='most')rows.sort((a,b)=>b.p-a.p||b.total-a.total);else if(belMode==='least')rows.sort((a,b)=>a.p-b.p||b.total-a.total);else rows.sort((a,b)=>b.total-a.total);
 const total=belRows.reduce((s,r)=>s+r.total,0);
 b.innerHTML=`<p class="bl-intro">Before reading the evidence, readers answer: <b>did you believe this?</b> Here is how they voted. Cases need at least ${MIN} votes to appear.</p>
 <div class="bl-tabs" role="group" aria-label="Sort">${[['most','Most believed'],['least','Least believed'],['votes','Most votes']].map(([k,l])=>`<button type="button" data-m="${k}" aria-pressed="${belMode===k}">${l}</button>`).join('')}</div>
 ${rows.length?`<ol class="bl-list">${rows.slice(0,50).map(r=>{const t=T[IX[r.case_name]],v=VOF(t);return `<li><button type="button" class="bl-case" data-i="${IX[r.case_name]}"><span class="bl-n">${esc(r.case_name)}</span><span class="bl-ring" style="color:${v.c}">${esc(v.n)}</span></button>
  <div class="bl-bar" role="img" aria-label="${r.p}% believed it, ${r.total} votes"><span style="width:${r.p}%"></span></div><div class="bl-meta"><b>${r.p}%</b> believed it · ${r.total} vote${r.total===1?'':'s'}</div></li>`}).join('')}</ol>`
 :`<p class="bl-note">Not enough votes yet${total?` (${total} so far)`:''}. Open a few cases and answer the poll to get things started.</p>`}`;
 b.querySelectorAll('[data-m]').forEach(x=>x.onclick=()=>{belMode=x.dataset.m;drawBel()});
 b.querySelectorAll('.bl-case').forEach(x=>x.onclick=()=>{bel.close();window.openCasePage&&window.openCasePage(+x.dataset.i)})}
window.openBelieved=async()=>{belRows=null;drawBel();bel.open();const r=await loadRanking();belRows=r===null?false:r;drawBel()};
const bg=document.getElementById('belgo');if(bg)bg.addEventListener('click',window.openBelieved);

/* ---------- Calm motion ---------- */
const cb=document.getElementById('calmgo');
const paintCalm=()=>{const on=root.classList.contains('calm');if(cb){cb.setAttribute('aria-pressed',String(on));cb.title=on?'Motion is reduced. Click to allow animations again.':'Reduce animations and camera movement'}};
if(cb)cb.addEventListener('click',()=>{const on=!root.classList.contains('calm');root.classList.toggle('calm',on);try{localStorage.setItem('cj-calm',on?'1':'0')}catch(e){}window.__setCalm&&window.__setCalm(on);paintCalm()});
if(root.classList.contains('calm')&&window.__setCalm)window.__setCalm(true);
paintCalm();

/* ---------- Read aloud ---------- */
const synth=window.speechSynthesis;const cp=document.getElementById('casepage');
const LANG={en:'en-US',tl:'fil-PH',ceb:'fil-PH',es:'es-ES',pl:'pl-PL',ja:'ja-JP'};
let speaking=false;
function pageText(){const q=s=>cp.querySelector(s),qa=s=>[...cp.querySelectorAll(s)];const parts=[];
 const h=q('h1');if(h)parts.push(h.textContent);
 const cl=q('.cp-claim');if(cl)parts.push(cl.textContent);
 const ev=qa('.cp-ev li').map(li=>{const c=li.cloneNode(true);c.querySelectorAll('.cite').forEach(x=>x.remove());return c.textContent.trim()});
 if(ev.length)parts.push('What the evidence shows.',...ev);
 qa('.cp-main .try,.cp-main .note').forEach(e=>parts.push(e.textContent));
 return parts.map(s=>s.replace(/\s+/g,' ').trim()).filter(Boolean)}
function stop(){if(synth)synth.cancel();speaking=false;paintRead()}
function paintRead(){cp&&cp.querySelectorAll('.cp-read').forEach(b=>{b.setAttribute('aria-pressed',String(speaking));b.textContent=speaking?'■ Stop reading':'▶ Read aloud'})}
function speak(){if(!synth)return;stop();const parts=pageText();if(!parts.length)return;
 const ui=(sessionStorage.getItem('cj-ui')||'en');const lang=LANG[ui]||'en-US';
 const voices=synth.getVoices();const vo=voices.find(v=>v.lang===lang)||voices.find(v=>v.lang&&v.lang.slice(0,2)===lang.slice(0,2));
 speaking=true;paintRead();
 parts.forEach((t,i)=>{const u=new SpeechSynthesisUtterance(t);u.lang=lang;if(vo)u.voice=vo;u.rate=1;if(i===parts.length-1)u.onend=()=>{speaking=false;paintRead()};u.onerror=()=>{speaking=false;paintRead()};synth.speak(u)})}
function addRead(){if(!cp||cp.hidden||!synth)return;const acts=cp.querySelector('.cp-acts');if(!acts||acts.querySelector('.cp-read'))return;
 const b=document.createElement('button');b.type='button';b.className='cp-read';acts.insertBefore(b,acts.firstChild);paintRead()}
if(cp){new MutationObserver(()=>{if(cp.hidden&&speaking)stop();addRead()}).observe(cp,{childList:true,subtree:true,attributes:true,attributeFilter:['hidden']})}
document.addEventListener('click',e=>{if(e.target.closest('.cp-read')){speaking?stop():speak()}});
addEventListener('hashchange',()=>{if(speaking)stop()});
addEventListener('pagehide',()=>{if(synth)synth.cancel()});
})();
