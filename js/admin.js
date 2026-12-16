/* Suggestions inbox for the site owner. Data access is protected by the rules in supabase/admin.sql:
   only accounts listed in the admins table can read or change other people's suggestions. */
(function(){
const C=window.CJ_CONFIG||{},app=document.getElementById('app'),meBox=document.getElementById('me');
const esc=s=>String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
const STATUSES=[['new','New'],['reading','Reading'],['planned','Planned'],['added','Added'],['declined','Declined']];
const KINDS={'new case':'New case','correction':'Correction','feature':'Feature','other':'Other'};
const slug=s=>s.normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase().replace(/&/g,' and ').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
const ago=d=>{const s=(Date.now()-new Date(d))/1000;if(s<60)return'just now';if(s<3600)return Math.floor(s/60)+' min ago';if(s<86400)return Math.floor(s/3600)+' h ago';if(s<86400*7)return Math.floor(s/86400)+' d ago';return new Date(d).toLocaleDateString(undefined,{day:'numeric',month:'short',year:'numeric'})};
if(!C.supabaseUrl||!C.supabaseAnonKey||!window.supabase){app.innerHTML='<p class="state">Accounts are not set up yet. See ACCOUNTS-SETUP.md.</p>';return}
const sb=window.supabase.createClient(C.supabaseUrl,C.supabaseAnonKey,{auth:{persistSession:true,detectSessionInUrl:true,flowType:'pkce'}});
let user=null,rows=[],view={status:'new',kind:'',q:'',sort:'new',unread:false},open=null,noReadCol=false;
const PROV={google:'Google',github:'GitHub',discord:'Discord',facebook:'Facebook'};
function signedOut(){meBox.innerHTML='';app.innerHTML=`<section class="gate"><h1>Suggestions inbox</h1><p>Sign in with the account you use as the site owner.</p><div class="provs">${(C.providers||[]).map(p=>`<button type="button" data-p="${p}">Continue with ${PROV[p]||p}</button>`).join('')}</div></section>`;
 app.querySelectorAll('[data-p]').forEach(b=>b.onclick=()=>{if(location.protocol==='file:'){alert('Open this page on the live site to sign in.');return}sb.auth.signInWithOAuth({provider:b.dataset.p,options:{redirectTo:location.origin+location.pathname}})})}
function header(){const m=user.user_metadata||{};meBox.innerHTML=`${m.avatar_url?`<img src="${esc(m.avatar_url)}" alt="" referrerpolicy="no-referrer">`:''}<span>${esc(m.full_name||m.name||user.email)}</span><button type="button" id="out">Sign out</button>`;
 document.getElementById('out').onclick=()=>sb.auth.signOut()}
async function start(){header();const {data:ok,error}=await sb.rpc('is_admin');
 if(error||!ok){app.innerHTML=`<section class="gate"><h1>Owner only</h1><p>This page is only for the site owner. If that is you, run <code>supabase/admin.sql</code> in Supabase while signed in with this account's email (<b>${esc(user.email||'unknown')}</b>), then refresh.</p><p><a href="./">← Back to the site</a></p></section>`;return}
 await load()}
async function load(){const {data,error}=await sb.from('suggestions').select('*').order('created_at',{ascending:false}).limit(1000);
 if(error){app.innerHTML=`<p class="state">Could not load suggestions: ${esc(error.message)}</p>`;return}rows=data||[];noReadCol=rows.length>0&&!('is_read' in rows[0]);draw()}
async function setRead(ids,val){if(!ids.length)return;if(noReadCol){draw();return}
 const prev=ids.map(id=>[id,rows.find(r=>r.id===id).is_read]);rows.forEach(r=>{if(ids.includes(r.id))r.is_read=val});draw();
 const {error}=await sb.from('suggestions').update({is_read:val}).in('id',ids);
 if(error){prev.forEach(([id,v])=>{const r=rows.find(x=>x.id===id);if(r)r.is_read=v});if(/is_read/.test(error.message))noReadCol=true;draw();if(!noReadCol)alert('Could not update: '+error.message)}}
function filtered(){const q=view.q.toLowerCase();let r=rows.filter(s=>(!view.unread||!s.is_read)&&(view.status==='all'||s.status===view.status)&&(!view.kind||s.kind===view.kind)&&(!q||[s.title,s.body,s.display_name,s.email,s.case_name,s.reply].join(' ').toLowerCase().includes(q)));
 if(view.sort==='old')r=r.slice().reverse();return r}
let pollRows=null,pollSort='votes',pollQ='';
async function drawPolls(){
 if(pollRows===null){app.innerHTML='<p class="state">Loading poll results…</p>';const {data,error}=await sb.rpc('belief_ranking');
  if(error){app.innerHTML=`<div class="head"><h1>Poll results</h1><div class="head-acts"><button type="button" class="ghost" id="back">← Suggestions</button></div></div><p class="warn">Could not load votes: ${esc(error.message)}. Run <code>supabase/beliefs.sql</code> once in the Supabase SQL Editor.</p>`;app.querySelector('#back').onclick=()=>{view.polls=false;draw()};return}
  pollRows=(data||[]).map(r=>({...r,p:r.total?Math.round(r.yes*100/r.total):0}))}
 let r=pollRows.filter(x=>!pollQ||x.case_name.toLowerCase().includes(pollQ.toLowerCase()));
 r=r.slice().sort(pollSort==='most'?(a,b)=>b.p-a.p||b.total-a.total:pollSort==='least'?(a,b)=>a.p-b.p||b.total-a.total:pollSort==='name'?(a,b)=>a.case_name.localeCompare(b.case_name):(a,b)=>b.total-a.total);
 const votes=pollRows.reduce((s,x)=>s+x.total,0);
 app.innerHTML=`<div class="head"><h1>Poll results <span class="unread-n">${votes} votes on ${pollRows.length} cases</span></h1><div class="head-acts"><button type="button" class="ghost" id="back">← Suggestions</button><button type="button" class="ghost" id="prefresh">↻ Refresh</button></div></div>
 <p class="sub">Answers to "Did you believe this?" asked before readers see the evidence. Each signed-in reader has one vote per case.</p>
 <div class="tools"><input id="pq" type="search" placeholder="Search cases" value="${esc(pollQ)}"><select id="psort">${[['votes','Most votes'],['most','Most believed'],['least','Least believed'],['name','A to Z']].map(([k,l])=>`<option value="${k}"${pollSort===k?' selected':''}>${l}</option>`).join('')}</select></div>
 ${r.length?`<table class="polls"><thead><tr><th>Case</th><th>Believed</th><th>Yes</th><th>No</th><th>Total</th></tr></thead><tbody>${r.map(x=>`<tr><td><a href="./#view/${slug(x.case_name)}" target="_blank" rel="noopener">${esc(x.case_name)}</a></td><td><span class="pbar"><span style="width:${x.p}%"></span></span> ${x.p}%</td><td>${x.yes}</td><td>${x.no}</td><td>${x.total}</td></tr>`).join('')}</tbody></table>`:`<p class="empty">${pollRows.length?'No case matches your search.':'No votes yet. They will appear here when readers answer the poll on case pages.'}</p>`}`;
 app.querySelector('#back').onclick=()=>{view.polls=false;draw()};
 app.querySelector('#prefresh').onclick=()=>{pollRows=null;drawPolls()};
 app.querySelector('#psort').onchange=e=>{pollSort=e.target.value;drawPolls()};
 const q=app.querySelector('#pq');q.oninput=()=>{pollQ=q.value;const p=q.selectionStart;drawPolls();const n=app.querySelector('#pq');n.focus();n.setSelectionRange(p,p)}}
function draw(){if(view.polls){drawPolls();return}const count=st=>rows.filter(s=>st==='all'||s.status===st).length,list=filtered();
 const unread=rows.filter(s=>!s.is_read).length;
 app.innerHTML=`<div class="head"><h1>Suggestions${unread?` <span class="unread-n">${unread} unread</span>`:''}</h1><div class="head-acts"><button type="button" class="ghost" id="allread"${list.some(s=>!s.is_read)?'':' disabled'}>✓ Mark all as read</button><button type="button" class="ghost" id="refresh">↻ Refresh</button><button type="button" class="ghost" id="polls">Poll results</button></div></div>${noReadCol?'<p class="warn">To use read and unread, run <code>supabase/read.sql</code> once in the Supabase SQL Editor.</p>':''}
 <nav class="tabs" role="tablist">${[...STATUSES,['all','All']].map(([k,l])=>`<button type="button" role="tab" aria-selected="${view.status===k}" data-s="${k}" class="tab st-${k}">${l}<span>${count(k)}</span></button>`).join('')}</nav>
 <div class="tools"><input id="q" type="search" placeholder="Search title, text, name or case" value="${esc(view.q)}"><select id="kind"><option value="">All types</option>${Object.entries(KINDS).map(([k,l])=>`<option value="${k}"${view.kind===k?' selected':''}>${l}</option>`).join('')}</select><select id="sort"><option value="new">Newest first</option><option value="old"${view.sort==='old'?' selected':''}>Oldest first</option></select><label class="only"><input type="checkbox" id="unread"${view.unread?' checked':''}> Unread only</label></div>
 <div class="list">${list.length?list.map(card).join(''):`<p class="empty">${rows.length?'Nothing here. Try another tab or search.':'No suggestions yet. They will appear here when visitors send them.'}</p>`}</div>`;
 app.querySelector('#refresh').onclick=load;app.querySelector('#polls').onclick=()=>{view.polls=true;drawPolls()};app.querySelector('#unread').onchange=e=>{view.unread=e.target.checked;draw()};
 app.querySelector('#allread').onclick=()=>setRead(list.filter(s=>!s.is_read).map(s=>s.id),true);
 app.querySelectorAll('.tab').forEach(b=>b.onclick=()=>{view.status=b.dataset.s;open=null;draw()});
 const q=app.querySelector('#q');q.oninput=()=>{view.q=q.value;const p=q.selectionStart;draw();const n=app.querySelector('#q');n.focus();n.setSelectionRange(p,p)};
 app.querySelector('#kind').onchange=e=>{view.kind=e.target.value;draw()};app.querySelector('#sort').onchange=e=>{view.sort=e.target.value;draw()};
 app.querySelectorAll('.card').forEach(wire)}
function card(s){const o=open===s.id;
 return `<article class="card${o?' open':''}${s.is_read?'':' unread'}" data-id="${s.id}"><button type="button" class="rd" title="${s.is_read?'Mark as unread':'Mark as read'}" aria-label="${s.is_read?'Mark as unread':'Mark as read'}">${s.is_read?'<svg viewBox="0 0 24 24"><path d="M3 9l9-6 9 6v11H3z"/><path d="M3 9l9 6 9-6"/></svg>':'<svg viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/></svg>'}<span>${s.is_read?'Mark unread':'Mark read'}</span></button><button type="button" class="sum" aria-expanded="${o}">${s.is_read?'':'<i class="dot" aria-label="Unread"></i>'}<span class="pill st-${esc(s.status)}">${esc(s.status)}</span><span class="kind">${esc(KINDS[s.kind]||s.kind)}</span><b class="title">${esc(s.title)}</b><span class="meta">${esc(s.display_name||'Someone')} · ${ago(s.created_at)}</span>${o?'':`<span class="peek">${esc(s.body)}</span>`}</button>
 ${o?`<div class="detail"><p class="body">${esc(s.body)}</p>
 <dl class="facts"><dt>From</dt><dd>${esc(s.display_name||'Unknown')}${s.email?` · <a href="mailto:${esc(s.email)}?subject=${encodeURIComponent('Re: '+s.title)}">${esc(s.email)}</a>`:''}</dd><dt>Sent</dt><dd>${new Date(s.created_at).toLocaleString()}</dd>${s.case_name?`<dt>Case</dt><dd><a href="./#view/${slug(s.case_name)}" target="_blank" rel="noopener">${esc(s.case_name)} ↗</a></dd>`:''}${s.updated_at?`<dt>Answered</dt><dd>${new Date(s.updated_at).toLocaleString()}</dd>`:''}</dl>
 <div class="label">Status</div><div class="seg" role="radiogroup">${STATUSES.map(([k,l])=>`<button type="button" role="radio" aria-checked="${s.status===k}" data-v="${k}" class="st-${k}">${l}</button>`).join('')}</div>
 <label class="label" for="r${s.id}">Reply to the sender <span>(shown in their account)</span></label><textarea id="r${s.id}" rows="4" placeholder="Thanks! I've added this case.">${esc(s.reply||'')}</textarea>
 <div class="acts"><button type="button" class="save">Save</button><span class="saved" aria-live="polite"></span><button type="button" class="del">Delete</button></div></div>`:''}</article>`}
function wire(el){const id=+el.dataset.id,s=rows.find(r=>r.id===id);
 el.querySelector('.rd').onclick=e=>{e.stopPropagation();setRead([id],!s.is_read)};
 el.querySelector('.sum').onclick=()=>{open=open===id?null:id;if(open===id&&!s.is_read&&!noReadCol){setRead([id],true)}draw();const n=app.querySelector(`.card[data-id="${id}"]`);if(n&&open)n.scrollIntoView({block:'nearest'})};
 if(open!==id)return;let status=s.status;
 el.querySelectorAll('.seg button').forEach(b=>b.onclick=()=>{status=b.dataset.v;el.querySelectorAll('.seg button').forEach(x=>x.setAttribute('aria-checked',x===b));el.querySelector('.saved').textContent='Not saved yet'});
 el.querySelector('textarea').oninput=()=>{el.querySelector('.saved').textContent='Not saved yet'};
 el.querySelector('.save').onclick=async()=>{const b=el.querySelector('.save'),reply=el.querySelector('textarea').value.trim()||null;b.disabled=true;
  const upd={status,reply,updated_at:new Date().toISOString()};if(!noReadCol)upd.is_read=true;
  const {error}=await sb.from('suggestions').update(upd).eq('id',id);b.disabled=false;
  if(error){el.querySelector('.saved').textContent='Could not save: '+error.message;return}
  Object.assign(s,upd);el.querySelector('.saved').textContent='Saved ✓';setTimeout(draw,700)};
 const d=el.querySelector('.del');d.onclick=async()=>{if(!d.dataset.sure){d.dataset.sure=1;d.textContent='Press again to delete';return}
  const {error}=await sb.from('suggestions').delete().eq('id',id);if(error){el.querySelector('.saved').textContent='Could not delete: '+error.message;return}rows=rows.filter(r=>r.id!==id);open=null;draw()}}
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&open!=null&&!e.target.closest('textarea')){open=null;draw()}});
window.addEventListener('focus',()=>{if(user&&open==null&&rows.length)load()});
sb.auth.onAuthStateChange((ev,ses)=>{const was=user;user=ses&&ses.user;if(user&&!was)start();if(!user)signedOut()});
sb.auth.getSession().then(({data})=>{user=data.session&&data.session.user;user?start():signedOut()});
})();
