/* Grade 4 Unit 3 original CodeBronx practice missions, based on IM 2021 Unit 3.
   All arithmetic uses integer fractional units. No remote services or learner data. */
(function(root){
'use strict';
const E=typeof module!=='undefined'&&module.exports?require('./math-evidence.js'):root.MathEvidence;
const specificStandards=['4a','4a, NF.4c','4a','4b','4a, NF.4b','4c','3b','3a, NF.3b, NF.3c','3a, NF.3c','3c, NF.3d','3c, NF.3d','3c, NF.3d','MD.4','MD.4, NF.3c, NF.3d','1, NF.2, NF.3d','5','5','5, NF.4c','3c, NF.3d, NF.4','3d, NF.4c'];
const lessons=[
 [1,'Equal groups of unit fractions','Build equal groups made from one unit fraction.','NY-4.NF.4','groups'],
 [2,'Represent equal groups','Connect a drawing of repeated unit fractions to a multiplication expression.','NY-4.NF.4','groups'],
 [3,'Multiplication patterns','Predict how the product changes when more equal groups are added.','NY-4.NF.4','slices'],
 [4,'Equal groups of non-unit fractions','Make equal groups containing more than one fractional piece.','NY-4.NF.4','groups'],
 [5,'Equivalent multiplication expressions','Link equal-group models to equivalent products.','NY-4.NF.4','groups'],
 [6,'Equal-group word problems','Represent and solve a food-order problem involving fractional groups.','NY-4.NF.4','slices'],
 [7,'Fractions as sums','Build two different decompositions and write both equations.','NY-4.NF.3','groups'],
 [8,'Add fractions on a number line','Move to the right to find sums with like denominators.','NY-4.NF.3','line'],
 [9,'Subtract fractions on a number line','Move left to find differences with like denominators.','NY-4.NF.3','line'],
 [10,'Subtract from a whole','Rename a whole as equivalent fractional pieces, then subtract.','NY-4.NF.3','slices'],
 [11,'Subtract mixed numbers flexibly','Regroup whole pizzas to subtract mixed numbers.','NY-4.NF.3','slices'],
 [12,'Sums and differences of mixed numbers','Choose a strategy to add or subtract fractional quantities.','NY-4.NF.3','slices'],
 [13,'Build fractional line plots','Measure objects to eighths of an inch, create a line plot and interpret it.','NY-4.MD.4','plot'],
 [14,'Solve line-plot problems','Use fractional measurement data to solve addition and subtraction problems.','NY-4.MD.4, NY-4.NF.3','line'],
 [15,'Reason with equivalent fractions','Rename fractions with a common denominator before combining or removing portions.','NY-4.NF.1, NY-4.NF.3','slices'],
 [16,'Tenths and hundredths to one','Use equivalent fractions to add tenths and hundredths up to one.','NY-4.NF.5','grid'],
 [17,'Tenths and hundredths beyond one','Combine tenths and hundredths when the total is more than one.','NY-4.NF.5','grid'],
 [18,'Add several fractions','Group three or more tenths and hundredths strategically.','NY-4.NF.5','grid'],
 [19,'Flexible with fractions','Apply multiplication, addition and subtraction in a new shop situation.','NY-4.NF.3, NY-4.NF.4','slices',true],
 [20,'Design a shop sign','Use fractional-length sign tiles and calculations to satisfy a design constraint.','NY-4.NF.3, NY-4.NF.4','groups',true]
].map(([id,title,objective,standard,model,optional=false])=>({id,title,objective,standard:(specificStandards[id-1].startsWith('MD.')?specificStandards[id-1]:'NF.'+specificStandards[id-1]).split(', ').map(x=>'NY-4.'+x).join(', '),model,optional,section:id<=6?'A':id<=14?'B':'C',source:'https://im.kendallhunt.com/k5/teachers/grade-4/unit-3/lesson-'+id+'/preparation.html'}));
const LEVELS=['Mild','Medium','Spicy'], RULES={start:6,reward:4,penalty:3,minimum:8,streak:2,rewardCap:2,missLimit:2,maxOrders:5,minLessonItems:5};
const f=(n,d)=>n+'/'+d, mixed=(n,d)=>n>=d?(n%d?Math.floor(n/d)+' '+f(n%d,d):String(n/d)):f(n,d);
const canonical=(n,d,slots)=>Array.from({length:slots},(_,i)=>Math.max(0,Math.min(d,n-i*d)));
const rand=seed=>{let v=seed>>>0;return ()=>{v=(Math.imul(v,1664525)+1013904223)>>>0;return v/4294967296}};
const sum=a=>a.reduce((n,v)=>n+v,0);
function scenario(id,tier,seed){
 const L=lessons[id-1],r=rand(seed+id*17491+tier*17903),int=(a,b)=>a+Math.floor(r()*(b-a+1)),pick=a=>a[int(0,a.length-1)];
 let d=pick([3,4,6,8]),q={id,tier,transfer:tier===2,fields:[],model:L.model,denom:d,initial:[],guide:[],answer:[],exact:false,choiceQuestion:'Choose the equation or strategy that matches your model.'},correct,wrong=[],n,a,b,c,target,slots;
 const choose=(good,bad)=>{correct=good;wrong=bad};
 const eq=(lhs,rhs,label='Write an equation for your model.')=>q.fields.push(E.eq(label,lhs,rhs));
 const number=(label,value,rule={})=>q.fields.push(E.numeric(label,value,rule));
 const conv=(label,n,d,m,e)=>q.fields.push(E.conversion(label,n,d,m,e));
 const scalar=(den,total,base,guide,limit)=>{q.denom=den;q.model=q.model==='grid'?'grid':'slices';const m=limit??Math.max(total,base,guide);slots=Math.max(1,Math.ceil(m/den));q.answer=canonical(total,den,slots);q.initial=canonical(base,den,slots);q.guide=canonical(guide,den,slots);q.exact=false;};
 const exact=(values,base,guide)=>{q.exact=true;q.answer=values;q.initial=base;q.guide=guide;};
 const line=(den,total,base,guide,max)=>{q.model='line';q.denom=den;q.answer=[total];q.initial=[base];q.guide=[guide];q.max=Math.max(max,total,base,guide);q.exact=true;};
 const formula=(op,a,b,d)=>f(a,d)+' '+op+' '+f(b,d);
 const different=(good,op,a,b,d)=>choose(good,[formula(op==='+'?'−':'+',a,b,d),f(a,d)+' '+op+' '+f(b,d+1),formula(op,a+1,b,d)]);
 if(id<=6){
  d=tier===0?pick([3,4,5,6,8]):tier===1?pick([3,4,5,6,8,10,12]):pick([3,4,5,6,8,10,12]);q.denom=d;
  n=tier===0?int(2,3):tier===1?int(3,5):int(5,6);
  b=id<=3?1:int(2,Math.min(d-1,tier===0?2:4));
  if(id<=3&&tier===1){d=pick([2,3,4]);q.denom=d;n=int(d+1,Math.min(6,d+2))}
  if(id===3){let prior=n- (tier===2?2:1);target=n; q.prompt='The prep counter has '+prior+' groups of '+f(1,d)+'. '+(n-prior)+' more group'+(n-prior>1?'s arrive':' arrives')+'. Show the new total.';scalar(d,target,0,prior,target);choose(n+' × '+f(1,d),[prior+' × '+f(1,d),n+' × '+f(1,d+1),(n+1)+' × '+f(1,d)]);q.explain='Each group adds one '+f(1,d)+'. '+n+' × '+f(1,d)+' = '+f(n,d)+'.';}
  else{
   target=n*b;
   q.prompt=id===2?'A ticket shows '+n+' × '+f(1,d)+'. Build a matching equal-group model.':id===5?'The chef needs '+n+' trays with '+f(b,d)+' on each. Model the groups, then choose an equivalent multiplication expression.':id===6?'A catering customer orders '+n+' lunch boxes. Each needs '+f(b,d)+' of a pizza. How much pizza is needed in all?': 'Prepare '+n+' equal groups of '+f(b,d)+' pizza. '+(id===1?'Put one unit fraction on each plate.':'Put the same amount on every plate.');
   if(id===6)scalar(d,target,0,Math.floor(n/2)*b,target);else exact(Array(n).fill(b),Array(n).fill(0),Array.from({length:n},(_,i)=>i<Math.floor(n/2)?b:0));
   if(id===5)choose(n+' × '+b+' × '+f(1,d),[(n+b)+' × '+f(1,d),n+' × '+b+' × '+f(1,d+1),n+' × '+f(1,d)]);
   else choose(n+' × '+f(b,d),[n+' + '+f(b,d),(n+1)+' × '+f(b,d),n+' × '+f(b,d+1)]);
   q.explain=n+' equal groups of '+f(b,d)+' make '+f(target,d)+' ('+mixed(target,d)+').';
  }
  eq(n+' × '+f(b,d),f(target,d),'Write the groups × fraction = total equation.');
  if(id===5)eq(target+' × '+f(1,d),f(target,d),'Write the same total as groups of the unit fraction.');
  if(id===6){number('Whole-number lower bound (equal if exact)',Math.floor(target/d),{whole:true});number('Whole-number upper bound (equal if exact)',Math.ceil(target/d),{whole:true})}
  if(tier===2)q.prompt='Training challenge: Represent '+n+' groups of '+f(b,d)+' of an identical whole. Find the total'+(id===5?' in two equivalent ways.':'.');
 }else if(id===7){
  d=pick([4,5,6,8,10,12]);q.denom=d;target=tier===0?int(3,d):tier===1?int(4,d+2):int(d+1,2*d);a=Math.max(1,Math.min(d,Math.floor(target/2)));b=target-a;let vals=[a,b,0];let possibilities=[];for(let x=1;x<=d;x++)for(let y=1;y<=d;y++){let z=target-x-y;if(z>=1&&z<=d)possibilities.push([x,y,z])}let second=pick(possibilities);
  q.prompt=(tier===2?'Training challenge: Decompose ':'Share ')+f(target,d)+' of the same-size whole in at least two nonempty portions. Build any valid split, then write two different sum equations.';
  exact(vals,[0,0,0],[a,0,0]);q.splitTarget=target;
  const expression=vals.filter(Boolean).map(v=>f(v,d)).join(' + '),alt=second.map(v=>f(v,d)).join(' + ');
  choose(expression,[f(target+1,d),f(target,d+1),f(target+2,d)]);q.explain=expression+' = '+f(target,d)+'; also '+alt+' = '+f(target,d)+'. Same whole, same denominator; different groups.';
  q.fields.push({type:'modelDecomp',target,d,label:'First decomposition: match the portions you built.',sample:expression+' = '+f(target,d),guide:f(a,d)+' + ',placeholder:'e.g. 1/6 + 3/6 = 4/6'},{type:'otherDecomp',target,d,first:0,label:'Second decomposition: use different-sized groups, not just a new order.',sample:alt+' = '+f(target,d),guide:'',placeholder:'e.g. 1/6 + 1/6 + 2/6 = 4/6'});
 }else if(id===8||id===9){
  d=pick([4,6,8]);let subtract=id===9;
  if(subtract){a=tier===0?int(3,d):tier===1?int(d+1,2*d):int(2*d+1,3*d);b=tier===0?int(1,a-1):tier===1?int(a-d+1,Math.min(a-1,d)):int(d+1,a-1)}
  else{a=tier===0?int(1,d-1):tier===1?int(1,d):int(d+1,2*d-1);b=tier===0?int(1,d-a):tier===1?int(d-a+1,d):int(d+1,Math.min(2*d,3*d-a))}
  const op=subtract?'−':'+';target=subtract?a-b:a+b;
  q.prompt='The measuring rail starts at '+mixed(a,d)+'. '+(subtract?'Move left':'Move right')+' by '+mixed(b,d)+'. Where does the marker land?';
  line(d,target,a,subtract?a-Math.floor(b/2):a+Math.floor(b/2),Math.ceil(Math.max(a,target)/d)*d);
  different(formula(op,a,b,d),op,a,b,d);q.explain=formula(op,a,b,d)+' = '+f(target,d)+' = '+mixed(target,d)+'.';eq(formula(op,a,b,d),f(target,d));if(id===8&&target>d&&target%d)number('Rename the result as a mixed number',mixed(target,d),{mixed:true});
 }else if(id>=10&&id<=12){
  d=pick([4,6,8]);let sub=id!==12||r()<.5;
  if(id===10){a=(tier+1)*d;b=tier===0?int(1,d-1):tier===1?int(2,d-1):int(d+1,2*d-1)}
  else if(id===11){a=(tier===0?1:tier===1?2:3)*d+int(1,d-2);b=(tier===2?d:0)+int(a%d+1,d-1)}
  else{a=tier===0?int(1,d-1):tier===1?d+int(1,d-1):2*d+int(1,d-1);b=sub?int(1,a-1):tier===0?int(1,d-1):int(d+1,Math.min(2*d,4*d-a))}
  const op=sub?'−':'+';target=sub?a-b:a+b;q.prompt=sub?'A customer reserved '+mixed(a,d)+' pizzas but cancels '+mixed(b,d)+'. Model the remaining amount.':'Combine '+mixed(a,d)+' pizzas with another '+mixed(b,d)+'. Model the total.';
  scalar(d,target,sub?a:0,sub?a-Math.floor(b/2):a,Math.max(a,target));
  if(id===10||id===11){let whole=Math.floor(a/d),rem=a%d;const renamed=(whole-1?whole-1+' + ':'')+f(d+rem,d);choose('Rename '+mixed(a,d)+' as '+renamed,['Rename '+mixed(a,d)+' as '+f(a,d+1),'Subtract the denominators','Keep only '+f(rem,d)]);q.explain=mixed(a,d)+' = '+renamed+'. Then subtract '+mixed(b,d)+' to get '+mixed(target,d)+'.'}
  else{different(formula(op,a,b,d),op,a,b,d);q.explain=mixed(a,d)+' '+op+' '+mixed(b,d)+' = '+mixed(target,d)+'.'}
  q.operation=op;eq(mixed(a,d)+' '+op+' '+mixed(b,d),mixed(target,d));if(id===10||id===11){let whole=Math.floor(a/d)-1,part=a-whole*d;q.fields.push({type:'regroup',target:a,d,whole,label:'Rename the starting amount by trading one whole for fractional pieces.',sample:whole+' + '+f(part,d)+' = '+mixed(a,d),guide:whole+' + ',placeholder:'e.g. 1 + 7/6 = 2 1/6'})}if(target>d&&target%d)number('Express the answer as a mixed number',mixed(target,d),{mixed:true});if(tier===2)q.prompt='Training challenge: Use identical unit pieces to solve '+mixed(a,d)+' '+op+' '+mixed(b,d)+'. Show your strategy.';
 }else if(id===13||id===14){
  d=8;q.denom=d;q.plotOffset=32;q.unit='in';const size=tier===0?4:tier===1?6:8,mode=int(2,7),data=Array.from({length:size},(_,i)=>i<Math.floor(size/2)+1?mode:pick([1,2,3,4,5,6,7,8].filter(v=>v!==mode)));for(let i=data.length-1;i>0;i--){const j=int(0,i);[data[i],data[j]]=[data[j],data[i]]}
  const fmt=v=>mixed(32+v,8),freq=Array.from({length:9},(_,i)=>data.filter(v=>v===i).length),object=tier===2?'craft sticks':'breadsticks';
  if(id===13){q.measurements=data.map(v=>32+v);q.prompt='Measure '+size+' '+object+' to the nearest eighth of an inch. Record each length and place one marker at its length on the line plot.';q.model='plot';q.max=8;exact(freq,Array(9).fill(0),Array.from({length:9},(_,i)=>data.slice(0,Math.floor(size/2)).filter(v=>v===i).length));q.choiceQuestion='Which length appears most often?';choose(fmt(mode)+' in',[fmt(mode===1?2:1)+' in',fmt(mode===4?5:4)+' in',fmt(mode===8?7:8)+' in']);q.explain='Each mark represents one object. '+fmt(mode)+' in appears '+freq[mode]+' times.';for(let [i,v] of q.measurements.entries())number('Object '+(i+1)+' length (inches)',mixed(v,8),{measure:true});number('Most frequent length (inches)',fmt(mode));}
  else{q.inputPlot=freq;let min=Math.min(...data),max=Math.max(...data);let total=tier===0?max-min:tier===1?64+max+min:32+2*max-min;let lhs=tier===0?fmt(max)+' − '+fmt(min):tier===1?fmt(max)+' + '+fmt(min):'2 × '+fmt(max)+' − '+fmt(min);q.prompt=tier===0?'Use the line plot of '+object+' (inches). How much longer is the longest than the shortest?':tier===1?'Use the plot. Find the combined length of one shortest and one longest '+object.slice(0,-1)+'.':'Use the plot. Two pieces have the longest length. Subtract one shortest length from their combined length.';line(8,total,0,Math.floor(total/2),Math.max(8,Math.ceil(total/8)*8));choose(lhs,[fmt(max)+' + '+fmt(min+1),fmt(max)+' × '+fmt(min),fmt(max)+' − '+fmt(min+1)]);q.explain='Read the marks at the shortest and longest occupied ticks. '+lhs+' = '+mixed(total,8)+' inches.';eq(lhs,mixed(total,8),'Write the calculation from the plotted lengths.');}
 }else if(id===15){
  d=8;let t=pick([2,4]);let frac=int(1,t-1),equiv=frac*d/t;let sub=tier===2; b=sub?int(1,equiv-1):tier===0?int(1,d-equiv):int(d-equiv+1,d);target=sub?equiv-b:equiv+b;
  q.prompt='A tray has '+f(frac,t)+' pizza. '+(sub?'Remove ':'Add ')+f(b,d)+'. Rename the first fraction in eighths and model the '+(sub?'difference':'sum')+'.';scalar(d,target,0,equiv,Math.max(equiv,target));choose(f(frac,t)+' = '+f(equiv,d),[f(frac,t)+' = '+f(frac,d),f(frac,t)+' = '+f(equiv+1,d),f(frac,t)+' = '+f(equiv,d+1)]);q.explain=f(frac,t)+' = '+f(equiv,d)+'. '+formula(sub?'−':'+',equiv,b,d)+' = '+f(target,d)+'.';conv('Rename the first fraction in eighths.',frac,t,equiv,d);eq(formula(sub?'−':'+',equiv,b,d),f(target,d));if(tier===2)q.prompt='Training challenge: Rename '+f(frac,t)+' in eighths, then subtract '+f(b,d)+'. Build the difference.';
 }else if(id<=18){
  d=100;q.denom=100;q.model='grid';let tenths,hs,extra=[],parts;
  if(id===16){tenths=int(1,8);hs=tier===0?int(1,Math.min(9,100-10*tenths)):tier===1?int(11,Math.min(35,100-10*tenths)):int(10,100-10*tenths);if(tier===1&&tenths>6)hs=int(10,100-10*tenths)}
  else if(id===17){tenths=tier===0?int(6,9):tier===1?int(5,9):int(11,15);hs=tier===2?int(201-10*tenths,99):int(101-10*tenths,99);}
  else{tenths=int(2,9);hs=int(11,35);extra=[int(1,6)*10];if(tier===2)extra.push(int(10,50));if(tier===0){tenths=int(1,4);hs=int(1,9);extra=[int(1,4)*10]}}
  parts=[tenths*10,hs,...extra];target=sum(parts);let strings=[f(tenths,10),f(hs,100),...extra.map(v=>v%10===0?f(v/10,10):f(v,100))];
  q.prompt='Mix '+strings.join(' + ')+' cups of sauce. Use the hundredths boards to build the total.';scalar(100,target,0,parts[0]+(id===18&&tier===2?parts[2]:0),target);
  if(id===18){q.choiceQuestion='Which regrouping preserves the sum?';const rest=parts.slice(2);choose(f(parts[0]+sum(rest),100)+' + '+f(hs,100),[f(parts[0],100)+' + '+f(hs,100),f(tenths,100)+' + '+f(hs+sum(rest),100),f(parts[0]+sum(rest)+1,100)+' + '+f(hs,100)])}
  else choose(f(tenths,10)+' = '+f(tenths*10,100),[f(tenths,10)+' = '+f(tenths,100),f(tenths,10)+' = '+f(tenths*10+1,100),f(tenths,10)+' = '+f(tenths*10,10)]);
  q.unit='cups';q.explain=strings.join(' + ')+' = '+parts.map(v=>f(v,100)).join(' + ')+' = '+f(target,100)+' cups ('+mixed(target,100)+').';conv('Convert the first amount from tenths to hundredths.',tenths,10,tenths*10,100);let eqParts=id===18?[parts[0]+sum(parts.slice(2)),hs]:parts;q.fields.push({type:'hundredSum',parts:eqParts,target,label:id===18?'Regroup the tenths/other amounts together, then add the remaining hundredths. Write the sum in hundredths.':'Write the sum using hundredths for both parts.',sample:eqParts.map(v=>f(v,100)).join(' + ')+' = '+f(target,100),guide:f(eqParts[0],100)+' + ',placeholder:'e.g. 20/100 + 7/100 = 27/100'});if(tier===2)q.prompt='Training challenge: Combine equal-size one-unit containers holding '+strings.join(' + ')+'. Build the total and show your conversion.';
 }else if(id===19){
  d=pick([4,6,8]);n=tier+2;b=int(1,d-1);a=n*b;c=int(1,Math.min(a-1,d-1));target=a-c;
  q.prompt='Prepare '+n+' boxes of '+f(b,d)+' pizza. A customer cancels '+f(c,d)+' pizza from the combined order. How much remains?';scalar(d,target,0,a,Math.max(a,target));let good=n+' × '+f(b,d)+' − '+f(c,d);choose(good,[n+' × '+f(b,d)+' + '+f(c,d),f(b,d)+' − '+f(c,d),n+' × '+f(c,d)+' − '+f(b,d)]);q.explain=good+' = '+f(target,d)+'.';eq(good,f(target,d));
 }else{
  d=pick([6,8,10,12]);q.denom=d;b=int(1,Math.floor(d/2));c=pick(Array.from({length:d},(_,i)=>i+1).filter(x=>x!==b));target=2*b+c;let budget=target+int(1,d),vals=[b,b,c];q.unit='ft';q.splitTarget=target;q.signDesign=true;q.prompt='Design a three-panel catering sign. Use exactly '+f(target,d)+' foot of trim from a budget of '+f(budget,d)+'. Make the first two panels matching and the third different. Every panel needs some trim. Choose your lengths.';exact(vals,[0,0,0],[b,b,0]);choose(f(target,d),[f(target+1,d),f(target,d+1),f(budget,d)]);q.explain='One possible design: '+vals.map(v=>f(v,d)).join(' + ')+' = '+f(target,d)+'. The first two equal panels total '+f(2*b,d)+'. Leftover: '+f(budget-target,d)+' ft.';q.fields.push({type:'modelDecomp',target,d,label:'Write the three panel lengths as a sum matching your design.',sample:vals.map(v=>f(v,d)).join(' + ')+' = '+f(target,d),guide:'',placeholder:'e.g. 1/6 + 1/6 + 2/6 = 4/6'},{type:'modelProduct',d,label:'Write multiplication for the first two matching panels.',sample:'2 × '+f(b,d)+' = '+f(2*b,d),guide:'2 × ',placeholder:'e.g. 2 × 1/6 = 2/6'});eq(f(budget,d)+' − '+f(target,d),f(budget-target,d),'Write a subtraction equation for the trim left over.');
 }
 q.unit=q.unit??'pizzas';q.correctChoice=correct;q.options=[...new Set([correct,...wrong])];if(q.options.length<3)throw Error('Too few unique options for '+id);for(let i=q.options.length-1;i>0;i--){let j=int(0,i);[q.options[i],q.options[j]]=[q.options[j],q.options[i]]}
 q.signature=[id,q.prompt,q.answer.join(','),correct,(q.measurements||[]).join(',')].join('|');return q;
}
function checkModel(q,values){if(values.length!==q.answer.length||values.some(v=>!Number.isInteger(v)||v<0||v>(q.model==='line'?q.max:q.model==='plot'?10:q.denom)))return false;if(q.splitTarget!==undefined)return sum(values)===q.splitTarget&&(q.signDesign?values.length===3&&values.every(v=>v>0)&&values[0]===values[1]&&values[2]!==values[0]:values.filter(v=>v>0).length>=2);return q.exact?values.length===q.answer.length&&values.every((v,i)=>v===q.answer[i]):sum(values)===sum(q.answer)}
function bank(id,tier){const out=new Map();for(let i=0;i<400;i++){let q=scenario(id,tier,i*7919+83);out.set(q.signature,q)}return [...out.values()]}
function freshQuestion(id,tier,bags,rng=Math.random,exclude=new Set(),predicate=()=>true){const key=id+':'+tier;if(!bags[key])bags[key]={bank:bank(id,tier),used:new Set(),recent:[]};const b=bags[key],eligible=b.bank.filter(predicate);if(!eligible.length)throw Error('No suitable task');let fresh=eligible.filter(q=>!b.used.has(q.signature)&&!b.recent.includes(q.signature)&&!exclude.has(q.signature));if(!fresh.length)fresh=eligible.filter(q=>!b.recent.includes(q.signature)&&!exclude.has(q.signature));if(!fresh.length){b.used.clear();fresh=eligible.filter(q=>!b.recent.includes(q.signature))}if(!fresh.length)fresh=eligible.filter(q=>q.signature!==b.recent.at(-1));if(!fresh.length)fresh=eligible;let q=fresh[Math.floor(rng()*fresh.length)];b.used.add(q.signature);b.recent.push(q.signature);if(b.recent.length>4)b.recent.shift();return structuredClone(q)}
function newCheckpoint(){return {coins:RULES.start,streak:0,misses:0,rewarded:0,status:'active',reason:''}}
function score(checkpoint,correct,attempt){
 let c={...checkpoint};if(c.status!=='active')return c;
 if(!correct){c.coins=Math.max(0,c.coins-RULES.penalty);c.streak=0;if(attempt===1)c.misses++;if(c.coins===0||c.misses>=RULES.missLimit){c.status='review';c.reason=c.coins===0?'No challenge coins remaining.':'Two consecutive missed first attempts.'}}
 else if(attempt===1){c.streak++;c.misses=0;if(c.rewarded<RULES.rewardCap){c.coins+=RULES.reward;c.rewarded++}if(c.streak>=RULES.streak){c.status=c.coins>=RULES.minimum?'pass':'review';c.reason=c.status==='pass'?'Two first-try successes in a row and enough coins.':'Correct streak, but below the coin minimum.'}}
 return c;
}
function unlocked(id,cleared){return id===1||id<=18&&cleared.has(id-1)||id>18&&cleared.has(18)}
const api={E,lessons,LEVELS,RULES,f,mixed,sum,canonical,scenario,bank,freshQuestion,checkModel,newCheckpoint,score,unlocked};
if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.Curriculum=api;
})(typeof globalThis!=='undefined'?globalThis:this);
