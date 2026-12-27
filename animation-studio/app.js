"use strict";
const $=id=>document.getElementById(id),esc=v=>String(v??"").replace(/[&<>"']/g,m=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[m]));
const C=window.studioCurriculum,S=C.stations,V=window.studioVisuals,Stage=window.studioStage;
const key="codebronx_studio_rail_v2",fresh=()=>({i:0,done:{},completed:{},answers:{},taskIndex:{},sequence:[],plan:{grade:"",topic:"",objective:"",evidence:"",support:""},finished:false});
let st=fresh();
try{let a=JSON.parse(localStorage.getItem(key));if(a&&Number.isInteger(a.i)&&a.i>=0&&a.i<S.length&&a.done&&a.completed&&a.taskIndex&&a.plan)st={...fresh(),...a,plan:{...fresh().plan,...a.plan}}}catch{}
let phase="intro",beat=0,ti=0,token=0,sceneStart=0,sceneDuration=0,paused=false,pauseStart=0,travelTimer=0,raf=0,labTimer=0,labRunning=false,observed=false,selected=null,locked=false,labReady=false,referenceList=[],referenceIndex=0,visualKey="",resumeScene=false,sceneTrack="",readActive=false,started=false;
let reduced=matchMedia("(prefers-reduced-motion: reduce)").matches,soundOn=true,readOn=true;
let restartVoiceOnResume=false,activeVoice=null,voiceEpoch=0,voiceFrame=0,speakingLine=null;
const voiceAudio=$("guideAudio");voiceAudio.preload="auto";voiceAudio.volume=.96;
function voiceUI(){const b=$("narrate");b.textContent=readOn?"Read aloud: on":"Read aloud: off";b.setAttribute("aria-pressed",String(readOn));$("voiceStatus").textContent=paused?"Narration paused":readActive?"Guide speaking":readOn?"Narration ready":"Narration muted"}
const roomAudio=new Audio("assets/studio-ambience.mp3");roomAudio.loop=true;roomAudio.volume=.13;
const imgCache=new Map();
function preload(id){if(imgCache.has(id))return imgCache.get(id);const a=V.assets[id];if(!a)return null;let im=new Image();im.decoding="async";im.src=a.file;imgCache.set(id,im);return im}
function save(){try{localStorage.setItem(key,JSON.stringify(st));$("save").textContent="Progress saved on this device."}catch{$("save").textContent="Progress could not be saved on this device."}}
function station(){return S[st.i]}function task(){return station().tasks[ti]}function taskId(){return st.i+":"+ti}
function maxStation(){let i=0;while(i<S.length-1&&st.done[i])i++;return i}
function header(){
 $("experience").dataset.station=String(st.i);
 $("location").textContent=station().room;$("missionKicker").textContent="STATION "+(st.i+1)+" / "+S.length;$("objectiveTitle").textContent=st.finished?"Production complete":station().goal;
 $("counter").textContent=Object.keys(st.done).filter(k=>st.done[k]).length+" / "+S.length;
 $("route").innerHTML=S.map((s,i)=>'<span class="'+(st.done[i]?"passed":i===st.i?"current":"")+'" title="'+esc(s.nav)+'"></span>').join("");
 $("nav").innerHTML=S.map((s,i)=>'<button type="button" data-step="'+i+'" '+(i>maxStation()?"disabled":"")+' class="'+(i===st.i?"active":st.done[i]?"done":"")+'"><b>'+(st.done[i]?"✓":i+1)+'</b>'+esc(s.nav)+'</button>').join("");
 $("nav").querySelectorAll("button").forEach(b=>b.onclick=()=>go(+b.dataset.step));
 const XY=[[.25,.25],[.75,.25],[.75,.25],[.25,.75],[.25,.75],[.25,.75],[.75,.75],[.75,.75]];
 $("img").style.setProperty("--x",XY[st.i][0]);$("img").style.setProperty("--y",XY[st.i][1]);
}
function setPhase(p){phase=p;$("experience").dataset.phase=p;$("intro").hidden=p!=="intro";$("dialogue").hidden=p!=="scene";$("workShell").hidden=p!=="work";$("sceneHint").textContent=p==="work"?"Camera stopped · complete the production checkpoint":p==="scene"?"Guided camera · follow the studio team":"Guided camera · no movement controls"}
function sound(){let b=$("sound");b.textContent=soundOn?"Sound: on":"Sound: off";b.setAttribute("aria-pressed",String(soundOn));if(started&&soundOn)roomAudio.play().catch(()=>{});else roomAudio.pause()}
$("sound").onclick=()=>{soundOn=!soundOn;sound()};
function setMotion(){let b=$("motion");b.textContent=reduced?"Motion: off":"Motion: on";b.setAttribute("aria-pressed",String(reduced));window.studioWorld?.setReduced(reduced)}
$("motion").onclick=()=>{reduced=!reduced;setMotion()};setMotion();
function voiceMouth(value){window.studioWorld?.setVoicing(value);window.studioWorld?.setMouth(value ? .65 : 0);roomAudio.volume=value ? .035 : .13}
function stopVoice(){voiceEpoch++;cancelAnimationFrame(voiceFrame);voiceAudio.pause();voiceAudio.onended=voiceAudio.onerror=voiceAudio.onplaying=null;voiceAudio.removeAttribute("src");voiceAudio.load();if("speechSynthesis" in window)window.speechSynthesis.cancel();activeVoice=null;speakingLine=null;readActive=false;voiceMouth(false);voiceUI()}
function voiceEnded(own){if(own!==voiceEpoch)return;readActive=false;cancelAnimationFrame(voiceFrame);voiceMouth(false);voiceUI()}
function deviceRead(text,own){if(own!==voiceEpoch||!readOn||paused)return;if(!("speechSynthesis" in window)){voiceEnded(own);$("voiceStatus").textContent="Audio unavailable — read the speech bubble";return}let line=new SpeechSynthesisUtterance(text);speakingLine=line;line.lang="en-US";line.rate=.94;
 const voices=speechSynthesis.getVoices().filter(v=>v.lang.startsWith("en"));const names=[/Daniel|Alex|Google US English|Aaron/i,/Samantha|Karen|Google UK English Female/i,/Moira|Tessa|Samantha/i,/Alex|Google UK English Male|Daniel/i,/Victoria|Samantha|Karen/i,/Fred|Daniel|Alex/i,/Tessa|Karen|Samantha/i,/Daniel|Alex|Google US English|Aaron/i];
 line.voice=voices.find(v=>names[st.i].test(v.name))||voices[st.i%Math.max(voices.length,1)]||null;line.onstart=()=>{if(own!==voiceEpoch)return;readActive=true;voiceMouth(true);voiceUI()};line.onend=()=>voiceEnded(own);line.onerror=()=>{if(own!==voiceEpoch)return;voiceEnded(own);$("voiceStatus").textContent="Tap read aloud off/on to retry audio"};speechSynthesis.speak(line)
}
function startVoice(b){stopVoice();if(!readOn||paused)return;const own=voiceEpoch;activeVoice=window.studioNarration?.[st.i]?.[beat]||null;readActive=true;voiceUI();
 if(!activeVoice){deviceRead(b.text,own);return}
 const info=activeVoice;voiceAudio.src=info.audio;voiceAudio.onplaying=()=>{if(own!==voiceEpoch)return;voiceMouth(true);voiceUI();const lips=()=>{if(own!==voiceEpoch||voiceAudio.paused||voiceAudio.ended)return;const level=info.envelope?.[Math.floor(voiceAudio.currentTime*20)]??.6;window.studioWorld?.setMouth(level);voiceFrame=requestAnimationFrame(lips)};cancelAnimationFrame(voiceFrame);lips()};voiceAudio.onended=()=>voiceEnded(own);voiceAudio.onerror=()=>{if(own!==voiceEpoch)return;activeVoice=null;deviceRead(b.text,own)};
 voiceAudio.play().catch(()=>{if(own!==voiceEpoch)return;activeVoice=null;deviceRead(b.text,own)})
}
$("narrate").onclick=()=>{readOn=!readOn;restartVoiceOnResume=readOn&&paused;if(!readOn)stopVoice();else if(phase==="scene"&&!paused&&sceneStart)startVoice(station().beats[beat]);voiceUI()};
voiceUI();
function refLabel(a){return a.sourceLabel||("Original PD · Day "+a.day+" · Slide"+(a.slides.length>1?"s ":" ")+a.slides.join(", "))}
function setVisual(id){
 if(!V.assets[id])return;visualKey=id;const a=V.assets[id],im=preload(id);$("visualTitle").textContent=a.title;$("visualSource").textContent=refLabel(a);$("visualImage").src=a.file;$("visualImage").alt=a.title+" — "+a.description;$("visualReference").hidden=false;window.studioWorld?.setReference(st.i,im,a.title,refLabel(a))
}
function hideVisual(){visualKey="";$("visualReference").hidden=true;window.studioWorld?.clearReference()}
function allRefs(){return [...new Set([...station().beats.map(b=>b.ref),...station().tasks.flatMap(t=>[t.image,...(t.optionRefs||[])]),...(V.supplement[st.i]||[])].filter(id=>V.assets[id]))]}
function renderRef(){let a=V.assets[referenceList[referenceIndex]];if(!a)return;$("referenceDialogTitle").textContent=a.title;$("referenceDialogSource").textContent=refLabel(a);$("referenceDialogImage").src=a.file;$("referenceDialogImage").alt=a.title+" — "+a.description;$("referenceDescription").textContent=a.description;$("referenceCount").textContent=(referenceIndex+1)+" of "+referenceList.length;$("referencePrev").disabled=referenceIndex===0;$("referenceNext").disabled=referenceIndex===referenceList.length-1}
function openRefs(){referenceList=allRefs();if(!referenceList.length)return;referenceIndex=Math.max(0,referenceList.indexOf(visualKey));resumeScene=phase==="scene"&&!paused&&sceneStart>0&&(performance.now()-sceneStart<sceneDuration||readActive);if(resumeScene)togglePause();renderRef();$("visualDialog").showModal()}
$("inspectVisual").onclick=$("visualPicture").onclick=$("checkpointReferences").onclick=openRefs;
$("referenceClose").onclick=()=>$("visualDialog").close();$("referencePrev").onclick=()=>{referenceIndex--;renderRef()};$("referenceNext").onclick=()=>{referenceIndex++;renderRef()};$("visualDialog").addEventListener("close",()=>{if(resumeScene&&phase==="scene"&&paused)togglePause();resumeScene=false});
function closeJournal(){if($("journal").open)$("journal").close()}
$("journalButton").onclick=()=>{if($("journal").open)return;resumeJournal=phase==="scene"&&!paused&&sceneStart>0&&(performance.now()-sceneStart<sceneDuration||readActive);if(resumeJournal)togglePause();$("journal").showModal();$("journalButton").setAttribute("aria-expanded","true")};
let resumeJournal=false;$("journalClose").onclick=closeJournal;$("journal").addEventListener("close",()=>{$("journalButton").setAttribute("aria-expanded","false");if(resumeJournal&&phase==="scene"&&paused)togglePause();resumeJournal=false});
function cancel(){token++;clearTimeout(travelTimer);clearTimeout(labTimer);cancelAnimationFrame(raf);labRunning=false;sceneStart=0;paused=false;stopVoice();hideVisual();window.studioWorld?.setPaused(false);window.studioWorld?.stopScene()}
function go(i){if(i<0||i>maxStation()||i>=S.length)return;resumeJournal=false;closeJournal();st.i=i;st.taskIndex[i]=st.done[i]?0:st.taskIndex[i]||0;save();startStation()}
function caption(title,text,role,count){$("sceneTitle").textContent=title;$("sceneText").textContent=text;$("role").textContent=role;$("dialogueCount").textContent=count}
function startStation(){
 cancel();setPhase("scene");header();started=true;sound();beat=0;const own=token;
 caption("Moving through the studio",station().room,"STUDIO ROUTE","IN TRANSIT");$("pauseScene").hidden=true;$("narrate").disabled=true;$("voiceStatus").textContent="";$("dialogueNext").disabled=true;$("sceneProgress").style.width="0";
 const d=window.studioWorld?.go(st.i,false)||0;travelTimer=setTimeout(()=>{if(own===token)playBeat(0)},Math.max(250,d+100));
}
function playBeat(index){
 cancelAnimationFrame(raf);stopVoice();paused=false;window.studioWorld?.setPaused(false);beat=index;restartVoiceOnResume=false;let b=station().beats[beat];if(!b){openWork();return}
 caption(b.title,b.text,station().guide+" · "+station().role,(beat+1)+" / "+station().beats.length);
 if(b.ref)setVisual(b.ref);else hideVisual();sceneTrack=b.track||"";const clip=window.studioNarration?.[st.i]?.[beat];sceneDuration=Math.max(b.seconds,clip?.duration?clip.duration+.55:b.text.split(/\s+/).length/2.4+1)*1000;sceneStart=performance.now();
 $("pauseScene").hidden=false;$("pauseScene").textContent="Pause scene";$("narrate").disabled=false;$("dialogueNext").disabled=false;$("dialogueNext").textContent=beat===station().beats.length-1?"Go to checkpoint":"Next scene";
 $("sceneProgress").style.transition="none";$("sceneProgress").style.width="0";
 window.studioWorld?.playBeat(st.i,beat,sceneDuration,sceneTrack);startVoice(b);tickScene();
}
function tickScene(){
 if(phase!=="scene"||!sceneStart||paused)return;
 let q=Math.min(1,(performance.now()-sceneStart)/sceneDuration);$("sceneProgress").style.width=q*100+"%";
 if(q<1||readActive)raf=requestAnimationFrame(tickScene);else{$("pauseScene").textContent="Replay scene";window.studioWorld?.finishBeat?.()}
}
function togglePause(){
 if(phase!=="scene"||!sceneStart)return;
 if(!paused&&performance.now()-sceneStart>=sceneDuration&&!readActive){playBeat(beat);return}
 if(!paused){paused=true;pauseStart=performance.now();cancelAnimationFrame(raf);voiceAudio.pause();cancelAnimationFrame(voiceFrame);if(speakingLine&&"speechSynthesis" in window)speechSynthesis.pause();voiceMouth(false);voiceUI();window.studioWorld?.setPaused(true);$("pauseScene").textContent="Resume scene"}else{paused=false;sceneStart+=performance.now()-pauseStart;window.studioWorld?.setPaused(false);$("pauseScene").textContent="Pause scene";if(readOn&&restartVoiceOnResume){restartVoiceOnResume=false;startVoice(station().beats[beat])}else if(readOn&&readActive){if(activeVoice){voiceAudio.play().catch(()=>startVoice(station().beats[beat]))}else if(speakingLine&&"speechSynthesis" in window){speechSynthesis.resume();voiceMouth(true)}}voiceUI();tickScene()}
}
$("pauseScene").onclick=togglePause;
$("dialogueNext").onclick=()=>{if(phase!=="scene")return;if(beat<station().beats.length-1)playBeat(beat+1);else openWork()};
function openWork(){
 cancel();const own=token;caption("Production checkpoint","Use what you just saw to make a production decision.","STUDIO ROUTE","CHECKPOINT");$("pauseScene").hidden=true;$("narrate").disabled=true;$("voiceStatus").textContent="";$("dialogueNext").disabled=true;
 const d=window.studioWorld?.go(st.i,true)||0;travelTimer=setTimeout(()=>{if(own!==token)return;setPhase("work");ti=st.done[st.i]?0:Math.min(station().tasks.length-1,st.taskIndex[st.i]||0);renderTask()},Math.max(100,d+50))
}
function primary(label,enabled,func){const b=$("primary");b.textContent=label;b.disabled=!enabled;b.onclick=func}
function feedback(ok,title,text){$("feedback").innerHTML='<div class="feedback '+(ok?"ok":"no")+'"><b>'+esc(title)+'</b>'+esc(text)+'</div>'}
function clear(){$("feedback").innerHTML=""}
function finishTask(text){
 st.completed[taskId()]=true;if(selected!==null)st.answers[taskId()]=selected;
 if(station().tasks.every((_,i)=>st.completed[st.i+":"+i]))st.done[st.i]=true;save();header();feedback(true,"Checkpoint passed",text);
 primary(ti<station().tasks.length-1?"Next challenge":st.i===7?"Download classroom plan":"Continue mission",true,continueTask);
}
function continueTask(){
 if(!st.completed[taskId()])return;
 if(ti<station().tasks.length-1){ti++;st.taskIndex[st.i]=ti;save();renderTask()}else if(st.i<7&&st.done[st.i])go(st.i+1);else if(st.i===7)download()
}
function imageHTML(id,cls="task-image"){let a=V.assets[id];return a?'<button type="button" class="'+cls+' reference-thumb" data-ref="'+esc(id)+'" title="Enlarge source reference"><img src="'+esc(a.file)+'" alt="'+esc(a.title)+'"><span>'+esc(a.title)+'</span></button>':""}
function bindRefs(){document.querySelectorAll("[data-ref]").forEach(b=>b.onclick=()=>{visualKey=b.dataset.ref;openRefs()})}
function optionHTML(t,done=false){
 return t.options.map((o,i)=>'<button type="button" class="option '+(done&&i===t.correct?"correct":selected===i?"selected":"")+'" data-choice="'+i+'" aria-pressed="'+(selected===i)+'" '+(done||locked||labRunning?"disabled":"")+'><span class="letter">'+String.fromCharCode(65+i)+'</span><span class="option-copy">'+(t.optionRefs?.[i]&&V.assets[t.optionRefs[i]]?'<img class="choice-block" src="'+esc(V.assets[t.optionRefs[i]].file)+'" alt="'+esc(V.assets[t.optionRefs[i]].title)+'">':"")+'<span>'+esc(o)+'</span></span></button>').join("");
}
function bindChoices(t){
 const box=$("options");if(!box)return;box.innerHTML=optionHTML(t,!!st.completed[taskId()]);
 box.querySelectorAll("button").forEach(b=>b.onclick=()=>{if(t.kind==="lab"&&t.observeTrack&&!observed){feedback(false,"Observe the bug first","Watch the source-aligned take before selecting a repair.");return}selected=+b.dataset.choice;clear();bindChoices(t);primary("Check my answer",true,()=>check(t))})
}
function check(t){
 if(selected===null||locked||labRunning)return;
 if(t.kind==="lab"&&t.observeTrack&&!observed){feedback(false,"Observe first","Run the flawed take before selecting a repair.");return}
 if(selected!==t.correct){feedback(false,"Try again",t.feedback[selected]);primary("Choose another answer",false,()=>{});return}
 if(t.kind==="lab"){locked=true;labReady=true;bindChoices(t);feedback(true,"Good choice — verify it",t.feedback[selected]);$("run").disabled=false;$("run").textContent=t.runLabel;primary("Run the preview first",false,()=>{});return}
 finishTask(t.feedback[selected]);bindChoices(t)
}
function renderTask(){
 clearTimeout(labTimer);labRunning=false;observed=false;locked=false;labReady=false;selected=null;clear();header();
 const t=task(),done=!!st.completed[taskId()];
 $("deviceLabel").textContent=station().nav+" · "+(ti+1)+" of "+station().tasks.length;$("experience").dataset.task=t.kind;
 $("body").scrollTop=0;
 if(t.kind==="sequence"){renderSequence();return}
 if(t.kind==="plan"){renderPlan();return}
 const h='<h1>'+esc(t.q)+'</h1>';
 if(t.kind==="lab"){
  $("body").innerHTML='<div class="lab-layout"><div class="lab-left"><div class="lab-stage"><img id="stageImage" src="'+Stage.base+'opening.webp" alt="Scratch stage from the source Cat and Fish project"><div id="stageBubble" hidden></div></div><p id="stageCaption" class="stage-note" aria-live="polite">Ready for a production take.</p><button id="run" class="mini" type="button">'+esc(t.observeTrack?t.observeLabel:t.runLabel)+'</button><p class="simhint">Guided preview using the original PD stage captures; not the full Scratch editor.</p></div><div class="lab-right">'+h+(t.image?imageHTML(t.image):"")+'<div id="options" class="options"></div></div></div>';
  observed=!t.observeTrack||done;labReady=done;locked=done;selected=done?t.correct:null;
  $("run").disabled=!t.observeTrack&&!done;$("run").textContent=done?"Run again":t.observeTrack?t.observeLabel:t.runLabel;
  $("run").onclick=()=>runLab(t);showStage(Stage.at(t.observeTrack||t.track,0));bindChoices(t);bindRefs();
  if(done){feedback(true,"Checkpoint passed",t.success);primary(ti<station().tasks.length-1?"Next challenge":"Continue mission",true,continueTask)}else primary(t.observeTrack?"Observe the bug first":"Choose a block",false,()=>{});
 }else{
  $("body").innerHTML=h+(t.image?'<div class="question-reference">'+imageHTML(t.image)+'</div>':"")+'<div id="options" class="options"></div>';
  selected=done?t.correct:null;bindChoices(t);bindRefs();
  if(done){feedback(true,"Checkpoint passed",t.feedback[t.correct]);primary(ti<station().tasks.length-1?"Next challenge":"Continue mission",true,continueTask)}else primary("Check my answer",false,()=>{})
 }
}
function showStage(s){
 let im=$("stageImage");if(!im)return;im.src=Stage.base+s.frame+".webp";im.alt=s.caption;$("stageCaption").textContent=s.caption;let bubble=$("stageBubble");bubble.hidden=!s.bubble;bubble.textContent=s.bubble||"";window.studioWorld?.showStage(st.i,s);
}
function runLab(t){
 if(labRunning)return;const done=!!st.completed[taskId()];const observing=!!t.observeTrack&&!labReady&&!done;const track=observing?t.observeTrack:t.track;if(!track||(!observing&&!labReady&&!done))return;
 const seq=Stage.tracks[track];if(!seq)return;let own=token,taskKey=taskId(),j=0;labRunning=true;$("run").disabled=true;bindChoices(t);primary("Preview playing…",false,()=>{});
 function frame(){if(own!==token||taskKey!==taskId()||phase!=="work")return;if(j===seq.length){labRunning=false;$("run").disabled=false;if(observing){observed=true;$("run").textContent="Replay the bug";$("run").disabled=false;feedback(true,"Observation complete","Choose the change that fixes the problem you saw.");bindChoices(t);primary("Select a repair",false,()=>{})}else{finishTask(t.success);$("run").textContent="Run again";bindChoices(t)}return}const s=seq[j++];showStage(s);labTimer=setTimeout(frame,reduced?Math.min(700,s.ms):s.ms)}
 frame()
}
function renderSequence(){
 const done=!!st.completed[taskId()],order=done?["1","2","3","4","5"]:st.sequence;
 const available=["3","1","5","2","4"].map(id=>C.shots.find(x=>x.id===id));
 $("body").innerHTML='<h1>'+esc(task().q)+'</h1><div class="shot-options">'+available.map(s=>'<button type="button" data-shot="'+s.id+'" '+(done||order.includes(s.id)?"disabled":"")+'><img src="'+Stage.base+'shot-'+s.id+'.webp" alt=""><span>'+esc(s.label)+'</span></button>').join("")+'</div><ol class="shot-order" aria-label="Selected shot order">'+order.map(id=>'<li><img src="'+Stage.base+'shot-'+id+'.webp" alt=""><span>'+esc(C.shots.find(s=>s.id===id).action)+'</span></li>').join("")+'</ol><button id="clearOrder" type="button" class="mini" '+(done||!order.length?"disabled":"")+'>Reset order</button>';
 $("body").querySelectorAll("[data-shot]").forEach(b=>b.onclick=()=>{if(!st.sequence.includes(b.dataset.shot)){st.sequence.push(b.dataset.shot);save();clear();renderSequence()}});
 $("clearOrder").onclick=()=>{st.sequence=[];save();clear();renderSequence()};
 if(done){feedback(true,"Checkpoint passed",task().feedback);primary("Next challenge",true,continueTask)}
 else primary("Check storyboard",order.length===5,()=>{if(order.join("")==="12345"){finishTask(task().feedback);renderSequence()}else{feedback(false,"Revise the order","Start with the full fishbowl, then the hungry line. The costume changes before the family enters. Cat leaves last.");primary("Reset and revise",true,()=>{st.sequence=[];save();clear();renderSequence()})}})
}
const planFields=[["topic","Content topic or story","E.g., character motivations"],["objective","Content and computing objective","Students will…"],["evidence","Learning evidence","What will students create and explain?"],["support","Learner support","E.g., visual storyboard, pair programming, multilingual dialogue"]];
function validPlan(){return Object.keys(fresh().plan).every(k=>String(st.plan[k]||"").trim())}
function planText(){const p=st.plan;return "CodeBronx Animation Studio — Classroom Transfer Plan\n\nGrade / audience: "+p.grade+"\nTopic: "+p.topic+"\nLearning objective: "+p.objective+"\nAssessment evidence: "+p.evidence+"\nLearner support: "+p.support+"\n\nOptional companion production: Choose a small moment; storyboard, program, test, share and extend your own Scratch story.\nOriginal Cat and Fish project: "+C.originalProject+"\n"}
function download(){const u=URL.createObjectURL(new Blob([planText()],{type:"text/plain"}));let a=document.createElement("a");a.href=u;a.download="CodeBronx_Classroom_Transfer_Plan.txt";a.click();setTimeout(()=>URL.revokeObjectURL(u),1000)}
function renderPlan(){
 let done=st.finished,p=st.plan;
 if(done){$("body").innerHTML='<h1>Production complete</h1><p class="lead">You completed all eight guided studio departments. Your classroom transfer plan is ready to download.</p><div class="summary">'+S.map(s=>'<div><b>✓</b> '+esc(s.nav)+'</div>').join("")+'</div><details class="read" open><summary><b>Companion production task (optional)</b></summary><p>Choose a new story moment. Plan a storyboard, create and test a Scratch project, share it, then extend one part of the story. This studio does not automatically assess a complete Scratch project.</p><p><a href="https://scratch.mit.edu/projects/editor/" target="_blank" rel="noopener">Open Scratch editor</a> · <a href="'+C.originalProject+'" target="_blank" rel="noopener">Original model project</a> · <a href="https://resources.scratch.mit.edu/www/cards/en/story-cards.pdf" target="_blank" rel="noopener">Scratch story cards</a></p></details><button class="mini" type="button" id="editPlan">Edit plan</button>';
 $("editPlan").onclick=()=>{st.finished=false;delete st.done[7];delete st.completed[taskId()];save();renderPlan()};feedback(true,"Mission complete","You can download your plan or revisit any station.");primary("Download classroom plan",true,download);return}
 $("body").innerHTML='<h1>'+esc(task().q)+'</h1><form id="form"><div class="field"><label for="grade">Grade or audience</label><select id="grade" required><option value="">Choose one</option>'+["K–2","3rd grade","4th grade","5th grade","6–8","9–12","Adult learners"].map(g=>'<option '+(p.grade===g?"selected":"")+'>'+g+'</option>').join("")+'</select></div>'+planFields.map(([k,label,hint])=>'<div class="field"><label for="'+k+'">'+esc(label)+'</label><textarea id="'+k+'" required placeholder="'+esc(hint)+'">'+esc(p[k])+'</textarea></div>').join("")+'</form><details class="reference"><summary>Optional original PD planning resources</summary><p><a href="https://docs.google.com/presentation/d/1DtCyOtGbM0YkLSvrpphjDx4yMjwI2cliAaqi7DaXNN8/copy" target="_blank" rel="noopener">Storyboard planning template</a> · <a href="https://docs.google.com/document/d/1HGMmQ0S7FCSG-XCVfO0Go5pUy6RvQ2_xiYNgQafWJUo/edit?usp=sharing" target="_blank" rel="noopener">Source rubric</a> · <a href="https://docs.google.com/document/d/18sdcGQx5NwiInAy8Lzvs7SCY4GcR_Yh7IpHonz-lBUI/edit?usp=sharing" target="_blank" rel="noopener">Classroom planning guide</a></p></details>';
 for(const k of Object.keys(fresh().plan))$(k).oninput=()=>{p[k]=$(k).value;save();primary("Complete the studio",validPlan(),finishPlan)};
 $("form").onsubmit=e=>{e.preventDefault();finishPlan()};primary("Complete the studio",validPlan(),finishPlan)
}
function finishPlan(){if(!validPlan())return;st.finished=true;st.completed[taskId()]=true;st.done[7]=true;save();header();renderPlan();$("sceneHint").textContent="Mission complete · download your classroom transfer plan"}
$("start").onclick=()=>{if(st.i===0&&!Object.keys(st.completed).length){cancel();setPhase("scene");header();started=true;sound();window.studioWorld?.go(0,false,true);playBeat(0)}else startStation()};
$("returnBriefing").onclick=()=>startStation();
$("hotspot").onclick=()=>{let r=$("run");if(phase==="work"&&r&&!r.disabled)r.click()};
$("reset").onclick=()=>{if(confirm("Restart your mission? This clears progress and the classroom plan saved on this device.")){resumeJournal=false;closeJournal();cancel();st=fresh();save();started=false;roomAudio.pause();setPhase("intro");header();$("start").textContent="Begin your mission";window.studioWorld?.go(0,false,true);if(!reduced)window.studioWorld?.introPose()}};
let worldTimer=setTimeout(()=>{if(!window.studioWorld)$("worldStatus").textContent="3D still loading. Learning can continue in still-view mode."},12000);
window.addEventListener("studio-world-ready",()=>{clearTimeout(worldTimer);$("worldStatus").textContent="";$("experience").dataset.world="3d";window.studioWorld.setReduced(reduced);window.studioWorld.go(st.i,phase==="work",true);if(visualKey)setVisual(visualKey);if(phase==="scene"&&sceneStart)window.studioWorld.playBeat(st.i,beat,sceneDuration,sceneTrack);if(phase==="intro"&&st.i===0&&!reduced)window.studioWorld.introPose()});
window.addEventListener("studio-world-error",()=>{clearTimeout(worldTimer);$("worldStatus").textContent="3D unavailable on this device — still-view mode";$("motion").hidden=true});
if(st.i||Object.keys(st.completed).length)$("start").textContent="Resume your mission";
setPhase("intro");header();
