/* Bookmarks, What's new, On this day, Debate view and the keyboard shortcuts panel */
(function(){
const esc=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/"/g,'&quot;');
const IX={};T.forEach((t,i)=>{IX[t.n]=i});
const store=(k,v)=>{try{if(v===undefined)return JSON.parse(localStorage.getItem(k)||'null');localStorage.setItem(k,JSON.stringify(v))}catch(e){return null}};
const cp=document.getElementById('casepage');
function overlay(cls,label){const el=document.createElement('div');el.className='qz xp '+cls;el.hidden=true;el.setAttribute('role','dialog');el.setAttribute('aria-modal','true');el.setAttribute('aria-label',label);
 el.innerHTML=`<div class="qz-box xp-box"><div class="qz-top"><span class="qz-pos">${label}</span><button class="qz-x" type="button" aria-label="Close">&times;</button></div><div class="ov-body"></div></div>`;
 document.body.appendChild(el);let last=null,wasLocked=false;
 const close=()=>{el.hidden=true;if(!wasLocked)document.documentElement.classList.remove('cp-lock');if(last&&last.focus)last.focus({preventScroll:true})};
 const open=()=>{last=document.activeElement;wasLocked=document.documentElement.classList.contains('cp-lock');el.hidden=false;document.documentElement.classList.add('cp-lock');el.querySelector('.qz-box').scrollTop=0;el.querySelector('.qz-x').focus({preventScroll:true})};
 el.addEventListener('click',e=>{if(e.target===el||e.target.closest('.qz-x'))close()});
 el.addEventListener('keydown',e=>{if(e.key==='Escape'){e.stopPropagation();close()}});
 return{el,body:el.querySelector('.ov-body'),open,close}}
const goCase=(i,ov)=>{ov.el.hidden=true;document.documentElement.classList.remove('cp-lock');if(window.__cpJump&&!cp.hidden)window.__cpJump('t',i);else window.openCasePage(i)};
const row=(i,extra='')=>{const t=T[i],v=VOF(t),c=CATS[t.c];return `<li class="ml-row"><button type="button" class="ml-go" data-i="${i}"><span class="rn-k" style="color:${c.c}">${esc(c.n)}</span><span class="rn-n">${esc(t.n)}</span><span class="rn-v" style="color:${v.c}">${esc(v.n)}</span></button>${extra}</li>`};
const wire=ov=>ov.body.addEventListener('click',e=>{const g=e.target.closest('.ml-go');if(g)goCase(+g.dataset.i,ov)});

/* ---------- Bookmarks ---------- */
let stars=(store('cj-stars')||[]).filter(n=>IX[n]!=null);
const starBtn=()=>cp.querySelector('.cp-star');
function paintStar(t){const b=starBtn();if(!b||!t)return;const on=stars.includes(t.n);b.setAttribute('aria-pressed',on);b.textContent=on?'★ Saved':'☆ Save';b.title=on?'Remove from My list':'Save to My list'}
let curT=null;
const ml=overlay('mylist','My list');wire(ml);
function drawList(){ml.body.innerHTML=`<h2 class="xp-h">My list</h2><p class="xp-sub">${stars.length?`You have saved ${stars.length} case${stars.length>1?'s':''}. They are kept on this device only.`:'Nothing saved yet. Open any case and press ☆ Save to keep it here.'}</p>${stars.length?`<ul class="ml-list">${stars.map(n=>row(IX[n],`<button type="button" class="ml-rm" data-n="${esc(n)}" aria-label="Remove ${esc(n)}">Remove</button>`)).join('')}</ul>`:''}`}
ml.body.addEventListener('click',e=>{const r=e.target.closest('.ml-rm');if(r){stars=stars.filter(n=>n!==r.dataset.n);store('cj-stars',stars);drawList();paintStar(curT)}});
window.openMyList=()=>{drawList();ml.open()};
cp.addEventListener('click',e=>{const b=e.target.closest('.cp-star');if(!b||!curT)return;stars=stars.includes(curT.n)?stars.filter(n=>n!==curT.n):[curT.n,...stars];store('cj-stars',stars);paintStar(curT)});

/* ---------- Debate view ---------- */
const PROMPTS={3:['What would someone who believes this say about the evidence?','Which single piece of evidence is hardest to explain away?','Why might this idea still feel convincing to people?'],2:['Which part of the claim is true, and where does it go too far?','How could the real facts be explained more simply?','Who benefits from the stretched version of the story?'],1:['Could any experiment or discovery ever settle this?','Does it matter that it cannot be tested? Why or why not?','What would change your mind either way?'],0:['What evidence would settle this question?','Which answer do you think is more likely right now, and why?','How should we talk about ideas that are still unproven?'],r:['How was this finally proven?','Why did people doubt it at first?','What other claims might be true but not yet proven?']};
function debate(on){const body=cp.querySelector('.cp-body');if(!body||!curT)return;let d=cp.querySelector('.debate');
 const b=cp.querySelector('.cp-debate');if(b){b.setAttribute('aria-pressed',on);b.textContent=on?'Normal view':'Debate view'}
 body.classList.toggle('debating',on);if(!on){if(d)d.remove();return}
 const t=curT,v=VOF(t),P=PROMPTS[t.real?'r':t.v];
 if(!d){d=document.createElement('section');d.className='debate';const acts=cp.querySelector('.cp-debate').parentElement;acts&&body.contains(acts)?acts.insertAdjacentElement('afterend',d):body.prepend(d)}
 d.innerHTML=`<div class="db-cols"><div class="db-col db-for"><h3>The claim says</h3><p>${esc(t.claim)}</p><p class="db-w"><b>Where it comes from:</b> ${esc(t.w)}</p></div><div class="db-col db-against"><h3>The evidence says</h3><ul>${t.ev.map((x,i)=>`<li>${esc(x)}${window.__cites?window.__cites(t,i):''}</li>`).join('')}</ul></div></div>
 <div class="db-verdict"><span style="color:${v.c}">Verdict: ${esc(v.n)}</span>${t.test?`<span><b>Try it yourself:</b> ${esc(t.test)}</span>`:''}</div>
 <div class="db-q"><h3>Talk about it</h3><ol>${P.map(x=>`<li>${esc(x)}</li>`).join('')}</ol></div>`;
 d.scrollIntoView({block:'start',behavior:'smooth'})}
cp.addEventListener('click',e=>{const b=e.target.closest('.cp-debate');if(b)debate(b.getAttribute('aria-pressed')!=='true')});
window.__afterCase=t=>{curT=t;paintStar(t);const b=cp.querySelector('.cp-debate');if(b){b.setAttribute('aria-pressed','false');b.textContent='Debate view'}};

/* ---------- What's new ---------- */
const NEW=(typeof WHATS_NEW!=='undefined'?WHATS_NEW:[]).map(g=>({d:g.d,n:g.n.filter(n=>IX[n]!=null)})).filter(g=>g.n.length);
const newKey=NEW.length?NEW[0].d+NEW[0].n.length:'';
const wn=overlay('whatsnew',"What's new");wire(wn);
const wb=document.getElementById('newgo');
const paintDot=()=>{if(wb)wb.classList.toggle('has-new',!!newKey&&store('cj-newseen')!==newKey)};
window.openWhatsNew=()=>{wn.body.innerHTML=`<h2 class="xp-h">What's new</h2><p class="xp-sub">The most recently added cases, newest first.</p>${NEW.map(g=>`<h3 class="wn-d">${esc(g.d)} · ${g.n.length} case${g.n.length>1?'s':''}</h3><ul class="ml-list">${g.n.map(n=>row(IX[n])).join('')}</ul>`).join('')}`;
 store('cj-newseen',newKey);paintDot();wn.open()};
if(wb)wb.addEventListener('click',window.openWhatsNew);paintDot();

/* ---------- On this day ---------- */
const DAYS=[['01-01',"Y2K would bring civilisation crashing down",'2000: the year-2000 computer bug deadline passed with few problems.'],['02-02',"Something unnatural killed the Dyatlov hikers",'1959: nine hikers died on the night of 1 to 2 February in the Ural Mountains.'],['02-28',"Vaccines cause autism",'1998: the later-retracted Wakefield paper was published in The Lancet.'],['03-13',"Operation Northwoods",'1962: the Northwoods plan was presented to US defence leaders.'],['04-13',"Apophis will hit Earth",'2029: asteroid Apophis will pass safely, closer than some satellites.'],['04-15',"The Titanic was secretly swapped with the Olympic",'1912: the Titanic sank in the North Atlantic.'],['05-18',"Halley's Comet would poison the world in 1910",'1910: Earth passed through the tail of Halley’s Comet.'],['06-30',"Tunguska was an alien ship",'1908: a huge explosion flattened forest in Siberia.'],['07-01',"3I/ATLAS is an alien probe",'2025: the interstellar object 3I/ATLAS was discovered.'],['07-02',"People can burst into flames on their own",'1951: Mary Reeser was found in her Florida apartment.'],['07-08',"Roswell and reverse-engineered UFOs",'1947: a Roswell newspaper reported a captured "flying disc".'],['07-14',"The Dancing Plague of 1518 was a curse",'1518: a woman began dancing in the streets of Strasbourg.'],['07-20',"Moon landing hoax",'1969: Apollo 11 landed on the Moon.'],['07-25',"Red rain in Kerala contained alien cells",'2001: red rain began falling in Kerala, India.'],['08-15',"The Wow! signal",'1977: a radio telescope in Ohio recorded the Wow! signal.'],['09-01',"A solar flare will wipe out the internet",'1859: the Carrington solar storm hit telegraph lines.'],['10-12',"Paul McCartney died in 1966 and was replaced",'1969: a radio caller in Detroit spread the "Paul is dead" rumour.'],['10-19',"'Oumuamua was an alien probe",'2017: the first known interstellar object was discovered.'],['11-13',"Meteor showers are omens or alien fleets",'1833: the great Leonid meteor storm lit up North America.'],['11-15',"Mothman",'1966: the first Mothman sighting was reported in West Virginia.'],['12-04',"The Mary Celeste ghost ship",'1872: the Mary Celeste was found drifting, with no one aboard.'],['12-21',"2012 Maya apocalypse",'2012: the predicted end of the world came and went.'],['12-25',"JWST disproved the Big Bang",'2021: the James Webb Space Telescope was launched.']].filter(d=>IX[d[1]]!=null);
const MON=['January','February','March','April','May','June','July','August','September','October','November','December'];
const fmt=md=>{const [m,d]=md.split('-').map(Number);return d+' '+MON[m-1]};
function onThisDay(now){now=now||new Date();const md=String(now.getMonth()+1).padStart(2,'0')+'-'+String(now.getDate()).padStart(2,'0');
 if(now.getDay()===5&&now.getDate()===13&&IX["Friday the 13th is unlucky"]!=null)return{today:true,md,n:"Friday the 13th is unlucky",s:'Today is Friday the 13th. Is it really unlucky?'};
 const hit=DAYS.find(d=>d[0]===md);if(hit)return{today:true,md,n:hit[1],s:hit[2]};
 const next=DAYS.find(d=>d[0]>md)||DAYS[0];return{today:false,md:next[0],n:next[1],s:next[2]}}
window.__onThisDay=onThisDay;
const od=overlay('onthisday','On this day');wire(od);
window.openOnThisDay=()=>{const o=onThisDay();
 od.body.innerHTML=`<h2 class="xp-h">${o.today?'On this day':'Coming up'}</h2><p class="xp-sub">${o.today?'Something on the map happened on today’s date.':'Nothing on the map happened on today’s date, so here is the next one, on '+fmt(o.md)+'.'}</p><div class="otd-card"><div class="otd-date">${fmt(o.md)}</div><p>${esc(o.s)}</p></div><ul class="ml-list">${row(IX[o.n])}</ul>
 <h3 class="wn-d">The whole calendar</h3><ul class="otd-list">${DAYS.map(d=>`<li><span>${fmt(d[0])}</span><button type="button" class="ml-go otd-link" data-i="${IX[d[1]]}">${esc(d[1])}</button></li>`).join('')}</ul>`;od.open()};
const ob=document.getElementById('daygo');if(ob)ob.addEventListener('click',window.openOnThisDay);
const ml2=document.getElementById('listgo');if(ml2)ml2.addEventListener('click',window.openMyList);

/* ---------- Keyboard shortcuts ---------- */
const ks=overlay('keys','Keyboard shortcuts');
const KEYS=[['?','Show this list'],['/','Jump to the search box'],['H','Hide or show the side panels'],['N','Night sky mode: hide all labels'],['Esc','Close a case page or panel'],['← →','Previous or next case on a case page'],['Tab','Move between buttons and links'],['Enter','Open the selected case or button']];
window.openShortcuts=()=>{ks.body.innerHTML=`<h2 class="xp-h">Keyboard shortcuts</h2><p class="xp-sub">Shortcuts work when you are not typing in a box.</p><dl class="ks-list">${KEYS.map(k=>`<dt><kbd>${k[0]}</kbd></dt><dd>${k[1]}</dd>`).join('')}</dl>`;ks.open()};
document.addEventListener('keydown',e=>{if(e.key!=='?'||e.ctrlKey||e.metaKey||e.altKey)return;const a=document.activeElement;if(a&&(a.tagName==='INPUT'||a.tagName==='TEXTAREA'||a.isContentEditable))return;if(!ks.el.hidden)return;e.preventDefault();window.openShortcuts()});
const kb=document.getElementById('keysgo');if(kb)kb.addEventListener('click',window.openShortcuts);
})();
