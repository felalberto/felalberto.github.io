const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const {createPack}=require('../engine-lab/preview-packs.js');
const Core=require('./core.js'),E=require('./math-evidence.js');
const player=fs.readFileSync(path.join(__dirname,'player.js'),'utf8');
class El{
 constructor(tag='div'){this.tag=tag;this.className='';this.children=[];this.dataset={};this.attrs={};this.style={};this.hidden=false;this.disabled=false;this.textContent='';this.classList={toggle(){}}}
 append(...a){this.children.push(...a)}appendChild(a){this.children.push(a)}replaceChildren(...a){this.children=a}
 setAttribute(k,v){this.attrs[k]=v}addEventListener(k,cb){this['event_'+k]=cb}
 querySelector(s){return this.children.find(e=>s.startsWith('.')?e.className===s.slice(1):e.tag===s)??null}
 querySelectorAll(s){return this.children.flatMap(e=>e.tag===s?[e]:e.querySelectorAll(s))}
}
function harness(pack){
 const els={},timers=new Map();let timerId=0;
 const ctx=vm.createContext({LessonPack:pack,document:{getElementById:id=>els[id]??(els[id]=new El()),createElement:t=>new El(t)},window:{scrollTo(){},confirm(){return true}},setTimeout:f=>{timers.set(++timerId,f);return timerId},clearTimeout:id=>timers.delete(id),console});
 const run=s=>vm.runInContext(s,ctx);run(player);
 const flush=()=>{let n=0;while(timers.size&&n++<500){let [id,cb]=timers.entries().next().value;timers.delete(id);cb()}assert.ok(n<500)};
 const solve=()=>run('run.values=run.q.answer.slice();run.answers=C.E.examples(run.q);submit()');
 const train=()=>{assert.equal(run('run.phase'),'do');assert.equal(els.primary.disabled,true);flush();assert.equal(run('run.demoDone'),true);run('submit()');assert.equal(run('run.phase'),'we');assert.equal(els.challenge.hidden,true);solve();run('submit()');assert.equal(run('run.phase'),'you');assert.equal(run('run.checkpoint.coins'),6)};
 return {run,els,solve,train,flush};
}
let count=0;
for(const kind of ['garden','studio']){
 const pack=createPack(kind,class{draw(){}}),C=pack.curriculum,id=C.core[0];
 assert.ok(C.unlocked(id,new Set()));assert.ok(!C.unlocked(id+100,new Set()));assert.equal(C.nextCore(id),null);
 for(let t=0;t<3;t++){
  const bank=C.bank(id,t),bag={},seen=new Set();
  assert.ok(bank.length>=6);assert.equal(bank.length,new Set(bank.map(q=>q.signature)).size);
  for(const q of bank){
   count++;const m=pack.models[q.model];
   for(const vals of [q.answer,q.initial,q.guide])assert.ok(vals.every((x,i)=>Number.isInteger(x)&&x>=m.min(q,i)&&x<=m.max(q,i)));
   assert.ok(C.checkModel(q,q.answer));assert.ok(!C.checkModel(q,q.initial));
   assert.ok(E.assess(q,E.examples(q),q.answer).ok);
   for(let i=0;i<q.fields.length;i++){const a=E.examples(q);a[i]='wrong';assert.ok(!E.assess(q,a,q.answer).ok)}
   if(kind==='garden'){assert.equal(Number(q.fields[1].sample),q.width*(q.rows+1));assert.equal(Number(q.fields[2].sample),q.width*(q.rows+2));assert.ok(q.width*(q.rows+2)<=100)}
   else {assert.equal(q.answer[0]*q.denoms[1],q.answer[1]*q.denoms[0]);assert.ok(q.denoms.every(d=>[2,3,4,5,6,8,10,12].includes(d)))}
  }
  for(let i=0;i<6;i++){const q=C.freshQuestion(id,t,bag,()=>.42,seen);assert.ok(!seen.has(q.signature));seen.add(q.signature)}
 }
 const {run,els,solve,train,flush}=harness(pack);assert.equal(els.unitProgress.textContent,'0 / 1');assert.equal(els.finalButton.disabled,true);
 run('beginFinal()');assert.equal(run('run'),null);
 run('openLesson('+id+')');train();
 const first=run('run.q.signature');
 // Model correct + wrong written response never promotes, corrected attempt gives no streak.
 run('run.values=run.q.answer.slice();run.answers=run.q.fields.map(()=>"wrong");submit()');
 assert.equal(run('run.checkpoint.coins'),3);assert.equal(run('evidence.at(-1).errorType'),'response');solve();
 assert.equal(run('run.checkpoint.streak'),0);run('submit()');assert.equal(run('run.tier'),0);assert.notEqual(run('run.q.signature'),first);
 // Written response correct + incorrect model never promotes either.
 run('run.values=run.q.initial.slice();run.answers=C.E.examples(run.q);submit()');assert.equal(run('run.checkpoint.status'),'review');
 assert.equal(run('evidence.at(-1).errorType'),'model');run('submit()');assert.equal(run('run.phase'),'do');assert.equal(run('run.tier'),0);train();
 for(let t=0;t<3;t++){
  assert.equal(run('run.tier'),t);solve();assert.equal(run('run.checkpoint.streak'),1);assert.equal(run('run.checkpoint.coins'),10);run('submit()');solve();assert.equal(run('run.checkpoint.status'),'pass');run('submit()');
 }
 assert.equal(run('cleared.has('+id+')'),true);assert.ok(run('run.independent.size')>=5);assert.equal(els.nextLesson.hidden,true);
 run("showView('lessons')");assert.equal(els.finalButton.disabled,false);run('beginFinal()');const previous=run('run.q.signature');
 run('run.answers=run.q.fields.map(()=>"wrong");submit()');assert.equal(run('finalState.passed.size'),0);run('submit()');run('beginFinal()');assert.notEqual(run('run.q.signature'),previous);solve();run('submit()');assert.equal(run('finalState.passed.size'),1);
 run("showView('evidence')");assert.equal(els.metricLessons.textContent,1);assert.equal(els.metricFinal.textContent,'1 / 1');assert.ok(run('evidence.every(e=>e.packId===Pack.id && e.lessonKey && e.modelComponents.length)'));
 assert.equal(run('evidence.at(-1).coinsAfter'),null);
}
const baseLesson=id=>({id,title:'Test',objective:'Test',standard:'Test',model:'array',optional:id===4});
const different=Core.createCurriculum({lessons:[baseLesson(1),baseLesson(4),baseLesson(5)],scenario:()=>{},checkModel:()=>true,E});
assert.deepEqual(different.core,[1,5]);assert.equal(different.nextCore(1),5);assert.equal(different.unlocked(5,new Set([1])),true);assert.equal(different.unlocked(4,new Set([1])),false);assert.equal(different.unlocked(4,new Set([1,5])),true);
assert.throws(()=>Core.createCurriculum({lessons:[baseLesson(1),baseLesson(1)],scenario:()=>{},checkModel:()=>true,E}),/Invalid lesson pack/);
assert.throws(()=>Core.createCurriculum({lessons:[baseLesson(1)],scenario:()=>{},checkModel:()=>true,E,rules:{minimum:900}}),/Invalid challenge rules/);
// Verify 3D scene geometry and input target coverage in each preview.
const wctx=vm.createContext({document:{createElement:()=>new El()},Math,Float32Array,devicePixelRatio:1});
for(const file of ['renderer.js','../engine-lab/preview-world.js'])vm.runInContext(fs.readFileSync(path.join(__dirname,file),'utf8'),wctx);
for(const kind of ['garden','studio']){
 const p=createPack(kind,class{}),id=p.curriculum.core[0];
 for(let tier=0;tier<3;tier++){
  wctx.q=p.curriculum.scenario(id,tier,111);
  const m=vm.runInContext(`(()=>{let n=0,w=Object.create(PreviewWorkbench.prototype);w.canvas={clientWidth:800,clientHeight:500};w.labels={replaceChildren(){},append(){}};w.r={begin(){return true},draw(mesh,...args){if(!args.slice(0,6).every(Number.isFinite))throw Error('invalid geometry');n++},project(){return [100,100,1]}};w.draw(q,q.answer,'do',.4);return {n,hits:w.hit.length}})()`,wctx);
  assert.ok(m.n>100&&m.hits>0);
 }
}
console.log('PASS: '+count+' distinct scenarios across six preview tier banks, same lesson player for both packs; constructed evidence, correction penalties, same-tier review, all tier gates, checkpoint retry, schema, non-contiguous lesson IDs, optional gates, and both 3D model scenes.');
// Browser scripts share the same global lexical environment: check all three real HTML script orders.
for(const page of ['../pizza-unit/index.html','../engine-lab/garden.html','../engine-lab/studio.html']){
 const filename=path.resolve(__dirname,page),html=fs.readFileSync(filename,'utf8'),elements={};
 const document={documentElement:{dataset:{demo:page.includes('studio')?'studio':'garden'}},body:{insertAdjacentHTML(where,content){assert.ok(content.includes('id="lessonView"'))}},getElementById:id=>elements[id]??(elements[id]=new El()),createElement:t=>new El(t)};
 const ctx=vm.createContext({document,window:{scrollTo(){},confirm(){return true}},setTimeout(){return 1},clearTimeout(){},console,structuredClone});
 for(const [,src] of html.matchAll(/<script src="([^"]+)"><\/script>/g)){
   const script=path.resolve(path.dirname(filename),src.split('?')[0]);
   vm.runInContext(fs.readFileSync(script,'utf8'),ctx,{filename:script});
 }
 assert.ok(elements.unitTitle.textContent!==''&&elements.unitTitle.textContent!=='Learning City');
 assert.ok(elements.lessonList.children.length>0);
 console.log('PASS browser script order and initialization: '+page);
}
// Orthographic studio comparison: equal world lengths appear equal at any row depth;
// convert a projected cell back to its correct physical point for touch selection.
const opt=vm.runInContext(`(()=>{
 const eye=[0,8.7,7.5],at=[0,1,-.6],W=800,H=500,half=5;
 const m=mul(orthographic(half,W/H,.1,160),look(eye,at));
 const screen=(x,y,z)=>{const p=point(m,[x,y,z]);return[(p[0]/p[3]+1)*W/2,(1-p[1]/p[3])*H/2]};
 const a=screen(-3.1,1.34,-1.5),b=screen(3.1,1.34,-1.5),c=screen(-3.1,1.34,.2),d=screen(3.1,1.34,.2);
 const sample=screen(1.25,1.34,.2),pick=rayPlane(eye,at,.82,W,H,...sample,1.34,half);
 return {len1:b[0]-a[0],len2:d[0]-c[0],start1:a[0],start2:c[0],pick};
})()`,wctx);
assert.ok(Math.abs(opt.len1-opt.len2)<1e-6);assert.ok(Math.abs(opt.start1-opt.start2)<1e-6);
assert.ok(Math.abs(opt.pick[0]-1.25)<1e-5&&Math.abs(opt.pick[1]-.2)<1e-5);
console.log('PASS: equal strip display lengths, aligned endpoints and orthographic pointer projection.');
