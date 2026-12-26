/* Shared curriculum and progression logic. No DOM, network, or student storage. */
(function(root){
'use strict';
const LEVELS=Object.freeze(['Mild','Medium','Spicy']);
const DEFAULT_RULES=Object.freeze({start:6,reward:4,penalty:3,minimum:8,streak:2,rewardCap:2,missLimit:2,maxOrders:5,minLessonItems:5});
const sum=a=>a.reduce((n,v)=>n+v,0);
const f=(n,d)=>n+'/'+d, mixed=(n,d)=>n>=d?(n%d?Math.floor(n/d)+' '+f(n%d,d):String(n/d)):f(n,d);
const rand=seed=>{let v=seed>>>0;return ()=>{v=(Math.imul(v,1664525)+1013904223)>>>0;return v/4294967296}};
function bank(scenario,id,tier){const out=new Map();for(let i=0;i<400;i++){let q=scenario(id,tier,i*7919+83);out.set(q.signature,q)}return [...out.values()]}
function freshQuestion(scenario,id,tier,bags,rng=Math.random,exclude=new Set(),predicate=()=>true){const key=id+':'+tier;if(!bags[key])bags[key]={bank:bank(scenario,id,tier),used:new Set(),recent:[]};const b=bags[key],eligible=b.bank.filter(predicate);if(!eligible.length)throw Error('No suitable task');let fresh=eligible.filter(q=>!b.used.has(q.signature)&&!b.recent.includes(q.signature)&&!exclude.has(q.signature));if(!fresh.length)fresh=eligible.filter(q=>!b.recent.includes(q.signature)&&!exclude.has(q.signature));if(!fresh.length){b.used.clear();fresh=eligible.filter(q=>!b.recent.includes(q.signature))}if(!fresh.length)fresh=eligible.filter(q=>q.signature!==b.recent.at(-1));if(!fresh.length)fresh=eligible;let q=fresh[Math.floor(rng()*fresh.length)];b.used.add(q.signature);b.recent.push(q.signature);if(b.recent.length>4)b.recent.shift();return structuredClone(q)}
function newCheckpoint(RULES){return {coins:RULES.start,streak:0,misses:0,rewarded:0,status:'active',reason:''}}
function score(RULES,checkpoint,correct,attempt){
 let c={...checkpoint};if(c.status!=='active')return c;
 if(!correct){c.coins=Math.max(0,c.coins-RULES.penalty);c.streak=0;if(attempt===1)c.misses++;if(c.coins===0||c.misses>=RULES.missLimit){c.status='review';c.reason=c.coins===0?'No challenge coins remaining.':RULES.missLimit+' consecutive missed first attempts.'}}
 else if(attempt===1){c.streak++;c.misses=0;if(c.rewarded<RULES.rewardCap){c.coins+=RULES.reward;c.rewarded++}if(c.streak>=RULES.streak){c.status=c.coins>=RULES.minimum?'pass':'review';c.reason=c.status==='pass'?RULES.streak+' first-try successes in a row and enough coins.':'Correct streak, but below the coin minimum.'}}
 return c;
}

function createCurriculum({lessons,scenario,checkModel,E,rules={},...extras}){
 const ids=new Set(lessons.map(l=>l.id));
 if(!lessons.length||ids.size!==lessons.length||!lessons.some(l=>!l.optional)||lessons.some(l=>!Number.isInteger(l.id)||l.id<1||!l.title||!l.objective||!l.standard||!l.model)||typeof scenario!=='function'||typeof checkModel!=='function'||!E?.assess||!E?.examples)throw Error('Invalid lesson pack');
 const RULES=Object.freeze({...DEFAULT_RULES,...rules});
 if(Object.values(RULES).some(v=>!Number.isSafeInteger(v)||v<1)||RULES.maxOrders<RULES.streak||RULES.start+RULES.reward*RULES.rewardCap<RULES.minimum||RULES.minLessonItems<LEVELS.length)throw Error('Invalid challenge rules');
 const core=lessons.filter(l=>!l.optional).map(l=>l.id);
 const lesson=id=>lessons.find(l=>l.id===id);
 const unlocked=(id,cleared)=>{const l=lesson(id);if(!l)return false;if(l.optional)return core.every(x=>cleared.has(x));const index=core.indexOf(id);return index===0||core.slice(0,index).every(x=>cleared.has(x))};
 const nextCore=id=>core.includes(id)?core[core.indexOf(id)+1]??null:null;
 const coreCount=cleared=>core.filter(id=>cleared.has(id)).length;
 return {...extras,E,lessons,core,lesson,scenario,checkModel,LEVELS,RULES,f,mixed,sum,rand,unlocked,nextCore,coreCount,bank:(id,tier)=>bank(scenario,id,tier),freshQuestion:(...args)=>freshQuestion(scenario,...args),newCheckpoint:()=>newCheckpoint(RULES),score:(...args)=>score(RULES,...args)};
}
function validatePack(pack){
 const C=pack.curriculum,ids=C.lessons.map(l=>l.id),sectionIds=pack.sections.flatMap(s=>s[2]);
 if(!pack.id||!pack.title||!pack.mentor||typeof pack.activity!=='function'||typeof pack.Workbench!=='function'||sectionIds.length!==ids.length||new Set(sectionIds).size!==ids.length||ids.some(id=>!sectionIds.includes(id)))throw Error('Invalid pack metadata or section map');
 const keys=pack.finalTasks.map(t=>t.key);
 if(!keys.length||new Set(keys).size!==keys.length||pack.finalTasks.some(t=>!t.key||!C.core.includes(t.id)||!Number.isInteger(t.tier)||t.tier<0||t.tier>=LEVELS.length)||C.core.some(id=>!pack.finalTasks.some(t=>t.id===id)))throw Error('Checkpoint must sample each core lesson and exclude optional lessons');
 for(const l of C.lessons){const m=pack.models[l.model];if(!m||['max','steps','value','total','title','tip','guide','demo','hint','label','aria'].some(name=>typeof m[name]!=='function'))throw Error('Incomplete model adapter: '+l.model)}
 return pack;
}
const api={createCurriculum,validatePack,DEFAULT_RULES,LEVELS,sum,f,mixed,rand};
if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.LearningCore=api;
})(typeof globalThis!=='undefined'?globalThis:this);
