'use strict';
const C=Curriculum,$=id=>document.getElementById(id);
const bags={},cleared=new Set(),runs=new Map(),evidence=[],checkpoints=[],shop={coins:10,orders:0};
const names=['Nia','Jalen','Sam','Camila','Mateo','Ari','Noor','Jules','Tariq'];
let run=null,view='lessons',workbench=null,demoTimer=null,demoToken=0,activeCustomer=0,loaded=false;
const sectionInfo=[['A','Equal groups of fractions',1,6],['B','Addition and subtraction of fractions',7,14],['C','Tenths and hundredths',15,18],['+','Optional extension lessons',19,20]];
const make=(tag,cls,text)=>{let e=document.createElement(tag);if(cls)e.className=cls;if(text!==undefined)e.textContent=text;return e};
function renderLessons(){
 $('unitProgress').textContent=[...cleared].filter(x=>x<=18).length+' / 18';$('unitBar').style.width=100*[...cleared].filter(x=>x<=18).length/18+'%';
 const root=$('lessonList');root.replaceChildren();
 sectionInfo.forEach(([letter,title,from,to])=>{
  const section=make('section','section'),head=make('div','section-head');head.append(make('div','sect-letter',letter),make('h2','',title));section.append(head);
  const grid=make('div','lesson-grid');
  for(const lesson of C.lessons.slice(from-1,to)){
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
 let existing=runs.get(id);if(!existing||existing.completed){existing={id,tier:0,phase:'do',checkpoint:C.newCheckpoint(),round:1,order:1,attempt:0,choice:null,locked:false,completed:false,q:null,values:[],actionTrace:[],feedback:null,training:true};runs.set(id,existing);}
 run=existing;showView('game');
 $('lessonKicker').textContent='Unit 3 · Lesson '+id+(C.lessons[id-1].optional?' · Extension':'');$('lessonTitle').textContent=C.lessons[id-1].title;$('lessonObjective').textContent=C.lessons[id-1].objective+' · '+C.lessons[id-1].standard;
 $('complete').hidden=true;$('gameLayout').hidden=false;
 if(!workbench){workbench=new PizzaWorkbench($('canvas'),$('worldLabels'),changeModel);$('glNotice').hidden=!workbench.error}
 if(!run.q)startPhase('do');else{renderTask();if(run.phase==='do'&&!run.demoDone)playDemo()}
}
function question(){return run.q}
function startPhase(phase,{newRound=false}={}){
 cancelDemo();run.phase=phase;run.attempt=0;run.choice=null;run.locked=false;run.feedback=null;run.hintUsed=false;run.demoDone=false;run.actionTrace=[];
 if(phase==='you'&&newRound){run.checkpoint=C.newCheckpoint();run.order=1}
 if(phase==='you')activeCustomer++;
 run.q=C.freshQuestion(run.id,run.tier,bags);run.values=(phase==='we'?run.q.guide:run.q.initial).slice();
 if(phase==='do')run.training=true;
 renderTask();if(phase==='do')playDemo();
}
function stepText(){
 if(run.phase==='do')return run.demoDone?'Model complete · '+question().explain:'Watch the chef build the representation, then connect it to the equation.';
 if(run.phase==='we'){
  const q=question();const worked=q.model==='plot'?'Some measurements are already plotted. Add the missing markers.':q.model==='line'?'The first part of the jump is modeled. Finish the jump.':q.model==='grid'?'The first fraction has been converted to hundredths. Add the remaining amount.':q.model==='groups'?(q.id===20?'Some sign panels have trim. Complete the remaining panels.':'Some plates are prepared. Complete the unfinished groups or portions.'):'The starting amount or a worked portion is already in place. Finish the model.';
  return '50% guided · '+worked+' Then choose the matching reasoning.';
 }
 return 'Independent order · Build the model and select the matching reasoning. No hints.';
}
function modelTitle(q){return q.model==='groups'?(q.id===20?'Sign panel lengths':'Group plates'):q.model==='slices'?'Pizza fraction trays':q.model==='line'?(q.inputPlot?'Measurement plot + number line':'Fraction number line'):q.model==='plot'?'Measurement line plot':'Hundredths boards'}
function modelTip(q){return q.model==='line'?'Tap a tick in the 3D scene or move the marker with − / +.':q.model==='plot'?'Tap a tick to add one measurement marker. Shift-click or use − to remove.':q.model==='grid'?'Tap a square to shade through it, or use ±10 and ±1 to fill tenths and hundredths.':q.id===20?'Tap a panel or use − / + to adjust its fractional trim.':'Tap a plate or tray to add a piece; Shift-click or use − to remove.'}
function renderTask(){
 const q=question(),L=C.lessons[run.id-1];
 if(run.completed){showCompletion();return}
 ['lessonView','evidenceView'].forEach(x=>$(x).hidden=true);$('gameView').hidden=false;$('gameLayout').hidden=false;$('complete').hidden=true;
 $('phaseTrack').replaceChildren();['do','we','you'].forEach((v,i)=>{const s=make('div','step'+(run.phase===v?' current':run.training&&i<['do','we','you'].indexOf(run.phase)?' done':''),['I Do','We Do','You Do'][i]);$('phaseTrack').append(s)});
 $('tierTrack').replaceChildren();C.LEVELS.forEach((v,i)=>$('tierTrack').append(make('div','step'+(i===run.tier?' current':i<run.tier?' done':''),(i<run.tier?'✓ ':'')+v)));
 $('prompt').textContent=q.prompt;$('phaseText').textContent=stepText();$('choiceQuestion').textContent=q.choiceQuestion;$('npcName').textContent=run.phase==='you'?names[activeCustomer%names.length]:'Chef Maya';$('avatar').textContent=run.phase==='you'?'🧑':'👩🏽‍🍳';
 $('npcRole').textContent=run.phase==='do'?'I Do · Demonstration':run.phase==='we'?'We Do · Guided practice':'You Do · Customer order';$('worldActivity').textContent=run.phase==='you'?'Customer counter':'Chef Maya’s workbench';
 $('modelName').textContent=modelTitle(q);$('modelTip').textContent=modelTip(q);
 if(q.inputPlot){$('dataSummary').hidden=false;$('dataSummary').textContent='Plot counts: '+q.inputPlot.map((n,i)=>n?C.mixed(i,8)+' ft: '+n:'').filter(Boolean).join(' · ')}else $('dataSummary').hidden=true;
 buildControls();buildChoices();refreshModel();updateChallenge();updateActions();showFeedback();
 $('taskNote').textContent=run.phase==='do'?'Watch the entire demonstration to unlock We Do.':run.phase==='we'?'Guided attempts do not change your challenge balance.': 'Mistakes reset the streak; two consecutive missed first attempts or zero coins trigger review. Shop coins stay separate.';
}
function buildControls(){
 const q=question(),root=$('modelControls');root.replaceChildren();
 run.values.forEach((v,i)=>{const cell=make('div','control-cell');const title=q.model==='groups'?(q.id===20?'Panel ':'Plate ')+(i+1):q.model==='slices'?'Pizza '+(i+1):q.model==='grid'?'Board '+(i+1):q.model==='line'?'Marker':(i===0?'0':C.mixed(i,8))+' ft';
  cell.append(make('span','label',title),make('b','val',''));const controls=make('div','btns');
  for(const n of q.model==='grid'?[-10,-1,1,10]:[-1,1]){let btn=make('button','',n>0?'+'+n:'−'+Math.abs(n));btn.type='button';btn.dataset.delta=String(n);btn.setAttribute('aria-label',(n>0?'Add ':'Remove ')+Math.abs(n)+(q.model==='plot'?' marker(s) at ':' fractional pieces from ')+title);btn.addEventListener('click',()=>changeModel(i,n,'delta'));controls.append(btn)}
  cell.append(controls);root.append(cell);
 });
}
function buildChoices(){
 const root=$('options');root.replaceChildren();question().options.forEach((option,i)=>{const b=make('button','option',option);b.type='button';b.setAttribute('aria-pressed','false');b.addEventListener('click',()=>{if(!run.locked&&run.phase!=='do'){run.choice=option;run.actionTrace.push({action:'reasoning',value:option});refreshChoice();updateActions()}});root.append(b)});refreshChoice();
}
function refreshChoice(){[...$('options').children].forEach((b,i)=>{const chosen=run.choice===question().options[i];b.classList.toggle('selected',chosen);b.setAttribute('aria-pressed',String(chosen));b.disabled=run.locked||run.phase==='do'})}
function maxAt(q,i){return q.model==='line'?q.max:q.model==='plot'?10:q.denom}
function refreshModel(gesture=0){
 const q=question();
 [...$('modelControls').children].forEach((cell,i)=>{cell.querySelector('.val').textContent=q.model==='plot'?run.values[i]+' marks':run.values[i]+'/'+q.denom;cell.querySelectorAll('button').forEach(b=>{let delta=Number(b.dataset.delta);b.disabled=run.locked||run.phase==='do'||(delta<0?run.values[i]===0:run.values[i]===maxAt(q,i))})});
 $('modelTotal').textContent=q.model==='plot'?C.sum(run.values)+' markers':q.model==='line'?C.mixed(run.values[0],q.denom)+(q.unit==='ft'?' ft':''):'Total '+C.sum(run.values)+'/'+q.denom+' '+q.unit;
 $('shopCoins').textContent=shop.coins;$('shopOrders').textContent=shop.orders;refreshChoice();if(workbench)workbench.draw(q,run.values,run.phase,gesture);
}
function changeModel(i,n,mode='delta'){
 if(!run||view!=='game'||run.phase==='do'||run.locked||run.completed||i<0||i>=run.values.length)return;
 let old=run.values[i],val=Math.max(0,Math.min(maxAt(question(),i),mode==='set'?n:old+n));if(val===old)return;
 run.values[i]=val;run.actionTrace.push({action:mode,index:i,before:old,after:val});refreshModel();updateActions();
}
function updateChallenge(){
 $('challenge').hidden=run.phase!=='you';let cp=run.checkpoint;
 $('checkpointLabel').textContent=C.LEVELS[run.tier]+' · Order '+run.order+' · Round '+run.round;$('coins').textContent='🪙 '+cp.coins+' / '+C.RULES.minimum;$('coinBar').style.width=Math.min(100,100*cp.coins/C.RULES.minimum)+'%';$('streak').textContent='First-try correct streak: '+cp.streak+' / '+C.RULES.streak;
}
function updateActions(){
 let phase=run.phase,cp=run.checkpoint;$('replay').hidden=phase!=='do';$('hint').hidden=phase!=='we'||run.locked;$('reset').hidden=phase==='do'||run.locked;
 let b=$('primary');b.disabled=false;
 if(phase==='do'){b.textContent='Continue to We Do';b.disabled=!run.demoDone}
 else if(run.locked){b.textContent=phase==='we'?'Continue to You Do':cp.status==='review'?'Return to I Do':cp.status==='pass'?(run.tier===2?'Finish lesson':'Unlock '+C.LEVELS[run.tier+1]):'Next '+C.LEVELS[run.tier]+' order'}
 else{b.textContent=phase==='we'?'Check together':'Serve order';b.disabled=run.choice===null}
}
function showFeedback(){const f=run.feedback;$('feedback').hidden=!f;if(f){$('feedback').textContent=f.text;$('feedback').className='feedback'+(f.ok?'':' bad')}}
function playDemo(){
 cancelDemo();const token=demoToken,q=question();run.demoDone=false;run.choice=null;run.values=q.initial.slice();$('phaseText').textContent='I Do · Start with the quantities in the ticket.';refreshModel(.35);updateActions();
 let snapshots=[],v=q.initial.slice();let stride=q.model==='grid'?10:1;
 for(let i=0;i<v.length;i++){
  while(v[i]!==q.answer[i]){let step=Math.min(stride,Math.abs(q.answer[i]-v[i]));v[i]+=Math.sign(q.answer[i]-v[i])*step;snapshots.push(v.slice())}
 }
 const ms=Math.max(130,Math.min(460,8500/Math.max(1,snapshots.length)));
 let j=0;const tick=()=>{
  if(token!==demoToken||view!=='game'||run.phase!=='do')return;
  if(j<snapshots.length){run.values=snapshots[j++].slice();$('phaseText').textContent=q.model==='line'?'I Do · Move the marker to represent the calculation.':q.model==='plot'?'I Do · Place each measurement at its matching tick.':q.model==='grid'?'I Do · Ten hundredth-squares are one tenth. Shade the equivalent amount.':q.model==='groups'?'I Do · Build the fractional amount on each plate.':'I Do · Add or remove equal-size pieces to model the calculation.';refreshModel((1+Math.sin(j*1.4))*.65);demoTimer=setTimeout(tick,ms)}
  else{run.demoDone=true;run.choice=q.correctChoice;$('phaseText').textContent='Model complete · '+q.explain;refreshModel(.1);updateActions();demoTimer=null}
 };
 demoTimer=setTimeout(tick,650);
}
function submit(){
 if(!run||view!=='game'||run.completed)return;
 if(run.phase==='do'){if(run.demoDone)startPhase('we');return}
 if(run.locked){advance();return}
 if(run.choice===null)return;
 const q=question(),modelOk=C.checkModel(q,run.values),reasonOk=run.choice===q.correctChoice,correct=modelOk&&reasonOk;
 run.attempt++;let before=run.checkpoint;
 if(run.phase==='you')run.checkpoint=C.score(run.checkpoint,correct,run.attempt);
 const cp=run.checkpoint;
 const event={lesson:run.id,objective:C.lessons[run.id-1].objective,standard:C.lessons[run.id-1].standard,phase:run.phase==='we'?'We Do':'You Do',difficulty:C.LEVELS[run.tier],round:run.round,order:run.order,problem:q.prompt,signature:q.signature,model:q.model,denominator:q.denom,submittedModel:run.values.slice(),chosenReasoning:run.choice,attempt:run.attempt,hintUsed:run.hintUsed,modelCorrect:modelOk,reasoningCorrect:reasonOk,correct,firstAttemptCorrect:run.phase==='you'&&correct&&run.attempt===1,coinsBefore:run.phase==='you'?before.coins:null,coinsAfter:run.phase==='you'?cp.coins:null,streakAfter:run.phase==='you'?cp.streak:null,outcome:run.phase==='you'&&cp.status==='review'?'Targeted review':correct?(run.attempt===1?'Correct first attempt':'Corrected'):'Retry required',actions:run.actionTrace.map(a=>({...a}))};
 evidence.push(event);
 if(run.phase==='you'&&cp.status!=='active')checkpoints.push({lesson:run.id,tier:C.LEVELS[run.tier],round:run.round,...cp});
 if(correct){run.locked=true;if(run.phase==='you'){shop.orders++;shop.coins+=run.attempt===1?7:5}
  if(run.phase==='we')run.feedback={ok:true,text:'Guided practice complete! '+q.explain};
  else if(cp.status==='review')run.feedback={ok:false,text:cp.reason+' Review this difficulty with Chef Maya. Earlier checkpoints stay cleared.'};
  else if(cp.status==='pass')run.feedback={ok:true,text:C.LEVELS[run.tier]+' cleared! '+q.explain};
  else run.feedback={ok:true,text:'Order accepted! '+(run.attempt===1?'First-try success. ':'Correction accepted; no first-try streak or challenge-coin credit. ')+'Try a fresh order at this level.'};
 }else if(run.phase==='you'&&cp.status==='review'){run.locked=true;run.feedback={ok:false,text:cp.reason+' Return to I Do for targeted review. Previously cleared checkpoints remain cleared.'}}
 else run.feedback={ok:false,text:run.phase==='we'?'Recheck the '+(!modelOk&&!reasonOk?'model and reasoning.':!modelOk?'model.':'reasoning choice.'): 'Not quite yet. Your streak reset. Correct the model and reasoning, then try a fresh order.'};
 refreshModel();updateChallenge();updateActions();showFeedback();
}
function advance(){
 if(run.phase==='we'){startPhase('you',{newRound:true});return}
 const cp=run.checkpoint;
 if(cp.status==='review'){run.round++;run.training=true;startPhase('do');return}
 if(cp.status==='pass'){
  if(run.tier===2){run.completed=true;cleared.add(run.id);showCompletion();return}
  run.tier++;run.round=1;run.order=1;run.training=false;startPhase('you',{newRound:true});return
 }
 run.order++;startPhase('you');
}
function showCompletion(){
 $('gameLayout').hidden=true;$('complete').hidden=false;$('completeText').textContent='You cleared Mild, Medium and Spicy for '+C.lessons[run.id-1].title+'. '+(run.id===18?'All core lessons are cleared. Optional extensions are available; the end-of-unit challenge is planned.':run.id>18?'Optional extension cleared.':'The next core lesson is unlocked.');
 $('nextLesson').hidden=run.id>=18;$('nextLesson').textContent='Next lesson '+(run.id+1)+' →';
}
function renderEvidence(){
 $('metricLessons').textContent=[...cleared].filter(l=>l<=18).length;$('metricCorrect').textContent=evidence.filter(e=>e.firstAttemptCorrect).length;$('metricPractice').textContent=evidence.filter(e=>e.phase==='We Do').length;
 const rows=$('eventRows');rows.replaceChildren();$('noEvents').hidden=evidence.length>0;$('export').disabled=!evidence.length;
 for(let e of evidence){let tr=make('tr');[e.lesson+' · '+e.objective,e.phase+' / '+e.difficulty,e.problem,e.submittedModel.join(', ')+' (denominator '+e.denominator+')',e.chosenReasoning,e.attempt,e.coinsAfter===null?'—':e.coinsAfter+' / '+e.streakAfter,e.outcome].forEach(v=>tr.append(make('td','',String(v))));rows.append(tr)}
}
function exportEvidence(){let out={prototype:'CodeBronx Learning City — Pizza Shop Unit 3',curriculum:'IM Grade 4 Unit 3 (2021)',standards:'Draft mapping',completion:[...cleared],rules:C.RULES,events:evidence,checkpoints,shop};let blob=new Blob([JSON.stringify(out,null,2)],{type:'application/json'}),url=URL.createObjectURL(blob),a=make('a');a.href=url;a.download='codebronx-pizza-unit-evidence.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)}
$('lessonsNav').addEventListener('click',()=>showView('lessons'));$('backLessons').addEventListener('click',()=>showView('lessons'));$('endLessons').addEventListener('click',()=>showView('lessons'));$('evidenceNav').addEventListener('click',()=>showView('evidence'));$('export').addEventListener('click',exportEvidence);
$('nextLesson').addEventListener('click',()=>{if(run.completed&&run.id<18)openLesson(run.id+1)});
$('replay').addEventListener('click',playDemo);$('primary').addEventListener('click',submit);
$('hint').addEventListener('click',()=>{if(run.phase==='we'&&!run.locked){run.hintUsed=true;$('phaseText').textContent='Hint · '+stepText()+' Remember: '+(question().model==='grid'?'10 hundredths equal 1 tenth.':question().model==='plot'?'Each mark stands for one measurement.':'Use equal-sized pieces or evenly spaced ticks.')}});
$('reset').addEventListener('click',()=>{if(!run.locked&&run.phase!=='do'){run.values=(run.phase==='we'?question().guide:question().initial).slice();run.choice=null;run.actionTrace.push({action:'reset'});refreshModel();updateActions()}});
$('mapLink').addEventListener('click',e=>{if((runs.size||evidence.length)&&!window.confirm('Return to Learning City? Unit progress will reset when you leave.'))e.preventDefault()});
renderLessons();
