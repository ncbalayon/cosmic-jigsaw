/* Accounts: sign in with Google, Facebook, Discord or GitHub (through Supabase, free plan),
   keep progress in sync across devices, and send suggestions.
   Switched off until js/board/config.js has a Supabase URL and key. */
(function(){
const C=window.CJ_CONFIG||{};if(!C.supabaseUrl||!C.supabaseAnonKey||!(C.providers||[]).length)return;
const esc=s=>String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/"/g,'&quot;');
const PROV={google:['Google','#fff','#1f1f1f','<path fill="#4285F4" d="M22.6 12.2c0-.8-.1-1.5-.2-2.2H12v4.3h5.9a5 5 0 0 1-2.2 3.3v2.7h3.6c2.1-1.9 3.3-4.8 3.3-8.1z"/><path fill="#34A853" d="M12 23c3 0 5.5-1 7.3-2.7l-3.6-2.7c-1 .7-2.2 1-3.7 1-2.8 0-5.2-1.9-6.1-4.5H2.2v2.8A11 11 0 0 0 12 23z"/><path fill="#FBBC05" d="M5.9 14.1a6.6 6.6 0 0 1 0-4.2V7.1H2.2a11 11 0 0 0 0 9.8l3.7-2.8z"/><path fill="#EA4335" d="M12 5.4c1.6 0 3 .6 4.2 1.6l3.1-3.1A11 11 0 0 0 2.2 7.1l3.7 2.8C6.8 7.3 9.2 5.4 12 5.4z"/>'],
 facebook:['Facebook','#1877F2','#fff','<path fill="#fff" d="M15.1 5.3H17V2.1c-.3 0-1.5-.1-2.8-.1-2.8 0-4.7 1.7-4.7 4.9V9.6H6.4v3.6h3.1V22h3.8v-8.8h3l.5-3.6h-3.5V7.2c0-1 .3-1.9 1.8-1.9z"/>'],
 discord:['Discord','#5865F2','#fff','<path fill="#fff" d="M19.3 5.3A17 17 0 0 0 15 4l-.5 1a15.7 15.7 0 0 0-5 0L9 4a17 17 0 0 0-4.3 1.3C2 9.3 1.3 13.2 1.6 17a17 17 0 0 0 5.2 2.6l1.1-1.8c-.6-.2-1.2-.5-1.7-.9l.4-.3a12 12 0 0 0 10.8 0l.4.3c-.5.4-1.1.7-1.7.9l1.1 1.8A17 17 0 0 0 22.4 17c.4-4.4-.7-8.3-3.1-11.7zM8.5 14.7c-1 0-1.9-1-1.9-2.1s.8-2.1 1.9-2.1 1.9 1 1.9 2.1-.8 2.1-1.9 2.1zm7 0c-1 0-1.9-1-1.9-2.1s.8-2.1 1.9-2.1 1.9 1 1.9 2.1-.8 2.1-1.9 2.1z"/>'],
 github:['GitHub','#24292f','#fff','<path fill="#fff" d="M12 1.5A10.5 10.5 0 0 0 8.7 22c.5.1.7-.2.7-.5v-1.8c-2.9.6-3.5-1.4-3.5-1.4-.5-1.2-1.2-1.5-1.2-1.5-1-.7.1-.6.1-.6 1 .1 1.6 1.1 1.6 1.1 1 1.6 2.5 1.1 3.1.9.1-.7.4-1.1.7-1.4-2.3-.3-4.8-1.2-4.8-5.2 0-1.1.4-2.1 1.1-2.8-.1-.3-.5-1.4.1-2.8 0 0 .9-.3 2.9 1.1a10 10 0 0 1 5.2 0c2-1.4 2.9-1.1 2.9-1.1.6 1.4.2 2.5.1 2.8.7.7 1.1 1.7 1.1 2.8 0 4-2.5 4.9-4.8 5.2.4.3.7 1 .7 2v2.9c0 .3.2.6.7.5A10.5 10.5 0 0 0 12 1.5z"/>'],
 twitter:['X','#000','#fff','<path fill="#fff" d="M17.8 3h3.1l-6.8 7.7L22 21h-6.2l-4.9-6.4L5.3 21H2.2l7.3-8.3L1.9 3h6.4l4.4 5.8L17.8 3zm-1.1 16.2h1.7L7.4 4.7H5.6l11.1 14.5z"/>']};
const PROGRESS_KEYS=['cj-read','cj-stars','cj-badges','cj-quizbest','cj-streak'];
let sb=null,user=null,ready=false,pushT=0,pulling=false;
const nav=document.getElementById('uilang')&&document.getElementById('uilang').parentNode;
const btn=document.createElement('button');btn.type='button';btn.className='ac-nav';btn.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8" r="4"/><path d="M4 21c1-4 4.5-6 8-6s7 2 8 6"/></svg><span class="ac-lbl">Sign in</span>';
if(nav)nav.insertBefore(btn,document.getElementById('uilang'));
/* ---------- overlays ---------- */
function overlay(cls,label){const el=document.createElement('div');el.className='qz xp '+cls;el.hidden=true;el.setAttribute('role','dialog');el.setAttribute('aria-modal','true');el.setAttribute('aria-label',label);
 el.innerHTML=`<div class="qz-box xp-box"><div class="qz-top"><span class="qz-pos">${label}</span><button class="qz-x" type="button" aria-label="Close">&times;</button></div><div class="ov-body"></div></div>`;
 document.body.appendChild(el);let last=null,wasLocked=false;
 const close=()=>{el.hidden=true;if(!wasLocked)document.documentElement.classList.remove('cp-lock');if(last&&last.focus)last.focus({preventScroll:true})};
 const open=()=>{last=document.activeElement;wasLocked=document.documentElement.classList.contains('cp-lock');el.hidden=false;document.documentElement.classList.add('cp-lock');el.querySelector('.qz-box').scrollTop=0;el.querySelector('.qz-x').focus({preventScroll:true})};
 el.addEventListener('click',e=>{if(e.target===el||e.target.closest('.qz-x'))close()});
 el.addEventListener('keydown',e=>{if(e.key==='Escape'){e.stopPropagation();close()}});
 return{el,body:el.querySelector('.ov-body'),open,close}}
const si=overlay('acsign','Sign in'),me=overlay('acme','Your account'),sg=overlay('acsug','Send a suggestion');
const name=()=>user&&(user.user_metadata&&(user.user_metadata.full_name||user.user_metadata.name||user.user_metadata.user_name)||(user.email||'').split('@')[0]||'Explorer');
const avatar=()=>user&&user.user_metadata&&user.user_metadata.avatar_url;
function drawSignIn(reason){const list=(C.providers||[]).filter(p=>PROV[p]);
 si.body.innerHTML=`<h2 class="xp-h">Sign in</h2><p class="xp-sub">${reason?esc(reason)+' ':''}Signing in is free. It keeps your read cases, saved cases, badges, quiz score and streak on every device, and lets you send suggestions.</p>
 <div class="ac-provs">${list.map(p=>`<button type="button" class="ac-prov" data-p="${p}" style="background:${PROV[p][1]};color:${PROV[p][2]}"><svg viewBox="0 0 24 24" aria-hidden="true">${PROV[p][3]}</svg>Continue with ${PROV[p][0]}</button>`).join('')}</div>
 <p class="ac-fine">We only store your name, picture and email from that account, your progress on this site, and suggestions you send. You can delete your saved data at any time from the account menu. The site still works fully without signing in.</p>`}
si.body.addEventListener('click',async e=>{const b=e.target.closest('.ac-prov');if(!b||!sb)return;
 if(location.protocol==='file:'){alertIn(si.body,'Sign-in only works on the live site (https://ncbalayon.github.io/cosmic-jigsaw/) or a local web server, not when index.html is opened as a file.');return}b.disabled=true;b.classList.add('busy');
 try{sessionStorage.setItem('cj-after-signin',location.hash||'')}catch(x){}
 const {error}=await sb.auth.signInWithOAuth({provider:b.dataset.p,options:{redirectTo:location.origin+location.pathname}});
 if(error){b.disabled=false;b.classList.remove('busy');alertIn(si.body,'Could not start sign-in: '+error.message)}});
function alertIn(root,msg,ok){let a=root.querySelector('.ac-msg');if(!a){a=document.createElement('p');a.className='ac-msg';root.appendChild(a)}a.textContent=msg;a.classList.toggle('ok',!!ok)}
/* ---------- progress sync ---------- */
const readLocal=()=>{const d={};PROGRESS_KEYS.forEach(k=>{try{const v=localStorage.getItem(k);if(v!=null)d[k]=JSON.parse(v)}catch(e){}});return d};
function merge(a,b){const o={};PROGRESS_KEYS.forEach(k=>{const x=a[k],y=b[k];
 if(x==null){if(y!=null)o[k]=y;return}if(y==null){o[k]=x;return}
 if(Array.isArray(x)||Array.isArray(y)){const u=[];[...(Array.isArray(x)?x:[]),...(Array.isArray(y)?y:[])].forEach(v=>{if(!u.includes(v))u.push(v)});o[k]=u}
 else if(typeof x==='number'||typeof y==='number')o[k]=Math.max(+x||0,+y||0);
 else if(typeof x==='object'&&typeof y==='object'){o[k]=(+x.n||0)>=(+y.n||0)?x:y}
 else o[k]=x});return o}
const nativeSet=Storage.prototype.setItem;
function writeLocal(d){pulling=true;try{PROGRESS_KEYS.forEach(k=>{if(d[k]!=null)nativeSet.call(localStorage,k,JSON.stringify(d[k]))})}finally{pulling=false}}
async function pull(){if(!user)return;const {data,error}=await sb.from('progress').select('data').eq('user_id',user.id).maybeSingle();if(error)return;
 const merged=merge(readLocal(),(data&&data.data)||{});writeLocal(merged);await push(merged);window.__badgeCheck&&window.__badgeCheck()}
async function push(d){if(!user)return;await sb.from('progress').upsert({user_id:user.id,data:d||readLocal(),updated_at:new Date().toISOString()})}
Storage.prototype.setItem=function(k,v){nativeSet.call(this,k,v);if(this===localStorage&&!pulling&&user&&PROGRESS_KEYS.includes(k)){clearTimeout(pushT);pushT=setTimeout(()=>push(),1500)}};
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden'&&user){clearTimeout(pushT);push()}});
/* ---------- account menu ---------- */
async function drawMe(){const d=readLocal();
 me.body.innerHTML=`<div class="ac-head">${avatar()?`<img src="${esc(avatar())}" alt="" referrerpolicy="no-referrer">`:'<span class="ac-ini">'+esc(name().slice(0,1).toUpperCase())+'</span>'}<div><h2 class="xp-h">${esc(name())}</h2><p class="xp-sub">${esc(user.email||'')}</p></div></div>
 <div class="ac-stats"><div><b>${(d['cj-read']||[]).length}</b><span>cases read</span></div><div><b>${(d['cj-stars']||[]).length}</b><span>saved</span></div><div><b>${(d['cj-badges']||[]).length}</b><span>badges</span></div><div><b>${d['cj-quizbest']||0}/10</b><span>best quiz</span></div></div>
 <p class="ac-fine">Your progress is saved to your account and syncs on every device where you sign in.</p>
 <div class="ac-acts"><a class="ac-a ac-admin" href="admin.html" hidden>Suggestions inbox</a><button type="button" class="ac-a" data-a="suggest">Send a suggestion</button><button type="button" class="ac-a" data-a="badges">My badges</button><button type="button" class="ac-a" data-a="list">My list</button><button type="button" class="ac-a" data-a="out">Sign out</button></div>
 <h3 class="wn-d">Your suggestions</h3><div class="ac-sugs"><p class="ac-fine">Loading…</p></div>
 <details class="ac-danger"><summary>Delete my data</summary><p class="ac-fine">This removes your saved progress, suggestions, poll answers and leaderboard score from the site's database and signs you out. Your progress on this device stays.</p><button type="button" class="ac-a ac-del" data-a="del">Delete my data</button></details>`;
 Promise.resolve(sb.rpc('is_admin')).then(({data:ok})=>{const l=me.body.querySelector('.ac-admin');if(l&&ok)l.hidden=false},()=>{});
 const {data}=await sb.from('suggestions').select('kind,title,status,reply,created_at').eq('user_id',user.id).order('created_at',{ascending:false}).limit(20);
 const box=me.body.querySelector('.ac-sugs');if(!box)return;
 box.innerHTML=data&&data.length?`<ul class="ml-list">${data.map(s=>`<li class="ac-sug"><span class="ac-st st-${esc(s.status)}">${esc(s.status)}</span><b>${esc(s.title)}</b><span class="ac-k">${esc(s.kind)} · ${new Date(s.created_at).toLocaleDateString()}</span>${s.reply?`<p class="ac-reply">Reply: ${esc(s.reply)}</p>`:''}</li>`).join('')}</ul>`:'<p class="ac-fine">You have not sent any suggestions yet.</p>'}
me.body.addEventListener('click',async e=>{const b=e.target.closest('.ac-a');if(!b)return;const a=b.dataset.a;
 if(a==='out'){me.close();await push();await sb.auth.signOut();return}
 if(a==='suggest'){me.close();openSuggest();return}
 if(a==='badges'){me.close();window.openBadges&&window.openBadges();return}
 if(a==='list'){me.close();window.openMyList&&window.openMyList();return}
 if(a==='del'){if(!b.dataset.sure){b.dataset.sure='1';b.textContent='Press again to confirm';return}
  await sb.from('suggestions').delete().eq('user_id',user.id);await sb.from('progress').delete().eq('user_id',user.id);await sb.from('quiz_scores').delete().eq('user_id',user.id);await sb.from('belief_votes').delete().eq('user_id',user.id);me.close();await sb.auth.signOut()}});
/* ---------- suggestions ---------- */
function openSuggest(caseName,kind){if(!user){drawSignIn('Sign in to send a suggestion and follow its progress.');si.body.insertAdjacentHTML('beforeend',`<p class="ac-fine">Prefer not to sign in? <a href="mailto:ncbalayon@gmail.com?subject=Suggestion%20for%20The%20Cosmic%20Jigsaw">Email your suggestion instead</a>.</p>`);si.open();return}
 const cur=caseName||(window.__cpCur&&!document.getElementById('casepage').hidden&&window.__cpCur()&&window.__cpCur()[0]==='t'?T[window.__cpCur()[1]].n:'');
 sg.body.innerHTML=`<h2 class="xp-h">Send a suggestion</h2><p class="xp-sub">Suggest a new case, point out a mistake or ask for a feature. You can follow its status in your account.</p>
 <form class="ac-form"><label>What is it about?<select name="kind"><option value="new case">A new case</option><option value="correction">A correction to a case</option><option value="feature">A feature for the site</option><option value="other">Something else</option></select></label>
 <label>Title<input name="title" required minlength="3" maxlength="140" placeholder="e.g. Add the Tunguska event"></label>
 <label>Related case (optional)<input name="case_name" list="ac-cases" value="${esc(cur)}" placeholder="Start typing a case name"></label><datalist id="ac-cases">${T.map(t=>`<option value="${esc(t.n)}">`).join('')}</datalist>
 <label>Details<textarea name="body" required minlength="10" maxlength="4000" rows="6" placeholder="What should change or be added? Links to good sources help a lot."></textarea></label>
 <button type="submit" class="ac-send">Send suggestion</button></form>`;if(kind){const k=sg.body.querySelector('select[name=kind]');if(k)k.value=kind;const ti=sg.body.querySelector('input[name=title]');if(ti&&kind==='correction'&&cur)ti.value='Mistake in: '+cur.slice(0,120)}sg.open()}
sg.body.addEventListener('submit',async e=>{e.preventDefault();const f=e.target,b=f.querySelector('.ac-send'),fd=new FormData(f);b.disabled=true;b.textContent='Sending…';
 const row={kind:fd.get('kind'),title:String(fd.get('title')).trim(),body:String(fd.get('body')).trim(),case_name:String(fd.get('case_name')||'').trim()||null,display_name:name()};
 const {error}=await sb.from('suggestions').insert(row);
 if(error){b.disabled=false;b.textContent='Send suggestion';alertIn(f,'Could not send: '+error.message)}else{f.innerHTML='<p class="ac-msg ok">Thank you! Your suggestion was sent. You can check its status any time in your account.</p>';sg.el.querySelector('.qz-x').focus({preventScroll:true})}});
window.openSuggest=openSuggest;
/* shared with more3.js: the Supabase client, the signed-in user and the sign-in box */
window.__acct=()=>({sb:ready?sb:null,user});window.__signIn=r=>{if(!ready)return;drawSignIn(r);si.open()};
const fire=()=>{try{document.dispatchEvent(new CustomEvent('cj-auth',{detail:{user}}))}catch(e){}};
/* the existing "Suggest a case" link opens the form instead of email */
document.addEventListener('click',e=>{const a=e.target.closest('a[href^="mailto:ncbalayon@gmail.com?subject=Case%20suggestion"]');if(!a||!ready||a.closest('.acsign'))return;e.preventDefault();openSuggest()},true);
/* ---------- owner-only Inbox button in the top bar, with the number of new suggestions ---------- */
const inbox=document.createElement('a');inbox.className='ac-inbox';inbox.href='admin.html';inbox.hidden=true;inbox.setAttribute('aria-label','Suggestions inbox');
inbox.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 13l3-8h12l3 8v6H3z"/><path d="M3 13h5l1 3h6l1-3h5"/></svg><span class="ac-lbl">Inbox</span><b class="ac-count" hidden></b>';
if(nav)nav.insertBefore(inbox,btn);
async function checkAdmin(){if(!user){inbox.hidden=true;return}
 /* Supabase query builders only support await/then, not .catch, so use try/catch */
 let ok=false;try{const r=await sb.rpc('is_admin');ok=!!(r&&r.data)}catch(e){}inbox.hidden=!ok;if(!ok)return;
 let count=0;try{let r=await sb.from('suggestions').select('id',{count:'exact',head:true}).eq('is_read',false);if(r.error)r=await sb.from('suggestions').select('id',{count:'exact',head:true}).eq('status','new');count=r.count||0}catch(e){}
 const c=inbox.querySelector('.ac-count');c.hidden=!count;c.textContent=count>99?'99+':count||'';inbox.setAttribute('aria-label','Suggestions inbox'+(count?', '+count+' unread':''))}

function paint(){btn.classList.toggle('in',!!user);const l=btn.querySelector('.ac-lbl');
 if(user){l.textContent=name().split(' ')[0];btn.setAttribute('aria-label','Your account: '+name());const av=avatar();let im=btn.querySelector('img');if(av){if(!im){im=document.createElement('img');im.alt='';im.referrerPolicy='no-referrer';btn.prepend(im)}im.src=av}}
 else{l.textContent='Sign in';btn.setAttribute('aria-label','Sign in');const im=btn.querySelector('img');if(im)im.remove()}}
btn.addEventListener('click',()=>{if(!ready)return;[si,me,sg].forEach(o=>{if(!o.el.hidden)o.close()});if(user){drawMe();me.open()}else{drawSignIn();si.open()}});
/* ---------- load Supabase only when it is set up ---------- */
const s=document.createElement('script');s.src='https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.121.0/dist/umd/supabase.js';s.integrity='sha384-8iyj9fdzaHyaEbnrpV+/XO7DfQDpyCLUCXjvf8ZUSCdo2V6Tl2aFEkgp+PKsaN+p';s.crossOrigin='anonymous';s.async=true;
s.onload=async()=>{sb=window.supabase.createClient(C.supabaseUrl,C.supabaseAnonKey,{auth:{persistSession:true,detectSessionInUrl:true,flowType:'pkce'}});ready=true;
 const {data}=await sb.auth.getSession();user=data.session&&data.session.user;paint();if(user){pull();checkAdmin()};fire()
 sb.auth.onAuthStateChange((ev,session)=>{const was=user;user=session&&session.user;paint();if(!!was!==!!user)fire();if(!user)inbox.hidden=true;if(user&&!was){pull();si.close();checkAdmin()}
  if(ev==='SIGNED_IN'){try{const h=sessionStorage.getItem('cj-after-signin');sessionStorage.removeItem('cj-after-signin');if(h&&!location.hash)location.hash=h}catch(x){}}})};
s.onerror=()=>{btn.hidden=true};document.head.appendChild(s);
})();
