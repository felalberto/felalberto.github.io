'use strict';
const Pack=LessonPack,C=Pack.curriculum,$=id=>document.getElementById(id);
const coreCount=C.core.length, finalTasks=Pack.finalTasks, sectionInfo=Pack.sections, copy=Pack.copy;
const adapterFor=q=>{const adapter=Pack.models[q.model];if(!adapter)throw Error('Missing model adapter: '+q.model);return adapter};
const lesson=id=>C.lesson(id);

const bags={},seenByLesson={},cleared=new Set(),runs=new Map(),evidence=[],checkpoints=[],shop={coins:10,orders:0};
const names=['Nia','Jalen','Sam','Camila','Mateo','Ari','Noor','Jules','Tariq'];
const finalState={started:false,passed:new Set(),queue:[],attempts:[],active:false};
let run=null,view='lessons',workbench=null,demoTimer=null,demoToken=0,activeCustomer=0;
const make=(tag,cls,text)=>{let e=document.createElement(tag);if(cls)e.className=cls;if(text!==undefined)e.textContent=text;return e};
function renderLessons(){
 $('unitProgress').textContent=C.coreCount(cleared)+' / '+coreCount;$('unitBar').style.width=100*C.coreCount(cleared)/coreCount+'%';
 const root=$('lessonList');root.replaceChildren();
 const ready=C.coreCount(cleared)===coreCount; $('finalButton').disabled=!ready;$('finalStatus').textContent=finalState.passed.size===finalTasks.length?'🏆 '+Pack.challenge+' cleared':ready?'🏁 '+Pack.challenge+' unlocked':'🔒 '+Pack.challenge;$('finalDescription').textContent=finalState.passed.size===finalTasks.length?'Every checkpoint topic has independent evidence for this visit.':ready?'Show your skills across the core objectives. '+finalState.passed.size+' / '+finalTasks.length+' checkpoints cleared.':'Complete the '+coreCount+' core lesson'+(coreCount===1?'':'s')+' to unlock the '+Pack.challenge+'.';$('finalButton').textContent=finalState.passed.size===finalTasks.length?'Replay challenge':finalState.started?'Resume / retry challenge':'Start '+Pack.challenge;
 sectionInfo.forEach(([letter,title,ids])=>{
  const section=make('section','section'),head=make('div','section-head');head.append(make('div','sect-letter',letter),make('h2','',title));section.append(head);
  const grid=make('div','lesson-grid');
  for(const lesson of ids.map(id=>C.lesson(id))){
   const open=C.unlocked(lesson.id,cleared),done=cleared.has(lesson.id),b=make('button','lesson-card'+(done?' done':open?' current':''));b.type='button';b.disabled=!open;b.dataset.lesson=String(lesson.id);
   const top=make('div','lesson-number');top.append(make('span','', 'Lesson '+lesson.id),make('span','sign',done?'✓ Replay':open?(runs.has(lesson.id)?'Resume ▶':'Start ▶'):'🔒 Locked'));
   b.append(top,make('strong','',lesson.title),make('span','obj',lesson.objective));b.setAttribute('aria-label','Lesson '+lesson.id+': '+lesson.title+' — '+(done?'completed, replay':open?'available':'locked'));b.addEventListener('click',()=>openLesson(lesson.id));grid.append(b);
  }
  section.append(grid);root.append(section);
 });
}
function cancelDemo(){if(demoTimer!==null){clearTimeout(demoTimer);demoTimer=null}demoToken++}
function showView(next){
 cancelDemo();view=next;
 $('lessonView').hidden=next!=='lessons';$('gameView').hidden=next!=='game';$('evidenceView').hidden=next!=='evidence';
 $('lessonsNav').setAttribute('aria-pressed',String(next==='lessons'));$('evidenceNav').setAttribute('aria-pressed',String(next==='evidence'));
 if(next==='lessons')renderLessons();if(next==='evidence')renderEvidence();
 window.scrollTo({top:0,behavior:'instant'});
}
function openLesson(id){
 if(!C.unlocked(id,cleared))return;
 finalState.active=false;let existing=runs.get(id);if(!existing||existing.completed){existing={id,independent:new Set(),tier:0,phase:'do',checkpoint:C.newCheckpoint(),round:1,order:1,attempt:0,choice:null,locked:false,completed:false,q:null,values:[],actionTrace:[],feedback:null,training:true};runs.set(id,existing);}
 run=existing;showView('game');
 $('lessonKicker').textContent=Pack.label+' · Lesson '+id+(lesson(id).optional?' · Extension':'');$('lessonTitle').textContent=lesson(id).title;$('lessonObjective').textContent=lesson(id).objective+' · '+lesson(id).standard;
 $('complete').hidden=true;$('gameLayout').hidden=false;
 if(!workbench){workbench=new Pack.Workbench($('canvas'),$('worldLabels'),changeModel);$('glNotice').hidden=!workbench.error}
 if(!run.q)startPhase('do');else{renderTask();if(run.phase==='do'&&!run.demoDone)playDemo()}
}
function question(){return run.q}
function newQuestion(id,tier,predicate=()=>true){const seen=seenByLesson[id]??(seenByLesson[id]=new Set());let q=C.freshQuestion(id,tier,bags,Math.random,seen,predicate);seen.add(q.signature);return q}
function startPhase(phase,{newRound=false}={}){
 cancelDemo();run.phase=phase;run.attempt=0;run.choice=null;run.locked=false;run.feedback=null;run.hintUsed=false;run.demoDone=false;run.demoPaused=false;run.actionTrace=[];run.responseChecks=null;
 if(phase==='you'&&newRound){run.checkpoint=C.newCheckpoint();run.order=1}
 if(phase==='you')activeCustomer++;
 run.q=newQuestion(run.id,run.tier);run.values=(phase==='we'?run.q.guide:run.q.initial).slice();run.answers=initialAnswers(run.q,phase);
 if(phase==='do')run.training=true;
 renderTask();if(phase==='do')playDemo();
}
function stepText(){
 const q=question(),m=adapterFor(q);
 if(run.phase==='do')return run.demoDone?'Model complete · '+q.explain:'Watch '+Pack.mentor+' build the representation, then connect it to the equation.';
 if(run.phase==='we')return 'Guided practice · '+m.guide(q)+' Complete the remaining mathematical evidence.';
 return (run.final?'Checkpoint':'Independent '+copy.taskLower)+' · Build the model and write your mathematical evidence. No hints.';
}
function renderTask(){
 const q=question(),m=adapterFor(q);
 if(run.completed){showCompletion();return}
 ['lessonView','evidenceView'].forEach(x=>$(x).hidden=true);$('gameView').hidden=false;$('gameLayout').hidden=false;$('complete').hidden=true;
 $('phaseTrack').replaceChildren();['do','we','you'].forEach((v,i)=>{const s=make('div','step'+(run.phase===v?' current':i<['do','we','you'].indexOf(run.phase)?' done':''),['I Do','We Do','You Do'][i]);$('phaseTrack').append(s)});
 $('tierTrack').replaceChildren();C.LEVELS.forEach((v,i)=>$('tierTrack').append(make('div','step'+(i===run.tier?' current':i<run.tier?' done':''),(i<run.tier?'✓ ':'')+v)));
 $('prompt').textContent=q.prompt;$('phaseText').textContent=stepText();$('choiceQuestion').textContent=q.choiceQuestion;$('npcName').textContent=run.phase==='you'?names[activeCustomer%names.length]:Pack.mentor;$('avatar').textContent=run.phase==='you'?'🧑':Pack.avatar;
 $('npcRole').textContent=run.final?'Final challenge · Independent':run.phase==='do'?'I Do · Demonstration':run.phase==='we'?'We Do · Guided practice':'You Do · '+copy.task;$('worldActivity').textContent=run.final?Pack.challenge:Pack.activity(q,run.phase);
 $('modelName').textContent=m.title(q);$('modelTip').textContent=m.tip(q);
 const data=m.summary?.(q)||'';$('dataSummary').hidden=!data;$('dataSummary').textContent=data;
 buildControls();buildEvidence();refreshModel();updateChallenge();updateActions();showFeedback();
 $('taskNote').textContent=run.phase==='do'?'Watch the entire demonstration to unlock We Do.':run.phase==='we'?'Guided attempts do not change your challenge balance.': run.final?'Checkpoint results are recorded separately from practice coins. Missed topics can be retried with fresh problems.':'Mistakes reset the streak; '+C.RULES.missLimit+' missed first attempts, '+C.RULES.maxOrders+' '+copy.pluralLower+' without promotion, or zero coins trigger review. '+copy.wallet+' stay separate.';
}
function buildControls(){
 const q=question(),root=$('modelControls');root.replaceChildren();
 const m=adapterFor(q);
 run.values.forEach((v,i)=>{const cell=make('div','control-cell'),title=m.label(q,i);
  cell.append(make('span','label',title),make('b','val',''));const controls=make('div','btns');
  for(const n of m.steps(q,i)){let btn=make('button','',n>0?'+'+n:'−'+Math.abs(n));btn.type='button';btn.dataset.delta=String(n);btn.setAttribute('aria-label',m.aria(q,i,n));btn.addEventListener('click',()=>changeModel(i,n,'delta'));controls.append(btn)}
  cell.append(controls);root.append(cell);
 });
}
function initialAnswers(q,phase){return q.fields.map((f,i)=>phase==='we'?(adapterFor(q).guideAnswer?.(q,f,i)??f.guide??''):'')}
function buildEvidence(){
 const q=question(),root=$('options');root.replaceChildren();$('choiceQuestion').textContent=adapterFor(q).evidenceTitle?.(q)||'Show your mathematical thinking';
 q.fields.forEach((field,i)=>{const cell=make('div','evidence-field'),label=make('label','',field.label),input=make('input','answer-input');input.id='answer-'+i;input.type='text';input.placeholder=field.placeholder||'';input.autocomplete='off';input.spellcheck=false;input.maxLength=160;input.value=run.answers[i]||'';label.htmlFor=input.id;
  cell.append(label);adapterFor(q).decorateEvidence?.({q,field,i,cell,input,make,refresh:refreshModel});
  input.addEventListener('input',()=>{run.answers[i]=input.value;run.responseChecks=null;refreshFields();updateActions()});input.addEventListener('change',()=>{run.actionTrace.push({action:'constructed-response',field:i,value:input.value.slice(0,160)})});cell.append(input);root.append(cell);
 });refreshFields();
}
function refreshFields(){[...$('options').children].forEach((cell,i)=>{let input=cell.querySelector('input');if(!input)return;input.disabled=run.locked||run.phase==='do';if(input.value!==(run.answers[i]||''))input.value=run.answers[i]||'';cell.classList.toggle('incorrect',run.responseChecks?.[i]===false);cell.classList.toggle('correct',run.responseChecks?.[i]===true)})}
function maxAt(q,i){return adapterFor(q).max(q,i)}
function minAt(q,i){return adapterFor(q).min?.(q,i)??0}
function refreshModel(gesture=0){
 const q=question();
 [...$('modelControls').children].forEach((cell,i)=>{cell.querySelector('.val').textContent=adapterFor(q).value(q,run.values[i],i);cell.querySelectorAll('button').forEach(b=>{let delta=Number(b.dataset.delta);b.disabled=run.locked||run.phase==='do'||(delta<0?run.values[i]===minAt(q,i):run.values[i]===maxAt(q,i))})});
 $('modelTotal').textContent=adapterFor(q).total(q,run.values);
 $('shopCoins').textContent=shop.coins;$('shopOrders').textContent=shop.orders;refreshFields();if(workbench)workbench.draw(q,run.values,run.phase,gesture);
}
function changeModel(i,n,mode='delta'){
 if(!run||view!=='game'||run.phase==='do'||run.locked||run.completed||!Number.isInteger(i)||!Number.isInteger(n)||i<0||i>=run.values.length||!['set','delta'].includes(mode))return;
 let old=run.values[i],val=Math.max(minAt(question(),i),Math.min(maxAt(question(),i),mode==='set'?n:old+n));if(val===old)return;
 run.values[i]=val;run.actionTrace.push({action:mode,index:i,before:old,after:val});refreshModel();updateActions();
}
function updateChallenge(){
 $('challenge').hidden=run.phase!=='you';let cp=run.checkpoint;
 $('checkpointLabel').textContent=run.final?'Remaining '+finalState.queue.length+' · '+finalState.passed.size+' / '+finalTasks.length+' cleared':C.LEVELS[run.tier]+' · '+copy.task+' '+run.order+' / '+C.RULES.maxOrders+' · Round '+run.round;$('coinDetails').hidden=!!run.final;$('coins').hidden=!!run.final;$('coinBar').parentElement && ($('coinBar').parentElement.hidden=!!run.final);$('streak').hidden=!!run.final;$('coins').textContent='🪙 '+cp.coins+' / '+C.RULES.minimum;$('coinBar').style.width=Math.min(100,100*cp.coins/C.RULES.minimum)+'%';$('streak').textContent='First-try correct streak: '+cp.streak+' / '+C.RULES.streak;
}
function updateActions(){
 let phase=run.phase,cp=run.checkpoint;$('replay').hidden=phase!=='do';$('pause').hidden=phase!=='do'||run.demoDone;$('pause').textContent=run.demoPaused?'Resume':'Pause';$('hint').hidden=phase!=='we'||run.locked;$('reset').hidden=phase==='do'||run.locked;
 let b=$('primary');b.disabled=false;
 if(phase==='do'){b.textContent='Continue to We Do';b.disabled=!run.demoDone}
 else if(run.locked){b.textContent=run.final?'Next checkpoint':phase==='we'?'Continue to You Do':cp.status==='review'?'Return to I Do':cp.status==='pass'?(run.tier===2?'Finish lesson':'Unlock '+C.LEVELS[run.tier+1]):'Next '+C.LEVELS[run.tier]+' '+copy.taskLower}
 else{b.textContent=run.final?'Submit checkpoint':phase==='we'?'Check together':copy.submit;b.disabled=run.answers.some(a=>!String(a).trim())}
}
function showFeedback(){const f=run.feedback;$('feedback').hidden=!f;if(f){$('feedback').textContent=f.text;$('feedback').className='feedback'+(f.ok?'':' bad')}}
function playDemo(){
 cancelDemo();const token=demoToken,q=question();run.demoDone=false;run.demoPaused=false;run.responseChecks=null;run.choice=null;run.answers=initialAnswers(q,'do');run.values=q.initial.slice();$('phaseText').textContent='I Do · Start with the given quantities.';refreshModel(.35);updateActions();
 let snapshots=[],v=q.initial.slice();let stride=adapterFor(q).demoStride?.(q)??1;
 for(let i=0;i<v.length;i++){
  while(v[i]!==q.answer[i]){let step=Math.min(stride,Math.abs(q.answer[i]-v[i]));v[i]+=Math.sign(q.answer[i]-v[i])*step;snapshots.push(v.slice())}
 }
 if(typeof matchMedia==='function'&&matchMedia('(prefers-reduced-motion: reduce)').matches)snapshots=[q.answer.slice()];
 const ms=Math.max(130,Math.min(460,8500/Math.max(1,snapshots.length)));
 let j=0;const tick=()=>{
  if(token!==demoToken||view!=='game'||run.phase!=='do')return;
  if(run.demoPaused){demoTimer=setTimeout(tick,150);return}
  if(j<snapshots.length){run.values=snapshots[j++].slice();$('phaseText').textContent='I Do · '+adapterFor(q).demo(q,run.values);refreshModel((1+Math.sin(j*1.4))*.65);demoTimer=setTimeout(tick,ms)}
  else{run.demoDone=true;run.answers=C.E.examples(q);$('phaseText').textContent='Model complete · '+q.explain;refreshModel(.1);updateActions();demoTimer=null}
 };
 demoTimer=setTimeout(tick,650);
}
function submit(){
 if(!run||view!=='game'||run.completed)return;
 if(run.phase==='do'){if(run.demoDone)startPhase('we');return}
 if(run.locked){advance();return}
 if(run.answers.some(a=>!String(a).trim()))return;
 const q=question(),modelOk=C.checkModel(q,run.values),response=C.E.assess(q,run.answers,run.values),reasonOk=response.ok,correct=modelOk&&reasonOk;
 run.responseChecks=response.fields;run.attempt++;let before=run.checkpoint;
 if(run.phase==='you'&&!run.final){if(correct&&run.attempt===1)run.independent.add(q.signature);run.checkpoint=C.score(run.checkpoint,correct,run.attempt);if(run.checkpoint.status==='active'&&run.order>=C.RULES.maxOrders&&correct){run.checkpoint.status='review';run.checkpoint.reason=C.RULES.maxOrders+' '+copy.pluralLower+' completed without the promotion streak.'}}
 const cp=run.checkpoint;
 const event={packId:Pack.id,lessonKey:Pack.id+'.'+run.id,sourceLesson:lesson(run.id).source??null,lesson:run.id,objective:lesson(run.id).objective,standard:lesson(run.id).standard,phase:run.final?'Unit checkpoint':run.phase==='we'?'We Do':'You Do',difficulty:C.LEVELS[run.tier],round:run.round,order:run.order,problem:q.prompt,signature:q.signature,model:q.model,denominator:q.denom??null,modelSummary:adapterFor(q).total(q,run.values),modelComponents:run.values.map((v,i)=>({label:adapterFor(q).label(q,i),value:v,display:adapterFor(q).value(q,v,i)})),errorType:correct?null:!modelOk&&!reasonOk?'model-and-response':!modelOk?'model':'response',submittedModel:run.values.slice(),constructedResponses:run.answers.slice(),responseChecks:response.fields.slice(),chosenReasoning:run.answers.join(' · '),transfer:q.transfer,attempt:run.attempt,hintUsed:run.hintUsed,modelCorrect:modelOk,reasoningCorrect:reasonOk,correct,firstAttemptCorrect:run.phase==='you'&&correct&&run.attempt===1,coinsBefore:run.phase==='you'&&!run.final?before.coins:null,coinsAfter:run.phase==='you'&&!run.final?cp.coins:null,streakAfter:run.phase==='you'&&!run.final?cp.streak:null,outcome:run.phase==='you'&&cp.status==='review'?'Targeted review':correct?(run.attempt===1?'Correct first attempt':'Corrected'):'Retry required',actions:run.actionTrace.map(a=>({...a}))};
 evidence.push(event);
 if(run.final){run.locked=true;finalState.attempts.push({key:run.finalKey,lesson:run.id,signature:q.signature,operation:q.operation,correct,modelCorrect:modelOk,responseChecks:response.fields});if(correct)finalState.passed.add(run.finalKey);run.feedback={ok:correct,text:correct?'Checkpoint cleared! '+q.explain:'Not cleared yet. '+(!modelOk?'Recheck the model. ':'')+(!reasonOk?'Recheck your written evidence. ':'')+'This topic will be available for a fresh retry after the challenge.'};refreshModel();updateChallenge();updateActions();showFeedback();return}
 if(run.phase==='you'&&cp.status!=='active')checkpoints.push({lesson:run.id,tier:C.LEVELS[run.tier],round:run.round,...cp});
 if(correct){run.locked=true;if(run.phase==='you'){shop.orders++;shop.coins+=run.attempt===1?7:5}
  if(run.phase==='we')run.feedback={ok:true,text:'Guided practice complete! '+q.explain};
  else if(cp.status==='review')run.feedback={ok:false,text:cp.reason+' Review this difficulty with '+Pack.mentor+'. Earlier checkpoints stay cleared.'};
  else if(cp.status==='pass')run.feedback={ok:true,text:C.LEVELS[run.tier]+' cleared! '+q.explain};
  else run.feedback={ok:true,text:copy.accepted+' '+(run.attempt===1?'First-try success. ':'Correction accepted; no first-try streak or challenge-coin credit. ')+'Try a fresh '+copy.taskLower+' at this level.'};
 }else if(run.phase==='you'&&cp.status==='review'){run.locked=true;run.feedback={ok:false,text:cp.reason+' Return to I Do for targeted review. Previously cleared checkpoints remain cleared.'}}
 else run.feedback={ok:false,text:run.phase==='we'?'Recheck the '+(!modelOk&&!reasonOk?'model and written evidence.':!modelOk?'model.':'written evidence.'): 'Not quite yet. Your streak reset. Correct the model and written evidence, then try a fresh '+copy.taskLower+'.'};
 refreshModel();updateChallenge();updateActions();showFeedback();
}
function advance(){
 if(run.final){finalState.queue.shift();if(finalState.queue.length)openFinalTask();else finishFinal();return}
 if(run.phase==='we'){startPhase('you',{newRound:true});return}
 const cp=run.checkpoint;
 if(cp.status==='review'){run.round++;run.training=true;startPhase('do');return}
 if(cp.status==='pass'){
  if(run.tier===2&&run.independent.size<C.RULES.minLessonItems){run.round++;startPhase('you',{newRound:true});return}
  if(run.tier===2){run.completed=true;cleared.add(run.id);showCompletion();return}
  run.tier++;run.round=1;run.order=1;run.training=false;startPhase('you',{newRound:true});return
 }
 run.order++;startPhase('you');
}
function showCompletion(){
 $('gameLayout').hidden=true;$('complete').hidden=false;$('completeHeading').textContent='Lesson cleared!';$('completeText').textContent='You cleared Mild, Medium and Spicy for '+lesson(run.id).title+'. '+(lesson(run.id).optional?'Optional extension cleared.':C.nextCore(run.id)===null?'All core lessons are cleared. The '+Pack.challenge+' is unlocked.':'The next core lesson is unlocked.');
 $('nextLesson').hidden=lesson(run.id).optional||C.nextCore(run.id)===null;$('nextLesson').textContent='Next lesson '+C.nextCore(run.id)+' →';
}
function renderEvidence(){
 $('metricLessons').textContent=C.coreCount(cleared);$('metricCorrect').textContent=evidence.filter(e=>e.firstAttemptCorrect).length;$('metricPractice').textContent=evidence.filter(e=>e.phase==='We Do').length;$('metricFinal').textContent=finalState.passed.size+' / '+finalTasks.length;
 const rows=$('eventRows');rows.replaceChildren();$('noEvents').hidden=evidence.length>0;$('export').disabled=!evidence.length;
 for(let e of evidence){let tr=make('tr');[e.lesson+' · '+e.objective,e.phase+' / '+e.difficulty,e.problem,e.submittedModel.join(', ')+' · '+e.modelSummary,e.chosenReasoning,e.attempt,e.coinsAfter===null?'—':e.coinsAfter+' / '+e.streakAfter,e.outcome].forEach(v=>tr.append(make('td','',String(v))));rows.append(tr)}
}
function exportEvidence(){let out={schemaVersion:2,packId:Pack.id,prototype:'CodeBronx Learning City — '+Pack.title,curriculum:Pack.source,standards:'Draft mapping',completion:[...cleared],rules:C.RULES,events:evidence,checkpoints,unitCheckpoint:{total:finalTasks.length,passed:[...finalState.passed],attempts:finalState.attempts},shop};let blob=new Blob([JSON.stringify(out,null,2)],{type:'application/json'}),url=URL.createObjectURL(blob),a=make('a');a.href=url;a.download='codebronx-'+Pack.id+'-evidence.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)}
function beginFinal(){
 if(!C.core.every(id=>cleared.has(id)))return;
 if(finalState.passed.size===finalTasks.length){finalState.passed.clear();finalState.queue=[]}
 finalState.started=true;finalState.queue=finalState.queue.filter(t=>!finalState.passed.has(t.key));if(!finalState.queue.length)finalState.queue=finalTasks.filter(t=>!finalState.passed.has(t.key)).map(t=>({...t}));
 openFinalTask();
}
function openFinalTask(){
 const task=finalState.queue[0];if(!task)return finishFinal();finalState.active=true;let q=newQuestion(task.id,task.tier,x=>!task.operation||x.operation===task.operation);
 run={id:task.id,final:true,finalKey:task.key,tier:task.tier,phase:'you',checkpoint:C.newCheckpoint(),round:1,order:1,attempt:0,locked:false,completed:false,q,values:q.initial.slice(),answers:initialAnswers(q,'you'),actionTrace:[],feedback:null,training:false};showView('game');
 $('lessonKicker').textContent=Pack.label+' · '+Pack.challenge;$('lessonTitle').textContent=lesson(run.id).title;$('lessonObjective').textContent='Independent checkpoint · '+lesson(run.id).standard;
 if(!workbench){workbench=new Pack.Workbench($('canvas'),$('worldLabels'),changeModel);$('glNotice').hidden=!workbench.error}renderTask();
}
function finishFinal(){finalState.active=false;run.completed=true;$('gameLayout').hidden=true;$('complete').hidden=false;$('completeHeading').textContent=finalState.passed.size===finalTasks.length?'🏆 '+Pack.challenge+' cleared!':'Checkpoint results';$('completeText').textContent=finalState.passed.size+' of '+finalTasks.length+' checkpoints cleared. '+(finalState.passed.size===finalTasks.length?'You demonstrated the sampled core objectives.':'Review the uncleared topics and retry only those with new problems.');$('nextLesson').hidden=true;}
$('finalButton').addEventListener('click',beginFinal);
$('lessonsNav').addEventListener('click',()=>showView('lessons'));$('backLessons').addEventListener('click',()=>showView('lessons'));$('endLessons').addEventListener('click',()=>showView('lessons'));$('evidenceNav').addEventListener('click',()=>showView('evidence'));$('export').addEventListener('click',exportEvidence);
$('nextLesson').addEventListener('click',()=>{if(run.completed&&!lesson(run.id).optional&&C.nextCore(run.id)!==null)openLesson(C.nextCore(run.id))});
$('pause').addEventListener('click',()=>{if(run?.phase==='do'&&!run.demoDone){run.demoPaused=!run.demoPaused;updateActions()}});
$('replay').addEventListener('click',playDemo);$('primary').addEventListener('click',submit);
$('hint').addEventListener('click',()=>{if(run.phase==='we'&&!run.locked){run.hintUsed=true;$('phaseText').textContent='Hint · '+stepText()+' Remember: '+adapterFor(question()).hint(question())}});
$('reset').addEventListener('click',()=>{if(!run.locked&&run.phase!=='do'){run.values=(run.phase==='we'?question().guide:question().initial).slice();run.choice=null;run.answers=initialAnswers(question(),run.phase);run.responseChecks=null;run.actionTrace.push({action:'reset'});refreshModel();updateActions()}});
$('mapLink').addEventListener('click',e=>{if((runs.size||evidence.length)&&!window.confirm('Leave this lesson pack? Progress will reset when you leave.'))e.preventDefault()});
$('unitEyebrow').textContent=Pack.label;
$('unitTitle').textContent=Pack.title;
$('unitSubtitle').textContent=Pack.subtitle;
$('walletLabel').textContent=copy.wallet;
$('taskPlural').textContent=copy.plural;
$('mathHelp').textContent=Pack.mathHelp||'Type fractions with /, mixed numbers with a space (1 1/4), and multiplication with × or x.';
$('mapLink').href=Pack.backHref||'../world/';
$('mapLink').textContent=Pack.backLabel||'← Map';
$('coinDetails').textContent=C.RULES.streak+' consecutive first-try successes + '+C.RULES.minimum+' challenge coins. +'+C.RULES.reward+' for the first '+C.RULES.rewardCap+' first-try successes; −'+C.RULES.penalty+' per mistake.';
renderLessons();
