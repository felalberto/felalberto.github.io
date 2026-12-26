/* Two original, intentionally small proof lessons. Not full units or replacements for IM. */
(function(root){
'use strict';
const node=typeof module!=='undefined'&&module.exports;
const Core=node?require('../engine/core.js'):root.LearningCore,E=node?require('../engine/math-evidence.js'):root.MathEvidence;
const eq=E.eq, num=(label,value,guide='')=>E.numeric(label,value,{whole:true,guide,placeholder:'Enter a whole number'});
const guideEq=(label,a,b)=>({...eq(label,a,b),placeholder:'e.g. 4 × 3 = 12'});
const gardenLesson={id:1,title:'Garden bed planner',model:'array',objective:'Connect the area of a rectangle with multiples of its fixed width.',standard:'NY-4.OA.4 (draft)',source:'https://im.kendallhunt.com/k5/teachers/grade-4/unit-1/lesson-1/preparation.html'};
const artLesson={id:7,title:'Mural re-grid challenge',model:'strip',objective:'Generate and represent equivalent fractions of equal-size wholes.',standard:'NY-4.NF.1 (draft)',source:'https://im.kendallhunt.com/k5/teachers/grade-4/unit-2/lesson-7/preparation.html'};
function gardenScenario(id,tier,seed){
 const r=Core.rand(seed+125123),pick=a=>a[Math.floor(r()*a.length)];
 const width=pick(tier===0?[2,3,4,5]:tier===1?[3,4,5,6,7]:[6,7,8,9,10]);
 const rows=pick(tier===0?[2,3,4,5,6]:tier===1?[3,4,5,6,7,8]:[3,4,5,6,7,8]);
 const area=width*rows, next=width*(rows+1), after=width*(rows+2);
 const prompt=tier===0?'Plant '+rows+' rows with '+width+' plants in every row. Build the bed, then find its area and the next two possible areas.':tier===1?'You have '+area+' seedlings and space for '+width+' plants in each row. Fill a rectangle with all seedlings. What are the next two possible areas?':'At the packing station, '+area+' seed packets fit into equal rows of '+width+'. Make the rectangle. Predict the next two possible packing quantities without changing the width.';
 return {id,tier,transfer:tier===2,model:'array',width,rows,initial:[0],guide:[Math.ceil(rows/2)],answer:[rows],prompt,
 fields:[guideEq('Write rows × items per row = total.',rows+' × '+width,area),num('Next possible area (one more row).',next),num('Area with two more rows.',after)],
 explain:rows+' rows of '+width+' give '+area+'. Each extra row adds '+width+', so the next multiples are '+next+' and '+after+'.',
 signature:[id,tier,width,rows].join('|')};
}
function artScenario(id,tier,seed){
 const r=Core.rand(seed+871299),pick=a=>a[Math.floor(r()*a.length)];
 const [d,e]=pick(tier===0?[[2,4],[2,6],[2,8],[3,6],[3,12],[4,8]]:tier===1?[[3,6],[4,8],[4,12],[5,10],[6,12]]:[[4,2],[6,3],[8,4],[10,5],[12,3],[12,4],[12,6]]);
 const ed=e, small=Math.min(d,ed), n=1+Math.floor(r()*(small-1));
 const a=n*d/small,b=n*ed/small, factor=Math.max(d,ed)/small;
 const display=tier===2?'At the textile table, a fabric strip is colored '+a+'/'+d+'. Re-cut an identical strip into '+ed+' equal parts without changing the colored length. Build both strips.':'Paint '+a+'/'+d+' of the first canvas strip. Make the same colored length on the second strip, divided into '+ed+' equal parts. Build both strips.';
 return {id,tier,transfer:tier===2,model:'strip',denoms:[d,ed],initial:[0,0],guide:[a,0],answer:[a,b],prompt:display,
 fields:[E.conversion('Write both equivalent fractions as an equation.',a,d,b,ed),num(tier===2?'How many old parts combine to make one new part?':'How many new parts fit in one original part?',factor)],
 explain:a+'/'+d+' = '+b+'/'+ed+'. Each '+(tier===2?'new part combines '+factor+' old parts.':'old part splits into '+factor+' new parts.')+' The whole stays the same length.',
 signature:[id,tier,d,ed,a,b].join('|')};
}
const exact=(q,v)=>v.length===q.answer.length&&v.every((x,i)=>Number.isInteger(x)&&x===q.answer[i]);
const base={steps:()=>[-1,1],min:()=>0,aria:(q,i,n)=>(n>0?'Add ':'Remove ')+Math.abs(n)+' '+(q.model==='array'?'row':'colored part')+(q.model==='strip'?' on strip '+(i+1):'')};
const array={...base,max:()=>10,title:q=>q.transfer?'Packing array':'Planting array',label:()=> 'Rows',value:(q,v)=>String(v),total:(q,v)=>v[0]+' rows × '+q.width+' = '+v[0]*q.width+' '+(q.transfer?'packets':'plants'),
 tip:()=> 'Tap a row to set the number of rows, or use − / + below.',
 guide:()=> 'Some rows are filled. Finish the rectangle, then find the next multiples.',demo:(q,v)=>'Add a full row of '+q.width+'. The area is now '+v[0]*q.width+'.',hint:q=>'Every row contains '+q.width+' items. Add one full row to find the next multiple.'};
const strip={...base,max:(q,i)=>q.denoms[i],title:()=> 'Equal-length color strips',label:(q,i)=>'Strip '+(i+1)+' · '+q.denoms[i]+' parts',
 value:(q,v,i)=>v+'/'+q.denoms[i],total:(q,v)=>v.map((x,i)=>x+'/'+q.denoms[i]).join(' and '),
 tip:()=> 'Tap a section to shade through that point, or use − / + below. Both strips have identical lengths.',
 guide:()=> 'The first strip is colored. Match its length on the second strip.',demo:()=> 'Shade the partitions and align the endpoints of the colored lengths.',hint:()=> 'Size of the whole does not change. Look at the endpoint of the first colored strip.'};
function createPack(kind,Workbench){
 const isArt=kind==='studio',lesson=isArt?artLesson:gardenLesson,scenario=isArt?artScenario:gardenScenario;
 const curriculum=Core.createCurriculum({lessons:[lesson],scenario,checkModel:exact,E});
 return Core.validatePack({id:isArt?'g4-u2-preview':'g4-u1-preview',label:isArt?'Engine lab · Unit 2 preview':'Engine lab · Unit 1 preview',title:isArt?'🎨 Art & Maker Studio':'🌱 Community Garden',subtitle:'One experimental lesson to test the shared engine. Not a completed curriculum unit.',source:'Original practice inspired by IM Grade 4, '+(isArt?'Unit 2 Lesson 7':'Unit 1 Lesson 1'),mentor:isArt?'Maker Rosa':'Gardener Luis',avatar:isArt?'🧑🏽‍🎨':'🧑🏽‍🌾',challenge:'Preview checkpoint',curriculum,Workbench,sections:[['▶','Test mission',[lesson.id]]],finalTasks:[{key:'preview-'+lesson.id,id:lesson.id,tier:2}],models:{[lesson.model]:isArt?strip:array},
 copy:{task:'Mission',taskLower:'mission',plural:'Missions',pluralLower:'missions',wallet:'World coins',submit:'Check mission',accepted:'Mission accepted!'},
 activity:(q,phase)=>q.transfer?(isArt?'Textile table':'Packing station'):(isArt?'Mural workshop':'Growing beds'),
 backHref:'index.html',backLabel:'← Engine lab',mathHelp:isArt?'Write fractions with / and use = to show equivalent fractions.':'Use whole numbers and × or x for multiplication.'});
}
if(node)module.exports={createPack,gardenScenario,artScenario};else root.LessonPack=createPack(document.documentElement.dataset.demo,PreviewWorkbench);
})(typeof globalThis!=='undefined'?globalThis:this);
