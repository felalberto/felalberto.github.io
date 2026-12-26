/* Unit 3 content/theme adapter for shared lesson player. */
(function(root){
'use strict';
const node=typeof module!=='undefined'&&module.exports;
const C=node?require('./curriculum.js'):root.Curriculum,Core=node?require('../engine/core.js'):root.LearningCore;
const fractional={
 steps:q=>q.model==='grid'?[-10,-1,1,10]:[-1,1],
 min:()=>0,max:q=>q.model==='line'?q.max:q.model==='plot'?10:q.denom,
 value:(q,v)=>q.model==='plot'?v+' marks':v+'/'+q.denom,
 total:(q,v)=>q.model==='plot'?C.sum(v)+' markers':q.model==='line'?C.mixed(v[0],q.denom)+(q.unit==='in'?' in':''):'Total '+C.sum(v)+'/'+q.denom+' '+q.unit,
 title:q=>q.model==='groups'?(q.id===20?'Sign panel lengths':'Group plates'):q.model==='slices'?'Pizza fraction trays':q.model==='line'?(q.inputPlot?'Measurement plot + number line':'Fraction number line'):q.model==='plot'?'Measurement line plot':'Sauce containers & hundredths grids',
 tip:q=>q.model==='line'?'Tap a tick in the 3D scene or move the marker with − / +.':q.model==='plot'?'Tap a tick to add one measurement marker. Shift-click or use − to remove.':q.model==='grid'?'Tap a square to fill through it, or use ±10 and ±1. Each board and matching container holds one cup.':q.id===20?'Tap a panel or use − / + to adjust its fractional trim.':'Tap a plate or tray to add a piece; Shift-click or use − to remove.',
 guide:q=>q.model==='plot'?'Some measurements are already plotted. Add the missing markers.':q.model==='line'?'The first part of the jump is modeled. Finish the jump.':q.model==='grid'?'The first fraction has been converted to hundredths. Add the remaining amount.':q.model==='groups'?(q.id===20?'Some sign panels have trim. Complete the remaining panels.':'Some plates are prepared. Complete the unfinished groups or portions.'):'The starting amount or a worked portion is already in place. Finish the model.',
 demo:q=>q.model==='line'?'Move the marker to represent the calculation.':q.model==='plot'?'Place each measurement at its matching tick.':q.model==='grid'?'Ten hundredth-squares are one tenth. Shade the equivalent amount.':q.model==='groups'?'Build the fractional amount on each plate.':'Add or remove equal-size pieces to model the calculation.',
 demoStride:q=>q.model==='grid'?10:1,
 label:(q,i)=>q.model==='groups'?(q.id===20?'Panel ':'Plate ')+(i+1):q.model==='slices'?'Pizza '+(i+1):q.model==='grid'?'Board '+(i+1):q.model==='line'?'Marker':C.mixed(i+(q.plotOffset||0),8)+' in',
 aria:(q,i,n)=>(n>0?'Add ':'Remove ')+Math.abs(n)+(q.model==='plot'?' marker(s) at ':' fractional pieces from ')+fractional.label(q,i),
 summary:q=>q.inputPlot?'Plot counts: '+q.inputPlot.map((n,i)=>n?C.mixed(i+(q.plotOffset||0),8)+' in: '+n:'').filter(Boolean).join(' · '):'',
 hint:q=>q.model==='grid'?'10 hundredths equal 1 tenth.':q.model==='plot'?'Each mark stands for one measurement.':'Use equal-sized pieces or evenly spaced ticks.',
 evidenceTitle:q=>q.measurements?'Record your measurements, then plot them.':'Show your mathematical thinking',
 guideAnswer:(q,f,i)=>f.measure&&i<Math.floor(q.measurements.length/2)?f.sample:f.guide||'',
 decorateEvidence:({q,field,i,cell,input,make,refresh})=>{if(field.measure){const index=i,measure=q.measurements[index],ruler=make('div','measuring-ruler');ruler.setAttribute('role','img');ruler.setAttribute('aria-label','Object starts at zero and ends at the fourth inch plus '+(measure-32)+' eighth-inch tick marks.');const strip=make('div','measured-strip');strip.style.width=(measure/40*100)+'%';ruler.append(strip);for(let tick=0;tick<=40;tick++){const mark=make('span','ruler-tick'+(tick%8===0?' major':tick%4===0?' half':tick%2===0?' quarter':''));mark.style.left=100*tick/40+'%';if(tick%8===0){const num=make('span','ruler-number',String(tick/8));mark.append(num)}ruler.append(mark)}cell.append(ruler);input.addEventListener('focus',()=>{q.measureIndex=index;refresh()})}}
};
const range=(a,b)=>Array.from({length:b-a+1},(_,i)=>a+i);
function createPack(Workbench){
 return Core.validatePack({id:'g4-u3',label:'Learning City · Unit 3',title:'🍕 Pizza & Catering',subtitle:'Extending Operations to Fractions · Complete the core lessons in order. Every lesson has instruction, guided practice and adaptive challenges.',source:'IM Grade 4 Unit 3 (2021)',mentor:'Chef Maya',avatar:'👩🏽‍🍳',challenge:'Catering Challenge',curriculum:C,Workbench,
  sections:[['A','Equal groups of fractions',range(1,6)],['B','Addition and subtraction of fractions',range(7,14)],['C','Tenths and hundredths',range(15,18)],['+','Optional extension lessons',range(19,20)]],
  finalTasks:[...range(1,18).map(id=>({key:'L'+id,id,tier:id===14?0:2,operation:id===12?'+':undefined})),{key:'L14-add',id:14,tier:1},{key:'L12-subtract',id:12,tier:2,operation:'−'}],
  models:Object.fromEntries(['groups','slices','line','plot','grid'].map(m=>[m,fractional])),
  copy:{task:'Order',taskLower:'order',plural:'Orders',pluralLower:'orders',wallet:'Shop coins',submit:'Serve order',accepted:'Order accepted!'},
  activity:(q,phase)=>q.id>=13&&q.id<=14?'Quality control · Measurement station':q.model==='grid'?'Recipe & sauce station':q.transfer?'Training counter':phase==='you'?'Customer counter':'Chef Maya’s workbench'
 });
}
if(typeof module!=='undefined'&&module.exports)module.exports=createPack;else root.LessonPack=createPack(PizzaWorkbench);
})(typeof globalThis!=='undefined'?globalThis:this);
