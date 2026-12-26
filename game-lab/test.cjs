// Lightweight DOM substitute exercises session logic without requiring browser binaries.
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
class El {
 constructor(){this.children=[];this.hidden=false;this.disabled=false;this.textContent='';this.style={setProperty(){}};this.handlers={};this.attrs={};this.selectors={};}
 set innerHTML(s){this.html=s;this.selectors={};for(const sel of ['.pizza','.portion-count','.minus','.plus'])this.selectors[sel]=new El();}
 setAttribute(k,v){this.attrs[k]=v} addEventListener(k,fn){this.handlers[k]=fn} append(...nodes){this.children.push(...nodes)} replaceChildren(...nodes){this.children=nodes}
 querySelector(sel){return this.selectors[sel]} querySelectorAll(sel){return sel==='.tray'?this.children:[]} remove(){}
}
const html=fs.readFileSync(path.join(__dirname,'index.html'),'utf8');
const ids=Object.fromEntries(Array.from(html.matchAll(/id="([^"]+)"/g),x=>[x[1],new El()]));
let downloaded=false;
const context=vm.createContext({document:{getElementById:k=>ids[k],createElement:tag=>{const e=new El();if(tag==='a')e.click=()=>downloaded=true;return e},createTextNode:x=>x,body:new El()},Math,Blob,URL,setTimeout,confirm:()=>true});
const run=code=>vm.runInContext(code,context);
run(html.match(/<script>([\s\S]*)<\/script>/)[1]);
assert.equal(run('shift'),1);
const original=run('current.task');
run('submit()');assert.equal(run('events[0].correct'),false);
run('showHint()');assert.equal(run('hintUsed'),true);
for(let i=0;i<3;i++){run('for(let j=0;j<current.target;j++)adjust(Math.floor(j/current.d),1)');assert.equal(run('total()'),run('current.target'));run('submit()');assert.equal(run('locked'),true);run('submit()');}
assert.equal(run('finished'),true);assert.equal(run('done'),3);
run("showView('teacher')");assert.equal(ids.metricOrders.textContent,3);assert.equal(ids.metricFirst.textContent,2);assert.equal(ids.metricAttempts.textContent,4);
run('exportEvents()');assert.equal(downloaded,true);
run('newShift()');assert.equal(run('shift'),2);assert.notEqual(run('current.task'),original);assert.equal(run('done'),0);
run('adjust(0,1)');assert.equal(run('total()'),1);ids.resetBtn.handlers.click();assert.equal(run('total()'),0);
ids.clearEvidenceBtn.handlers.click();assert.equal(run('events.length'),0);assert.equal(run('shift'),1);
for(let i=0;i<40;i++) {run('newShift()');for(let j=0;j<3;j++){assert.ok(run('current.target>0 && current.target<=counts.length*current.d'));run('for(let k=0;k<current.target;k++)adjust(Math.floor(k/current.d),1);submit();submit()')}assert.equal(run('finished'),true);}
console.log('PASS: 41 runs, randomized scenario capacity, retries, hints, 3-order progression, evidence counts, export trigger, reset and replay. DOM logic only; real-browser layout and downloads require verification.');
