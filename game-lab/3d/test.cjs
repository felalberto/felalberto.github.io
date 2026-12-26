// Unit-level checks for adaptive checkpoints, tiered instructional models, and the shop economy.
const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
class El{constructor(){this.children=[];this.style={};this.hidden=false;this.disabled=false;this.textContent='';this.attrs={};}replaceChildren(...v){this.children=v}append(...v){this.children.push(...v)}setAttribute(k,v){this.attrs[k]=v}addEventListener(){}}
const script=fs.readFileSync(require('node:path').join(__dirname,'index.html'),'utf8').split('<script>')[1].split('</script>')[0].split('// input bindings')[0],els={},ctx=vm.createContext({document:{getElementById:id=>els[id]??(els[id]=new El()),createElement:()=>new El(),createTextNode:s=>s},Math,Float32Array});const run=code=>vm.runInContext(code,ctx);run(script);
const read=code=>JSON.parse(run('JSON.stringify('+code+')'));
function solve(){run('while(total()<scenario.target){const k=counts.findIndex(n=>n<scenario.d);adjust(k,1)}while(total()>scenario.target){const k=counts.findLastIndex(n=>n>0);adjust(k,-1)}submit()')}
function train(level){
 assert.equal(run('phase'),'do');assert.equal(run('currentLevel()'),level);assert.equal(run('scenario.difficulty'),level);const key=run('scenario.signature');
 assert.equal(els.demoNextBtn.disabled,true);run('for(let j=0;j<500;j++)tickDemo(.4)');assert.equal(run('demoDone'),true);assert.equal(run('total()'),run('scenario.target'));assert.equal(run('demoFrames.at(-2).n'),run('scenario.target'));assert.equal(els.demoNextBtn.disabled,false);
 run('playDemo()');assert.equal(run('total()'),0);run('for(let j=0;j<500;j++)tickDemo(.4)');run("startPhase('we')");
 const we=run('scenario.signature');assert.notEqual(we,key);assert.equal(run('scenario.difficulty'),level);assert.ok(run('seed')>0);assert.equal(run('total()'),run('seed'));assert.notEqual(run('seed'),run('scenario.target'));
 if(level==='spicy')assert.equal(run('seed'),run('index===0?scenario.a*scenario.b:index===1?scenario.a+scenario.b:scenario.a-scenario.b'));
 const trainingCoins=run('shop.coins'),trainingDough=run('shop.dough');solve();
 assert.equal(run('events.at(-1).phase'),'We Do');assert.equal(run('events.at(-1).difficulty'),level);assert.equal(run('events.at(-1).challengeCoinChange'),undefined);
 assert.equal(run('shop.coins'),trainingCoins);assert.equal(run('shop.dough'),trainingDough);run('submit()');
 assert.equal(run('phase'),'you');assert.equal(run('challengeCoins'),6);assert.equal(run('streak'),0);assert.equal(run('total()'),0);assert.equal(els.hintBtn.hidden,true);assert.notEqual(run('scenario.signature'),we);assert.notEqual(run('scenario.signature'),key);assert.equal(run('scenario.difficulty'),level);
}
function replenishIfNeeded(){
 if(run('servedOrder'))return;const n=run('events.length'),score=run('challengeCoins'),streak=run('streak'),delivered=run('deliveredInRound');
 assert.equal(run('events.at(-1).deliveryStatus'),'awaiting stock');run('submit();for(let j=0;j<200;j++)move(.05);interact()');assert.equal(run('pantryOpen'),true);
 run('for(let j=0;j<3;j++)restock();closePantry();for(let j=0;j<200;j++)move(.05);interact();submit()');
 assert.equal(run('servedOrder'),true);assert.equal(run('events.length'),n);assert.equal(run('challengeCoins'),score);assert.equal(run('streak'),streak);assert.equal(run('deliveredInRound'),delivered+1);
}
function correct(){solve();replenishIfNeeded();assert.equal(run('servedOrder'),true)}
function nextSame(level){const key=run('scenario.signature');assert.equal(run('tierPassed'),false);run('submit()');assert.equal(run('phase'),'you');assert.equal(run('currentLevel()'),level);assert.notEqual(run('scenario.signature'),key);assert.equal(run('total()'),0);assert.equal(run('attempt'),0)}
function wrongThenCorrect(){
 const old=run('challengeCoins');run('submit()');assert.equal(run('challengeFailed'),false);assert.equal(run('streak'),0);assert.equal(run('challengeCoins'),old-3);
 correct();assert.equal(run('events.at(-1).firstAttemptCorrect'),false);assert.equal(run('events.at(-1).challengeCoinChange'),0);assert.equal(run('streak'),0);assert.equal(run('challengeCoins'),old-3);
}
function unlock(level){assert.equal(run('tierPassed'),true);assert.equal(run('streak'),2);run('submit()');assert.equal(run('phase'),'you');assert.equal(run('currentLevel()'),level);assert.equal(run('scenario.difficulty'),level);assert.equal(run('challengeCoins'),6);assert.equal(run('streak'),0);assert.equal(run('missStreak'),0);assert.equal(run('youOrder'),1);assert.equal(run('checkpointTraining'),false);}
function enterStation(){run('go(stations[index].x,-1.56);for(let j=0;j<200;j++)move(.05);interact()');assert.equal(run('active'),true);train('mild')}
function clearTier(level){correct();assert.equal(run('streak'),1);assert.equal(run('tierPassed'),false);nextSame(level);correct();assert.equal(run('challengeCoins'),14);assert.equal(run('streak'),2);assert.equal(run('tierPassed'),true)}
// Check all banks' arithmetic and animation limits, plus shuffled bags and nonrepeating draws, before play.
for(let i=0;i<3;i++){
 const stats=read(`Object.fromEntries(Object.entries(independentBanks[${i}]).map(([k,bank])=>[k,{count:bank.length,unique:new Set(bank.map(p=>p.signature)).size,valid:bank.every(p=>[3,4,6,8].includes(p.d)&&p.target>0&&p.target<=3*p.d&&Math.max(p.a,p.target)<=3*p.d&&(k==='mild'?(p.target<=p.d&&p.c===0&&(${i}!==2||p.a<=p.d)):k==='medium'?(p.c===0&&(${i}===2?p.a>p.d&&p.target<p.d:p.target>p.d)):p.c>0)&&p.target===(${i}===0?p.a*p.b+p.c:${i}===1?p.a+p.b+p.c:p.a-p.b-p.c))}]))`);
 for(const [level,v] of Object.entries(stats)){
  assert.ok(v.count>=6);assert.equal(v.count,v.unique);assert.equal(v.valid,true);
  const unique=new Set(),recent=[];for(let n=0;n<v.count+4;n++){const q=read(`tierScenarioFor(${i},'${level}')`);assert.equal(q.difficulty,level);assert.ok(!recent.includes(q.signature));if(n<v.count){assert.ok(!unique.has(q.signature));unique.add(q.signature)}recent.push(q.signature);if(recent.length>4)recent.shift();}
  assert.equal(unique.size,v.count);
 }
 // Every I Do animation ends at the exact result, without a snap on its last frame.
 assert.equal(run(`(()=>{const oldIndex=index,oldScenario=scenario;index=${i};const ok=Object.values(independentBanks[index]).flat().every(p=>{scenario=p;buildDemo();return demoFrames.at(-1).n===p.target&&demoFrames.at(-2).n===p.target&&demoFrames.every(f=>f.n>=0&&f.n<=3*p.d)});index=oldIndex;scenario=oldScenario;return ok})()`),true);
}
// Reset draw bags after exercising them.
run('questionBags.forEach(o=>Object.values(o).forEach(b=>{b.used.clear();b.recent=[]}));buildLabels();updateHud()');assert.equal(els.worldLabels.children.length,3);assert.equal(els.interactBtn.disabled,true);run('interact()');assert.equal(run('active'),false);enterStation();
// Mild: wrong then corrected doesn't award coins or streak. Two fresh first tries advance.
wrongThenCorrect();nextSame('mild');run('shop.dough=0');correct();assert.equal(run('challengeCoins'),7);assert.equal(run('streak'),1);nextSame('mild');correct();assert.equal(run('challengeCoins'),11);assert.equal(run('tierPassed'),true);assert.equal(run('index'),0);assert.equal(els.serveBtn.textContent,'Unlock Medium');unlock('medium');
// Medium: a 1/2 outcome stays Medium. Reward cap prevents farming; later correct answers still earn streak credit.
correct();nextSame('medium');wrongThenCorrect();nextSame('medium');correct();assert.equal(run('challengeCoins'),11);nextSame('medium');wrongThenCorrect();nextSame('medium');correct();assert.equal(run('challengeCoins'),8);assert.equal(run('events.at(-1).challengeCoinChange'),0);nextSame('medium');correct();assert.equal(run('challengeCoins'),8);assert.equal(run('tierPassed'),true);unlock('spicy');
// Spicy: two consecutive first-attempt misses, even if a prior missed question was corrected, require targeted review.
correct();nextSame('spicy');wrongThenCorrect();nextSame('spicy');run('submit()');assert.equal(run('challengeFailed'),true);assert.equal(run('challengeCoins'),4);assert.equal(run('challengeHistory.at(-1).reason'),'Two consecutive orders missed on the first attempt');assert.equal(els.serveBtn.textContent,'Return to I Do');
run('submit()');assert.equal(run('phase'),'do');assert.equal(run('tierIndex'),2);assert.equal(run('index'),0);assert.equal(els.tierTrack.children[0].textContent,'✓ Mild');assert.equal(els.tierTrack.children[1].textContent,'✓ Medium');train('spicy');assert.equal(run('challengeRound'),2);
// Zero coins on a single repeatedly missed question also causes targeted review.
run('submit();submit()');assert.equal(run('challengeCoins'),0);assert.equal(run('challengeFailed'),true);assert.equal(run('challengeHistory.at(-1).reason'),'Challenge balance reached zero');run('submit()');assert.equal(run('tierIndex'),2);train('spicy');assert.equal(run('challengeRound'),3);clearTier('spicy');assert.equal(run('challengePassed'),true);assert.equal(els.serveBtn.textContent,'Next station');run('submit()');assert.equal(run('index'),1);assert.equal(run('tierIndex'),0);
// A correct streak without the minimum wallet must retrain the CURRENT tier, not unlock.
enterStation();correct();nextSame('mild');wrongThenCorrect();nextSame('mild');correct();nextSame('mild');wrongThenCorrect();nextSame('mild');correct();nextSame('mild');wrongThenCorrect();nextSame('mild');correct();nextSame('mild');correct();assert.equal(run('challengeCoins'),5);assert.equal(run('streak'),2);assert.equal(run('challengeFailed'),true);assert.equal(run('challengeHistory.at(-1).reason'),'Correct streak but balance below minimum');run('submit()');train('mild');clearTier('mild');unlock('medium');clearTier('medium');unlock('spicy');clearTier('spicy');run('submit()');assert.equal(run('index'),2);
// Finish remaining station; verify dashboard, passed checkpoints, unscored practice and upgrades.
enterStation();clearTier('mild');unlock('medium');clearTier('medium');unlock('spicy');clearTier('spicy');run('submit()');assert.equal(run('finished'),true);run('dashboard()');assert.equal(els.passedMetric.textContent,3);assert.equal(run('challengeHistory.filter(r=>r.result==="Passed").length'),9);assert.equal(run('challengeHistory.filter(r=>r.result==="Retrain").length'),3);
assert.equal(run('events.filter(e=>e.phase==="We Do"&&e.challengeCoinChange!==undefined).length'),0);
assert.equal(run('challengeHistory.every(r=>LEVELS.includes(r.difficulty))'),true);
assert.equal(run('events.filter(e=>e.phase==="You Do").every(e=>e.difficulty&&Number.isInteger(e.streakAfter))'),true);
const served=run('shop.customers');run('shop.coins=20;buyUpgrade("rack");buyUpgrade("oven")');assert.equal(run('shop.coins'),6);const dough=run('shop.dough');run('newShift()');assert.equal(run('shop.dough'),dough+3);assert.equal(run('shop.coins'),6);assert.equal(run('shop.customers'),served);assert.equal(run('shiftStats.served'),0);assert.equal(run('tierIndex'),0);assert.equal(run('shop.upgrades.oven'),true);assert.equal(run('shift'),2);
assert.equal(run('cubeGeom().length'),216);let p=run('point(mul(perspective(.73,1.4,.1,160),look([6,14,18],[0,0,0])),[0,0,0])');assert.ok(Math.abs(p[0]/p[3])<.001&&Math.abs(p[1]/p[3])<.001);
// The same physical counter is used across all phases. Project and raycast its trays
// at desktop and mobile aspect ratios, and verify that clicks target the intended tray.
for(const [w,h] of [[1366,740],[390,760],[768,650],[1024,650]]){
 for(let i=0;i<3;i++)for(let n=2;n<=3;n++){
  const result=read(`(()=>{const cam=cameraTarget(${w}/${h},true,false,player,stations[${i}],heading),vp=mul(perspective(cam.fov,${w}/${h},.1,160),look(cam.eye,cam.at));return trayPositions(stations[${i}],${n}).map((p,j)=>{const clip=point(vp,[p.x,p.y,p.z]),x=(clip[0]/clip[3]+1)*${w}/2,y=(1-clip[1]/clip[3])*${h}/2,hit=rayPlane(cam.eye,cam.at,cam.fov,${w},${h},x,y,p.y);return {x,y,hit:hit?trayHit(stations[${i}],${n},...hit):-1,j}})})()`);
  for(const q of result){assert.equal(q.hit,q.j);assert.ok(q.x>0&&q.x<w&&q.y>0&&q.y<h);}
 }
}
assert.equal(run('trayHit(stations[0],3,99,99)'),-1);
// Exercise scene() with a renderer stub to detect bad mesh names, colors, or missing HUD IDs.
run(`$('worldCanvas').clientWidth=1366;$('worldCanvas').clientHeight=740;world={begin(eye,at,bg,fov){this.vp=mul(perspective(fov,1366/740,.1,160),look(eye,at));return true},project(x,y,z){const p=point(this.vp,[x,y,z]);return[(p[0]/p[3]+1)*683,(1-p[1]/p[3])*370,p[3]]},draw(mesh,x,y,z,sx,sy,sz,c){if(!['cube','cyl','slice3','slice4','slice6','slice8'].includes(mesh)||!/^[0-9a-f]{6}$/.test(c)||![x,y,z,sx,sy,sz].every(Number.isFinite))throw Error('Invalid geometry')}};scene();player.x=stations[0].x;player.z=-1.56;interact();scene();for(let j=0;j<300;j++)tickDemo(.5);scene();startPhase('we');scene();`);
assert.equal(els.trayLabels.children.length,run('counts.length'));
assert.equal(run('phase'),'we');
console.log('PASS: adaptive difficulty; 2 consecutive first-try successes; same-tier corrections; capped rewards; targeted review after misses, depleted coins, or insufficient balance; checkpoint preservation; tiered demos; fresh question bags; stock recovery; three station clears and upgrades; one-scene world rendering and projected physical tray picking.');
