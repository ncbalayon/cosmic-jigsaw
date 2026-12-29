/* Checks the Cosmic Jigsaw data for mistakes before you publish.
   Run from the repo folder:  node tools/check-data.js
   It loads the data files the same way index.html does, then reports:
   - links, people/checkers and trails that point to a case name that does not exist
   - duplicate case or people names
   - cases whose illustration key has no drawing in js/board/art.js
   - evidence lines whose citation numbers point past the case's source list
   - what's-new and world-map entries for missing cases */
const fs=require('fs'),path=require('path'),vm=require('vm');
const root=path.join(__dirname,'..');
const html=fs.readFileSync(path.join(root,'index.html'),'utf8');
const files=[...html.matchAll(/<script src="(js\/board\/(?:data\/[^"]+|art\.js))"/g)].map(m=>m[1]);
let code=files.map(f=>fs.readFileSync(path.join(root,f),'utf8')).join('\n;\n');
code+='\n;globalThis.__d={T,LINKS,NODES,TRAILS,WHATS_NEW:typeof WHATS_NEW!=="undefined"?WHATS_NEW:[],PLACES:typeof PLACES!=="undefined"?PLACES:{},ART:typeof ART!=="undefined"?ART:{}};';
const ctx={console,window:{},document:{createElement:()=>({}),querySelector:()=>null},navigator:{}};ctx.globalThis=ctx;ctx.window=ctx;
vm.createContext(ctx);vm.runInContext(code,ctx);
const {T,LINKS,NODES,TRAILS,WHATS_NEW,PLACES,ART}=ctx.__d;
const cases=new Set(T.map(t=>t.n)),all=new Set([...cases,...NODES.map(n=>n.n)]),bad=[];
LINKS.forEach(l=>[l[0],l[1]].forEach(n=>{if(!cases.has(n))bad.push('link -> missing case: '+n)}));
NODES.forEach(x=>(x.to||[]).forEach(n=>{if(!cases.has(n))bad.push('person/checker "'+x.n+'" -> missing case: '+n)}));
TRAILS.forEach(tr=>tr.steps.forEach(n=>{if(!all.has(n))bad.push('trail "'+tr.n+'" -> missing step: '+n)}));
const dup=a=>a.filter((n,i)=>a.indexOf(n)!==i);
dup(T.map(t=>t.n)).forEach(n=>bad.push('duplicate case: '+n));
dup(NODES.map(t=>t.n)).forEach(n=>bad.push('duplicate person/checker: '+n));
T.forEach(t=>{(t.m||[]).forEach(m=>{if(m.t==='svg'&&Object.keys(ART).length&&!(m.k in ART))bad.push('case "'+t.n+'" uses missing art key: '+m.k)});
 (t.ci||[]).forEach(a=>a.forEach(i=>{if(i>=(t.src||[]).length)bad.push('case "'+t.n+'" cites source '+i+' but has '+(t.src||[]).length)}));
 if(t.ci&&t.ev&&t.ci.length!==t.ev.length)bad.push('case "'+t.n+'" has '+t.ev.length+' evidence lines but '+t.ci.length+' citation lists')});
WHATS_NEW.forEach(g=>g.n.forEach(n=>{if(!cases.has(n))bad.push("what's new -> missing case: "+n)}));
Object.keys(PLACES).forEach(n=>{if(!cases.has(n))bad.push('world map -> missing case: '+n)});
console.log('cases',T.length,'| links',LINKS.length,'| people and checkers',NODES.length,'| trails',TRAILS.length);
console.log(bad.length?'PROBLEMS:\n - '+bad.join('\n - '):'No problems found.');
process.exitCode=bad.length?1:0;
