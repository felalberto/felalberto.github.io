const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),C=require('./curriculum.js');
assert.equal(C.lessons.length,20);assert.equal(C.lessons.filter(l=>!l.optional).length,18);
let generated=0;
for(const l of C.lessons)for(let tier=0;tier<3;tier++){
 const bank=C.bank(l.id,tier);assert.ok(bank.length>=6,l.id+':'+tier);
 assert.equal(new Set(bank.map(q=>q.signature)).size,bank.length);
 for(const q of bank){
  generated++;assert.equal(q.id,l.id);assert.equal(q.tier,tier);
  for(const values of [q.answer,q.initial,q.guide]){assert.equal(values.length,q.answer.length);assert.ok(values.every(n=>Number.isInteger(n)&&n>=0&&n<=(q.model==='line'?q.max:q.model==='plot'?10:q.denom)),JSON.stringify(q))}
  assert.ok(C.checkModel(q,q.answer));const invalid=q.answer.slice();invalid[0]++;assert.equal(C.checkModel(q,invalid),false);
  assert.ok(q.options.length>=3);assert.equal(new Set(q.options).size,q.options.length);assert.equal(q.options.filter(o=>o===q.correctChoice).length,1);
  if(l.id===13)assert.equal(C.sum(q.answer),[4,6,8][tier]);
  if(l.id===16)assert.ok(C.sum(q.answer)<=100);
  if(l.id===17)assert.ok(C.sum(q.answer)>100);
  if(l.id===1||l.id===2)assert.ok(q.answer.every(n=>n===1));
  if(l.id===7)assert.ok(q.answer.filter(n=>n>0).length>=2);
  assert.ok(C.E.assess(q,C.E.examples(q),q.answer).ok,JSON.stringify(q));assert.equal(C.E.assess(q,q.fields.map(()=>''),q.answer).ok,false);
  for(let i=0;i<q.fields.length;i++){let a=C.E.examples(q);a[i]='nonsense';assert.equal(C.E.assess(q,a,q.answer).ok,false)}
  if(q.model==='slices'||q.model==='groups'||q.model==='grid')assert.ok(q.answer.length<=6);
 }
 const bags={},recent=[];for(let i=0;i<bank.length+5;i++){let q=C.freshQuestion(l.id,tier,bags,()=>.35);assert.ok(!recent.includes(q.signature));recent.push(q.signature);if(recent.length>4)recent.shift()}
}
let cp=C.newCheckpoint();cp=C.score(cp,true,1);assert.equal(cp.coins,10);cp=C.score(cp,true,1);assert.equal(cp.status,'pass');assert.equal(cp.coins,14);
cp=C.newCheckpoint();cp=C.score(cp,false,1);assert.equal(cp.coins,3);assert.equal(cp.streak,0);cp=C.score(cp,true,2);assert.equal(cp.coins,3);assert.equal(cp.streak,0);cp=C.score(cp,false,1);assert.equal(cp.status,'review');
cp=C.newCheckpoint();cp=C.score(cp,true,1);cp=C.score(cp,false,1);cp=C.score(cp,true,2);cp=C.score(cp,true,1);cp=C.score(cp,true,1);assert.equal(cp.coins,11);assert.equal(cp.status,'pass');
cp=C.newCheckpoint();cp=C.score(cp,true,1);cp=C.score(cp,false,1);cp=C.score(cp,false,2);cp=C.score(cp,true,3);cp=C.score(cp,true,1);cp=C.score(cp,false,1);cp=C.score(cp,true,2);cp=C.score(cp,true,1);cp=C.score(cp,true,1);assert.equal(cp.status,'review');assert.equal(cp.coins,5);
const cleared=new Set();assert.ok(C.unlocked(1,cleared));assert.ok(!C.unlocked(2,cleared));assert.ok(!C.unlocked(19,cleared));cleared.add(1);assert.ok(C.unlocked(2,cleared));assert.ok(!C.unlocked(3,cleared));for(let id=2;id<=18;id++)cleared.add(id);assert.ok(C.unlocked(19,cleared)&&C.unlocked(20,cleared));
// Simulate actual page logic, including complete unit traversal and targeted review.
class El{
 constructor(tag='div',cls=''){this.tag=tag;this.className=cls;this.children=[];this.dataset={};this.attrs={};this.style={};this.hidden=false;this.disabled=false;this.textContent='';this.classList={toggle(){}}}
 append(...a){this.children.push(...a)}appendChild(a){this.children.push(a)}replaceChildren(...a){this.children=a}
 setAttribute(k,v){this.attrs[k]=v}addEventListener(k,cb){this['event_'+k]=cb}
 querySelector(s){return this.children.find(e=>s.startsWith('.')?e.className===s.slice(1):e.tag===s)??null}
 querySelectorAll(s){return this.children.flatMap(e=>e.tag===s?[e]:e.querySelectorAll(s))}
}
const els={},timers=new Map();let timerId=0;
const ctx=vm.createContext({LessonPack:require('./pack.js')(class{draw(){}}),document:{getElementById:id=>els[id]??(els[id]=new El()),createElement:t=>new El(t)},window:{scrollTo(){},confirm(){return true}},PizzaWorkbench:class{draw(){}},setTimeout:f=>{timers.set(++timerId,f);return timerId},clearTimeout:id=>timers.delete(id),console});
const run=s=>vm.runInContext(s,ctx);run(fs.readFileSync(path.join(__dirname,'../engine/player.js'),'utf8'));
function flush(){let n=0;while(timers.size&&n++<500){let [id,cb]=timers.entries().next().value;timers.delete(id);cb()}assert.ok(n<500)}
function solve(){run('run.values=run.q.answer.slice();run.answers=C.E.examples(run.q);submit()')}
function train(){assert.equal(run('run.phase'),'do');assert.equal(els.primary.disabled,true);flush();assert.equal(run('run.demoDone'),true);assert.equal(els.primary.disabled,false);run('submit()');assert.equal(run('run.phase'),'we');solve();assert.equal(run('run.locked'),true);run('submit()');assert.equal(run('run.phase'),'you')}
run('openLesson(2)');assert.equal(run('run'),null);run('openLesson(1)');train();
const first=run('run.q.signature');run('run.answers=run.q.fields.map(()=>"0");submit()');assert.equal(run('run.checkpoint.coins'),3);solve();assert.equal(run('run.checkpoint.streak'),0);run('submit()');assert.notEqual(run('run.q.signature'),first);run('run.answers=run.q.fields.map(()=>"0");submit()');assert.equal(run('run.checkpoint.status'),'review');run('submit()');assert.equal(run('run.phase'),'do');train();
for(let id=1;id<=18;id++){
 if(id>1){run('openLesson('+id+')');train()}
 for(let t=0;t<3;t++){assert.equal(run('run.tier'),t);assert.equal(run('run.phase'),'you');solve();run('submit()');solve();assert.equal(run('run.checkpoint.status'),'pass');run('submit()')}
 assert.equal(run('cleared.has('+id+')'),true);assert.equal(run('run.completed'),true);
 if(id<18)assert.equal(run('C.unlocked('+Number(id+1)+',cleared)'),true);
}
assert.equal(run('cleared.size'),18);
// A failed checkpoint does not revoke lessons. Retry only missed topic with a fresh question.
run('beginFinal()');assert.equal(run('run.final'),true);const badSignature=run('run.q.signature');run('run.answers=run.q.fields.map(()=>"0");submit()');assert.equal(run('finalState.passed.size'),0);run('submit()');for(let i=1;i<20;i++){solve();run('submit()')}assert.equal(run('finalState.passed.size'),19);assert.equal(run('cleared.size'),18);run('beginFinal()');assert.notEqual(run('run.q.signature'),badSignature);solve();run('submit()');assert.equal(run('finalState.passed.size'),20);assert.equal(run('finalState.queue.length'),0);assert.ok(run('finalState.attempts.some(a=>!a.correct)'));
assert.equal(run('C.unlocked(20,cleared)'),true);
assert.ok(run('evidence.length')>=18*7);run("showView('evidence')");assert.equal(els.metricLessons.textContent,18);
for(let id of [19,20]){run('openLesson('+id+')');train();for(let t=0;t<3;t++){solve();run('submit()');solve();run('submit()')}assert.equal(run('cleared.has('+id+')'),true)}
const decomp=C.scenario(7,0,5);let a=C.E.examples(decomp);a[1]=a[0];assert.equal(C.E.assess(decomp,a,decomp.answer).ok,false);assert.equal(C.E.assess(decomp,C.E.examples(decomp),decomp.answer).ok,true);
const eq=C.E.eq('example','2 × 1/3','2/3');assert.ok(C.E.assess({fields:[eq]},['1/3 x 2 = 4/6'],[]).ok);assert.equal(C.E.assess({fields:[eq]},['2/3 = 2/3'],[]).ok,false);
console.log('PASS: '+generated+' unique bank scenarios checked; all 60 lesson-tier banks; adaptive penalties, retries and review; all 18 sequential core lessons plus two optional extensions; constructed evidence, 20-topic checkpoint and retry, evidence and lesson gates.');
// Exercise every physical model with a recording renderer; geometry and pick targets must be finite.
const wctx=vm.createContext({document:{createElement:()=>new El()},Math,Float32Array,devicePixelRatio:1});
vm.runInContext(fs.readFileSync(path.join(__dirname,'../engine/renderer.js'),'utf8'),wctx);
vm.runInContext(fs.readFileSync(path.join(__dirname,'world.js'),'utf8'),wctx);
const render=(q)=>{
 wctx.q=q;return vm.runInContext(`(()=>{
 let count=0,w=Object.create(PizzaWorkbench.prototype);w.canvas={clientWidth:800,clientHeight:500};w.labels={replaceChildren(){},append(){}};
 w.r={begin(){return true},draw(mesh,...args){if(!args.slice(0,6).every(Number.isFinite))throw Error('invalid geometry');count++},project(){return [100,100,1]}};
 w.draw(q,q.answer,'do',.5);return {draws:count,hits:w.hit.length}
 })()`,wctx);
};
for(const l of C.lessons){for(let t=0;t<3;t++){let q=C.scenario(l.id,t,10243);let m=render(q);assert.ok(m.draws>80&&m.hits>=1,l.id+':'+t)}}
console.log('PASS: all 60 representative lesson-tier workbench scenes draw finite geometry with physical input targets.');
