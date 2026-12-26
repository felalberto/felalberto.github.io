/* Grade 4 Unit 3 original CodeBronx practice missions, based on IM 2021 Unit 3.
   All arithmetic uses integer fractional units. No remote services or learner data. */
(function(root){
'use strict';
const lessons=[
 [1,'Equal groups of unit fractions','Build equal groups made from one unit fraction.','NY-4.NF.4','groups'],
 [2,'Represent equal groups','Connect a drawing of repeated unit fractions to a multiplication expression.','NY-4.NF.4','groups'],
 [3,'Multiplication patterns','Predict how the product changes when more equal groups are added.','NY-4.NF.4','slices'],
 [4,'Equal groups of non-unit fractions','Make equal groups containing more than one fractional piece.','NY-4.NF.4','groups'],
 [5,'Equivalent multiplication expressions','Link equal-group models to equivalent products.','NY-4.NF.4','groups'],
 [6,'Equal-group word problems','Represent and solve a food-order problem involving fractional groups.','NY-4.NF.4','slices'],
 [7,'Fractions as sums','Separate a fraction into parts with the same denominator.','NY-4.NF.3','groups'],
 [8,'Add fractions on a number line','Move to the right to find sums with like denominators.','NY-4.NF.3','line'],
 [9,'Subtract fractions on a number line','Move left to find differences with like denominators.','NY-4.NF.3','line'],
 [10,'Subtract from a whole','Rename a whole as equivalent fractional pieces, then subtract.','NY-4.NF.3','slices'],
 [11,'Subtract mixed numbers flexibly','Regroup whole pizzas to subtract mixed numbers.','NY-4.NF.3','slices'],
 [12,'Sums and differences of mixed numbers','Choose a strategy to add or subtract fractional quantities.','NY-4.NF.3','slices'],
 [13,'Build fractional line plots','Record measurements in eighths, fourths and halves on a line plot.','NY-4.MD.4','plot'],
 [14,'Solve line-plot problems','Use fractional measurement data to solve addition and subtraction problems.','NY-4.MD.4, NY-4.NF.3','line'],
 [15,'Reason with equivalent fractions','Rename fractions with a common denominator before combining or removing portions.','NY-4.NF.1, NY-4.NF.3','slices'],
 [16,'Tenths and hundredths to one','Use equivalent fractions to add tenths and hundredths up to one.','NY-4.NF.5','grid'],
 [17,'Tenths and hundredths beyond one','Combine tenths and hundredths when the total is more than one.','NY-4.NF.5','grid'],
 [18,'Add several fractions','Group three or more tenths and hundredths strategically.','NY-4.NF.5','grid'],
 [19,'Flexible with fractions','Apply multiplication, addition and subtraction in a new shop situation.','NY-4.NF.3, NY-4.NF.4','slices',true],
 [20,'Design a shop sign','Use fractional-length sign tiles and calculations to satisfy a design constraint.','NY-4.NF.3, NY-4.NF.4','groups',true]
].map(([id,title,objective,standard,model,optional=false])=>({id,title,objective,standard,model,optional,section:id<=6?'A':id<=14?'B':'C',source:'https://im.kendallhunt.com/k5/teachers/grade-4/unit-3/lesson-'+id+'/preparation.html'}));
const LEVELS=['Mild','Medium','Spicy'], RULES={start:6,reward:4,penalty:3,minimum:8,streak:2,rewardCap:2,missLimit:2};
const f=(n,d)=>n+'/'+d, mixed=(n,d)=>n>=d?(n%d?Math.floor(n/d)+' '+f(n%d,d):String(n/d)):f(n,d);
const canonical=(n,d,slots)=>Array.from({length:slots},(_,i)=>Math.max(0,Math.min(d,n-i*d)));
const rand=seed=>{let v=seed>>>0;return ()=>{v=(Math.imul(v,1664525)+1013904223)>>>0;return v/4294967296}};
const sum=a=>a.reduce((n,v)=>n+v,0);
function scenario(id,tier,seed){
 const L=lessons[id-1],r=rand(seed+id*17491+tier*17903),int=(a,b)=>a+Math.floor(r()*(b-a+1)),pick=a=>a[int(0,a.length-1)];
 let d=pick([3,4,6,8]),q={id,tier,model:L.model,denom:d,initial:[],guide:[],answer:[],exact:false,choiceQuestion:'Choose the equation or strategy that matches your model.'},correct,wrong=[],n,a,b,c,target,slots;
 const choose=(good,bad)=>{correct=good;wrong=bad};
 const scalar=(den,total,base,guide,limit)=>{q.denom=den;q.model=q.model==='grid'?'grid':'slices';const m=limit??Math.max(total,base,guide);slots=Math.max(1,Math.ceil(m/den));q.answer=canonical(total,den,slots);q.initial=canonical(base,den,slots);q.guide=canonical(guide,den,slots);q.exact=false;};
 const exact=(values,base,guide)=>{q.exact=true;q.answer=values;q.initial=base;q.guide=guide;};
 const line=(den,total,base,guide,max)=>{q.model='line';q.denom=den;q.answer=[total];q.initial=[base];q.guide=[guide];q.max=Math.max(max,total,base,guide);q.exact=true;};
 const formula=(op,a,b,d)=>f(a,d)+' '+op+' '+f(b,d);
 const different=(good,op,a,b,d)=>choose(good,[formula(op==='+'?'−':'+',a,b,d),f(a,d)+' '+op+' '+f(b,d+1),formula(op,a+1,b,d)]);
 if(id<=6){
  d=tier===0?pick([4,6,8]):tier===1?pick([3,4,6]):pick([3,4,6,8]);q.denom=d;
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
 }else if(id===7){
  d=pick([4,6,8]);q.denom=d;a=int(1,2);b=int(1,Math.min(d-a,tier===0?2:4));c=tier===2?int(1,Math.min(3,d)):0;if(tier===1){a=int(2,d-1);b=int(1,d-1)}let vals=c?[a,b,c]:[a,b];target=sum(vals);
  q.prompt='Split '+f(target,d)+' of a pizza into '+vals.length+' portions. Put '+f(a,d)+' on plate 1'+(c?' and '+f(b,d)+' on plate 2':'')+'. Find the last portion.';
  exact(vals,vals.map(()=>0),vals.map((v,i)=>i<vals.length-1?v:0));
  const expression=vals.map(v=>f(v,d)).join(' + ');choose(expression,[vals.map((v,i)=>f(i===vals.length-1?v+1:v,d)).join(' + '),vals.map(v=>f(v,d+1)).join(' + '),vals.map((v,i)=>f(i===vals.length-1?v+2:v,d)).join(' + ')]);q.explain=expression+' = '+f(target,d)+'. The parts all use denominator '+d+'.';
 }else if(id===8||id===9){
  d=pick([4,6,8]);let subtract=id===9;
  if(subtract){a=tier===0?int(3,d):tier===1?int(d+1,2*d):int(2*d+1,3*d);b=tier===0?int(1,a-1):tier===1?int(a-d+1,Math.min(a-1,d)):int(d+1,a-1)}
  else{a=tier===0?int(1,d-1):tier===1?int(1,d):int(d+1,2*d-1);b=tier===0?int(1,d-a):tier===1?int(d-a+1,d):int(d+1,Math.min(2*d,3*d-a))}
  const op=subtract?'−':'+';target=subtract?a-b:a+b;
  q.prompt='The measuring rail starts at '+mixed(a,d)+'. '+(subtract?'Move left':'Move right')+' by '+mixed(b,d)+'. Where does the marker land?';
  line(d,target,a,subtract?a-Math.floor(b/2):a+Math.floor(b/2),Math.ceil(Math.max(a,target)/d)*d);
  different(formula(op,a,b,d),op,a,b,d);q.explain=formula(op,a,b,d)+' = '+f(target,d)+' = '+mixed(target,d)+'.';
 }else if(id>=10&&id<=12){
  d=pick([4,6,8]);let sub=id!==12||r()<.5;
  if(id===10){a=(tier+1)*d;b=tier===0?int(1,d-1):tier===1?int(2,d-1):int(d+1,2*d-1)}
  else if(id===11){a=(tier===0?1:tier===1?2:3)*d+int(1,d-2);b=(tier===2?d:0)+int(a%d+1,d-1)}
  else{a=tier===0?int(1,d-1):tier===1?d+int(1,d-1):2*d+int(1,d-1);b=sub?int(1,a-1):tier===0?int(1,d-1):int(d+1,Math.min(2*d,4*d-a))}
  const op=sub?'−':'+';target=sub?a-b:a+b;q.prompt=sub?'A customer reserved '+mixed(a,d)+' pizzas but cancels '+mixed(b,d)+'. Model the remaining amount.':'Combine '+mixed(a,d)+' pizzas with another '+mixed(b,d)+'. Model the total.';
  scalar(d,target,sub?a:0,sub?a-Math.floor(b/2):a,Math.max(a,target));
  if(id===10||id===11){let whole=Math.floor(a/d),rem=a%d;const renamed=(whole-1?whole-1+' + ':'')+f(d+rem,d);choose('Rename '+mixed(a,d)+' as '+renamed,['Rename '+mixed(a,d)+' as '+f(a,d+1),'Subtract the denominators','Keep only '+f(rem,d)]);q.explain=mixed(a,d)+' = '+renamed+'. Then subtract '+mixed(b,d)+' to get '+mixed(target,d)+'.'}
  else{different(formula(op,a,b,d),op,a,b,d);q.explain=mixed(a,d)+' '+op+' '+mixed(b,d)+' = '+mixed(target,d)+'.'}
 }else if(id===13||id===14){
  d=8;q.denom=d;const size=tier===0?4:tier===1?6:8,mode=int(2,7),data=Array.from({length:size},(_,i)=>i<Math.floor(size/2)+1?mode:pick([1,2,3,4,5,6,7,8].filter(v=>v!==mode)));for(let i=data.length-1;i>0;i--){const j=int(0,i);[data[i],data[j]]=[data[j],data[i]]}
  const fmt=v=>v===8?'1':v===4?'1/2':v===2?'1/4':v===6?'3/4':f(v,8);
  const freq=Array.from({length:9},(_,i)=>data.filter(v=>v===i).length);
  if(id===13){q.prompt='The chef measured these dough strips (feet): '+data.map(fmt).join(', ')+'. Place one marker per measurement at its length.';q.model='plot';q.max=8;exact(freq,Array(9).fill(0),Array.from({length:9},(_,i)=>data.slice(0,Math.floor(size/2)).filter(v=>v===i).length));q.choiceQuestion='Which length appears most often?';choose(fmt(mode)+' ft',[fmt(mode===1?2:1)+' ft',fmt(mode===4?5:4)+' ft',fmt(mode===8?7:8)+' ft']);q.explain='Each mark represents one strip. '+fmt(mode)+' ft appears '+freq[mode]+' times.'}
  else{q.inputPlot=freq;let min=Math.min(...data),max=Math.max(...data);let total=tier===0?max-min:tier===1?max+min:mode*freq[mode];q.prompt=tier===0?'Use the line plot of dough-strip lengths (feet). How much longer is the longest strip than the shortest?':tier===1?'Use the plot. What is the combined length of one shortest and one longest strip?':'Use the plot. Find the combined length of all '+fmt(mode)+'-foot strips.';line(8,total,0,tier===0?Math.floor(total/2):tier===1?min:mode,Math.max(8,Math.ceil(total/8)*8));if(tier===2)choose(freq[mode]+' × '+fmt(mode),[(freq[mode]+1)+' × '+fmt(mode),freq[mode]+' + '+fmt(mode),freq[mode]+' × '+fmt(mode-1)]);else choose(fmt(max)+(tier===0?' − ':' + ')+fmt(min),[fmt(max)+(tier===0?' + ':' − ')+fmt(min),fmt(max)+' × '+fmt(min),fmt(max)+' + '+f(min+1,8)]);q.explain='Read the marks, then '+(tier===0?'subtract lengths':tier===1?'add lengths':'multiply the repeated length')+'. Result: '+mixed(total,8)+' ft.';q.unit='ft'}
 }else if(id===15){
  d=8;let t=pick([2,4]);let frac=int(1,t-1),equiv=frac*d/t;let sub=tier===2; b=sub?int(1,equiv-1):tier===0?int(1,d-equiv):int(d-equiv+1,d);target=sub?equiv-b:equiv+b;
  q.prompt='A tray has '+f(frac,t)+' pizza. '+(sub?'Remove ':'Add ')+f(b,d)+'. Rename the first fraction in eighths and model the '+(sub?'difference':'sum')+'.';scalar(d,target,0,equiv,Math.max(equiv,target));choose(f(frac,t)+' = '+f(equiv,d),[f(frac,t)+' = '+f(frac,d),f(frac,t)+' = '+f(equiv+1,d),f(frac,t)+' = '+f(equiv,d+1)]);q.explain=f(frac,t)+' = '+f(equiv,d)+'. '+formula(sub?'−':'+',equiv,b,d)+' = '+f(target,d)+'.';
 }else if(id<=18){
  d=100;q.denom=100;q.model='grid';let tenths,hs,extra=[],parts;
  if(id===16){tenths=int(1,8);hs=tier===0?int(1,Math.min(9,100-10*tenths)):tier===1?int(11,Math.min(35,100-10*tenths)):int(10,100-10*tenths);if(tier===1&&tenths>6)hs=int(10,100-10*tenths)}
  else if(id===17){tenths=tier===0?int(6,9):tier===1?int(5,9):int(11,15);hs=tier===2?int(201-10*tenths,99):int(101-10*tenths,99);}
  else{tenths=int(2,9);hs=int(11,35);extra=[int(1,6)*10];if(tier===2)extra.push(int(10,50));if(tier===0){tenths=int(1,4);hs=int(1,9);extra=[int(1,4)*10]}}
  parts=[tenths*10,hs,...extra];target=sum(parts);let strings=[f(tenths,10),f(hs,100),...extra.map(v=>v%10===0?f(v/10,10):f(v,100))];
  q.prompt='Mix '+strings.join(' + ')+' cups of sauce. Use the hundredths boards to build the total.';scalar(100,target,0,parts[0]+(id===18&&tier===2?parts[2]:0),target);
  if(id===18){q.choiceQuestion='Which regrouping preserves the sum?';const rest=parts.slice(2);choose(f(parts[0]+sum(rest),100)+' + '+f(hs,100),[f(parts[0],100)+' + '+f(hs,100),f(tenths,100)+' + '+f(hs+sum(rest),100),f(parts[0]+sum(rest)+1,100)+' + '+f(hs,100)])}
  else choose(f(tenths,10)+' = '+f(tenths*10,100),[f(tenths,10)+' = '+f(tenths,100),f(tenths,10)+' = '+f(tenths*10+1,100),f(tenths,10)+' = '+f(tenths*10,10)]);
  q.unit='cups';q.explain=strings.join(' + ')+' = '+parts.map(v=>f(v,100)).join(' + ')+' = '+f(target,100)+' cups ('+mixed(target,100)+').';
 }else if(id===19){
  d=pick([4,6,8]);n=tier+2;b=int(1,d-1);a=n*b;c=int(1,Math.min(a-1,d-1));target=a-c;
  q.prompt='Prepare '+n+' boxes of '+f(b,d)+' pizza. A customer cancels '+f(c,d)+' pizza from the combined order. How much remains?';scalar(d,target,0,a,Math.max(a,target));let good=n+' × '+f(b,d)+' − '+f(c,d);choose(good,[n+' × '+f(b,d)+' + '+f(c,d),f(b,d)+' − '+f(c,d),n+' × '+f(c,d)+' − '+f(b,d)]);q.explain=good+' = '+f(target,d)+'.';
 }else{
  d=pick([4,6,8]);n=tier+2;b=int(1,d-1);q.denom=d;let vals=Array(n).fill(b);q.prompt='Build a pizza-shop sign with '+n+' equal panels. Each panel uses '+f(b,d)+' foot of colored trim. Represent the strip for each panel, then choose the expression for the total length.';q.unit='ft';exact(vals,vals.map(()=>0),vals.map((v,i)=>i<Math.floor(n/2)?v:0));choose(n+' × '+f(b,d),[n+' + '+f(b,d),n+' × '+f(b,d+1),(n+1)+' × '+f(b,d)]);q.explain=n+' × '+f(b,d)+' = '+f(n*b,d)+' ft of trim.';
 }
 q.unit=q.unit??'pizzas';q.correctChoice=correct;q.options=[...new Set([correct,...wrong])];if(q.options.length<3)throw Error('Too few unique options for '+id);for(let i=q.options.length-1;i>0;i--){let j=int(0,i);[q.options[i],q.options[j]]=[q.options[j],q.options[i]]}
 q.signature=[id,q.prompt,q.answer.join(','),correct].join('|');return q;
}
function checkModel(q,values){return q.exact?values.length===q.answer.length&&values.every((v,i)=>v===q.answer[i]):sum(values)===sum(q.answer)}
function bank(id,tier){const out=new Map();for(let i=0;i<400;i++){let q=scenario(id,tier,i*7919+83);out.set(q.signature,q)}return [...out.values()]}
function freshQuestion(id,tier,bags,rng=Math.random){const key=id+':'+tier;if(!bags[key])bags[key]={bank:bank(id,tier),used:new Set(),recent:[]};const b=bags[key];let fresh=b.bank.filter(q=>!b.used.has(q.signature)&&!b.recent.includes(q.signature));if(!fresh.length){b.used.clear();fresh=b.bank.filter(q=>!b.recent.includes(q.signature))}if(!fresh.length)fresh=b.bank.filter(q=>q.signature!==b.recent.at(-1));let q=fresh[Math.floor(rng()*fresh.length)];b.used.add(q.signature);b.recent.push(q.signature);if(b.recent.length>4)b.recent.shift();return structuredClone(q)}
function newCheckpoint(){return {coins:RULES.start,streak:0,misses:0,rewarded:0,status:'active',reason:''}}
function score(checkpoint,correct,attempt){
 let c={...checkpoint};if(c.status!=='active')return c;
 if(!correct){c.coins=Math.max(0,c.coins-RULES.penalty);c.streak=0;if(attempt===1)c.misses++;if(c.coins===0||c.misses>=RULES.missLimit){c.status='review';c.reason=c.coins===0?'No challenge coins remaining.':'Two consecutive missed first attempts.'}}
 else if(attempt===1){c.streak++;c.misses=0;if(c.rewarded<RULES.rewardCap){c.coins+=RULES.reward;c.rewarded++}if(c.streak>=RULES.streak){c.status=c.coins>=RULES.minimum?'pass':'review';c.reason=c.status==='pass'?'Two first-try successes in a row and enough coins.':'Correct streak, but below the coin minimum.'}}
 return c;
}
function unlocked(id,cleared){return id===1||id<=18&&cleared.has(id-1)||id>18&&cleared.has(18)}
const api={lessons,LEVELS,RULES,f,mixed,sum,canonical,scenario,bank,freshQuestion,checkModel,newCheckpoint,score,unlocked};
if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.Curriculum=api;
})(typeof globalThis!=='undefined'?globalThis:this);
