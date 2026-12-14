/* More features, batch 3:
   - "Report a mistake" button on every case page
   - "Did you believe this?" poll with live results (needs supabase/beliefs.sql)
   - light theme for the reading pages (the 3D map stays dark)
   - citation previews: hover or tap a [1] to see the source title and site
   - Share links point to a small preview page per case (c/<slug>.html), so shared links show the case title and picture */
(function(){
const cp=document.getElementById('casepage');
const esc=s=>String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/"/g,'&quot;');
const slug=s=>s.normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase().replace(/&/g,' and ').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
const curCase=()=>{const c=window.__cpCur&&window.__cpCur();return c&&c[0]==='t'?T[c[1]]:null};

/* ---------- light theme ---------- */
const root=document.documentElement;
const SUN='<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4.5"/><path d="M12 2v2.5M12 19.5V22M2 12h2.5M19.5 12H22M4.9 4.9l1.8 1.8M17.3 17.3l1.8 1.8M4.9 19.1l1.8-1.8M17.3 6.7l1.8-1.8"/></svg>';
const MOON='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z"/></svg>';
function paintTheme(){const l=root.classList.contains('light');
 document.querySelectorAll('.th-btn').forEach(b=>{b.setAttribute('aria-pressed',String(l));b.title=l?'Use dark pages':'Use light pages (the 3D map stays dark)';
  b.setAttribute('aria-label',b.title);b.innerHTML=(l?MOON:SUN)+(b.classList.contains('th-txt')?`<span>${l?'Dark page':'Light page'}</span>`:'')})}
function setTheme(l){root.classList.toggle('light',l);try{localStorage.setItem('cj-theme',l?'light':'dark')}catch(e){}paintTheme()}
try{if(localStorage.getItem('cj-theme')==='light')root.classList.add('light')}catch(e){}
const nav=document.getElementById('uilang');
if(nav){const b=document.createElement('button');b.type='button';b.className='th-btn th-nav';nav.parentNode.insertBefore(b,nav)}
document.addEventListener('click',e=>{if(e.target.closest('.th-btn'))setTheme(!root.classList.contains('light'))});
paintTheme();

/* ---------- belief poll ---------- */
const POLL_LOCAL='cj-believe';
const local=()=>{try{return JSON.parse(localStorage.getItem(POLL_LOCAL)||'{}')}catch(e){return{}}};
const saveLocal=(n,v)=>{const o=local();o[n]=v;try{localStorage.setItem(POLL_LOCAL,JSON.stringify(o))}catch(e){}};
const acct=()=>window.__acct?window.__acct():{sb:null,user:null};
async function counts(n){const {sb}=acct();if(!sb)return null;
 try{const r=await sb.rpc('belief_counts',{p_case:n});if(r.error||!r.data)return null;const d=Array.isArray(r.data)?r.data[0]:r.data;return d?{yes:+d.yes||0,no:+d.no||0,mine:d.mine}:null}catch(e){return null}}
function pollHTML(){return `<section class="bp" aria-live="polite"><h2>Before you read the evidence</h2><p class="bp-q">Did you believe this?</p>
 <div class="bp-btns" role="group" aria-label="Did you believe this?"><button type="button" class="bp-b" data-v="1">Yes, I did</button><button type="button" class="bp-b" data-v="0">No, I didn't</button></div>
 <div class="bp-res" hidden></div><p class="bp-fine"></p></section>`}
async function paintPoll(box,n){const mine=local()[n];const {sb,user}=acct();
 const res=box.querySelector('.bp-res'),fine=box.querySelector('.bp-fine');
 box.querySelectorAll('.bp-b').forEach(b=>b.setAttribute('aria-pressed',String(mine!==undefined&&String(+mine)===b.dataset.v)));
 if(!sb){fine.textContent=mine===undefined?'Your answer is kept on this device.':'Thanks. Live results are not available right now.';return}
 if(mine===undefined&&!user){res.hidden=true;fine.textContent='Answer to see how other readers voted. Voting needs a free sign-in.';return}
 const c=await counts(n);if(!box.isConnected)return;
 if(c&&c.mine!==null&&c.mine!==undefined&&local()[n]===undefined){saveLocal(n,c.mine?1:0);return paintPoll(box,n)}
 if(!c){fine.textContent='Live results will appear here once voting is switched on.';res.hidden=true;return}
 const tot=c.yes+c.no;if(local()[n]===undefined){res.hidden=true;fine.textContent=tot?`${tot} reader${tot===1?' has':'s have'} answered. Answer to see the results.`:'Be the first to answer.';return}
 const py=tot?Math.round(c.yes*100/tot):0,pn=tot?100-py:0;res.hidden=false;
 res.innerHTML=`<div class="bp-bar"><span class="bp-y" style="width:${py}%"></span></div><div class="bp-leg"><span><b>${py}%</b> believed it</span><span><b>${pn}%</b> did not</span></div>`;
 fine.textContent=`${tot} reader${tot===1?'':'s'} answered${user?'. You can change your answer.':'.'}`}
async function vote(box,n,v){const {sb,user}=acct();
 if(sb&&!user){try{sessionStorage.setItem('cj-after-signin',location.hash)}catch(e){}window.__signIn&&window.__signIn('Sign in to answer the poll and see how others voted.');return}
 saveLocal(n,v);
 if(sb&&user){try{const r=await sb.from('belief_votes').upsert({user_id:user.id,case_name:n,vote:!!v},{onConflict:'user_id,case_name'});if(r.error){box.querySelector('.bp-fine').textContent='Could not save your answer: '+r.error.message;return}}catch(e){}}
 paintPoll(box,n)}
document.addEventListener('cj-auth',()=>{const box=cp&&cp.querySelector('.bp');const t=curCase();if(box&&t)paintPoll(box,t.n)});

/* ---------- add the new parts to each case page ---------- */
function enhance(){if(!cp||cp.hidden)return;const acts=cp.querySelector('.cp-acts');const t=curCase();if(!acts||!t||acts.querySelector('.cp-report'))return;
 const rep=document.createElement('button');rep.type='button';rep.className='cp-report';rep.textContent='Report a mistake';
 const th=document.createElement('button');th.type='button';th.className='th-btn th-txt';
 const pr=acts.querySelector('.cp-print');acts.insertBefore(rep,pr||null);acts.insertBefore(th,pr||null);paintTheme();
 const claim=cp.querySelector('.cp-claim');if(claim&&!cp.querySelector('.bp')){let after=claim;const nt=claim.nextElementSibling;if(nt&&nt.classList.contains('cp-note-tl'))after=nt;after.insertAdjacentHTML('afterend',pollHTML());paintPoll(cp.querySelector('.bp'),t.n)}}
if(cp){new MutationObserver(()=>enhance()).observe(cp,{childList:true,subtree:true,attributes:true,attributeFilter:['hidden']});}
document.addEventListener('click',e=>{
 const r=e.target.closest('.cp-report');if(r){const t=curCase();if(!t)return;
  if(window.openSuggest&&window.__acct&&window.__acct().sb)window.openSuggest(t.n,'correction');
  else location.href='mailto:ncbalayon@gmail.com?subject='+encodeURIComponent('Mistake in: '+t.n)+'&body='+encodeURIComponent('Case: '+t.n+'\nWhat is wrong:\n\nA source that shows the right information:\n');return}
 const b=e.target.closest('.bp-b');if(b){const box=b.closest('.bp'),t=curCase();if(box&&t)vote(box,t.n,+b.dataset.v)}});

/* ---------- citation previews ---------- */
const tip=document.createElement('div');tip.className='cite-tip';tip.hidden=true;tip.setAttribute('role','tooltip');document.body.appendChild(tip);
let tipFor=null,hideT=0;
const host=u=>{try{return new URL(u).hostname.replace(/^www\./,'')}catch(e){return''}};
function srcOf(a){const t=curCase();const j=+a.dataset.src-1;
 if(t&&t.src&&t.src[j])return t.src[j];const li=document.getElementById('cpsrc-'+a.dataset.src);const l=li&&li.querySelector('a');return l?{t:l.textContent,u:l.href}:null}
function showTip(a,touch){const s=srcOf(a);if(!s)return;clearTimeout(hideT);tipFor=a;
 tip.innerHTML=`<span class="ct-n">Source ${esc(a.dataset.src)}</span><b>${esc(s.t)}</b>${host(s.u)?`<span class="ct-h">${esc(host(s.u))}</span>`:''}${touch?`<span class="ct-acts"><a href="${esc(s.u)}" target="_blank" rel="noopener">Open source</a><button type="button" class="ct-jump">Show in list</button></span>`:''}`;
 tip.hidden=false;tip.classList.toggle('touch',!!touch);
 const r=a.getBoundingClientRect(),w=Math.min(320,innerWidth-24);tip.style.width=w+'px';
 const x=Math.max(12,Math.min(innerWidth-w-12,r.left+r.width/2-w/2));tip.style.left=x+'px';
 const h=tip.offsetHeight;let y=r.top-h-8;if(y<8)y=r.bottom+8;tip.style.top=y+'px'}
function hideTip(){hideT=setTimeout(()=>{tip.hidden=true;tipFor=null},120)}
const coarse=()=>matchMedia('(hover:none)').matches;
document.addEventListener('mouseover',e=>{if(coarse())return;const a=e.target.closest&&e.target.closest('a.cite');if(a)showTip(a,false);else if(tipFor&&!(e.target.closest&&e.target.closest('.cite-tip')))hideTip()});
document.addEventListener('focusin',e=>{const a=e.target.closest&&e.target.closest('a.cite');if(a&&!coarse())showTip(a,false)});
document.addEventListener('focusout',e=>{if(e.target.closest&&e.target.closest('a.cite'))hideTip()});
/* on touch screens the first tap shows the preview; "Show in list" jumps to the source as before */
document.addEventListener('click',e=>{const a=e.target.closest('a.cite');
 if(a&&coarse()&&tipFor!==a){e.preventDefault();e.stopImmediatePropagation();showTip(a,true);return}
 if(e.target.closest('.ct-jump')&&tipFor){const a2=tipFor;tip.hidden=true;a2.click();tipFor=null;return}
 if(!e.target.closest('.cite-tip')&&!a&&!tip.hidden){tip.hidden=true;tipFor=null}},true);
addEventListener('scroll',()=>{if(!tip.hidden&&!tip.classList.contains('touch'))tip.hidden=true},true);
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!tip.hidden){tip.hidden=true;tipFor=null}});

/* ---------- share links that show a preview card ---------- */
window.__shareUrl=n=>location.href.split('#')[0].replace(/[^/]*$/,'')+'c/'+slug(n)+'.html';
})();
