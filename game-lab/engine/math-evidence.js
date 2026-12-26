/* Exact, restricted arithmetic and independent-response validators. No eval or remote scoring. */
(function(root){'use strict';
const gcd=(a,b)=>b?gcd(b,a%b):Math.abs(a)||1;
function rat(n,d=1){if(!Number.isSafeInteger(n)||!Number.isSafeInteger(d)||d===0)throw Error('Invalid fraction');let g=gcd(n,d);return [n/g*Math.sign(d),Math.abs(d/g)]}
const equal=(a,b)=>a[0]===b[0]&&a[1]===b[1];
const val=(n)=>n.value;
function parse(source){
 let s=String(source).trim().replace(/[−–]/g,'-').replace(/[×xX·]/g,'*').replace(/\s*\/\s*/g,'/');if(s.length>160)throw Error('Too long');
 let t=s.match(/\d+\s+\d+\/\d+|\d+\/\d+|\d+|[+*()-]/g)||[];
 if(t.join('').replace(/\s/g,'')!==s.replace(/\s/g,''))throw Error('Use numbers, fractions, +, −, × and parentheses');let i=0;
 function atom(){let w=t[i++];if(w==='('){let a=add();if(t[i++]!==')')throw Error('Missing )');return a}if(!w||!/^\d/.test(w))throw Error('Enter a number');let ns=w.match(/\d+/g).map(Number);if(ns.some(x=>x>100000))throw Error('Number too large');let raw=w.replace(/\s+/g,' '),v=ns.length===3?rat(ns[0]*ns[2]+ns[1],ns[2]):ns.length===2?rat(ns[0],ns[1]):rat(ns[0]);return {type:'number',value:v,raw,parts:ns}}
 function combine(op,a,b){let [n,d]=val(a),[m,e]=val(b);return{type:op,a,b,value:op==='*'?rat(n*m,d*e):rat(n*e+(op==='+'?1:-1)*m*d,d*e)}}
 function mult(){let a=atom();while(t[i]==='*'){i++;a=combine('*',a,atom())}return a}
 function add(){let a=mult();while(t[i]==='+'||t[i]==='-'){let op=t[i++];a=combine(op,a,mult())}return a}
 let a=add();if(i!==t.length)throw Error('Check expression');return a
}
function terms(a,op){return a.type===op?[...terms(a.a,op),...terms(a.b,op)]:[a]}
function shape(a){return a.type==='number'?a.value.join('/'):a.type==='+'||a.type==='*'?a.type+'('+terms(a,a.type).map(shape).sort().join(',')+')':a.type+'('+shape(a.a)+','+shape(a.b)+')'}
function equation(s){let p=String(s).split('=');if(p.length!==2)throw Error('Use one equals sign');return p.map(parse)}
function withEquivalentSides(s,expected){let a=equation(s),b=equation(expected);return (shape(a[0])===shape(b[0])&&equal(val(a[1]),val(b[1]))&&a[1].type==='number')||(shape(a[1])===shape(b[0])&&equal(val(a[0]),val(b[1]))&&a[0].type==='number')}
const eq=(label,lhs,rhs)=>({label,type:'equation',sample:lhs+' = '+rhs,guide:lhs+' = ',placeholder:'e.g. 2 × 1/3 = 2/3'});
const numeric=(label,sample,rule={})=>({label,type:'number',sample:String(sample),guide:'',placeholder:'e.g. 3/4 or 1 1/4',...rule});
const conversion=(label,n,d,m,e)=>({label,type:'conversion',sample:`${n}/${d} = ${m}/${e}`,guide:`${n}/${d} = `,placeholder:'e.g. 2/10 = 20/100',n,d,m,e});
function decomposition(a,target,d){let [l,r]=equation(a);if(l.type==='number'&&r.type==='+')[l,r]=[r,l];if(r.type!=='number'||!equal(val(r),rat(target,d))||l.type!=='+')return null;let p=terms(l,'+');if(p.length<2||p.length>12||p.some(x=>x.type!=='number'||x.parts.length!==2||x.parts[1]!==d||x.parts[0]<=0))return null;let nums=p.map(x=>x.parts[0]);return nums.reduce((s,x)=>s+x,0)===target?nums.sort((a,b)=>a-b).join(','):null}
function assess(q,answers,model){let result=[];for(let [i,f] of q.fields.entries()){let s=answers[i]||'',ok=false;try{
 if(f.type==='equation')ok=withEquivalentSides(s,f.sample);
 else if(f.type==='number'){let a=parse(s),b=parse(f.sample);ok=a.type==='number'&&equal(val(a),val(b))&&(!f.whole||a.parts.length===1)&&(!f.mixed||a.parts.length===3||a.parts.length===1)}
 else if(f.type==='conversion'){let a=equation(s);let raw=a.map(x=>x.type==='number'?x.raw:'');ok=(raw[0]===`${f.n}/${f.d}`&&raw[1]===`${f.m}/${f.e}`)||(raw[1]===`${f.n}/${f.d}`&&raw[0]===`${f.m}/${f.e}`)}
 else if(f.type==='modelDecomp'){let key=decomposition(s,f.target,f.d);ok=key!==null&&key===model.filter(x=>x>0).sort((a,b)=>a-b).join(',')}
 else if(f.type==='modelProduct')ok=withEquivalentSides(s,'2 × '+model[0]+'/'+f.d+' = '+(2*model[0])+'/'+f.d);
 else if(f.type==='otherDecomp'){let key=decomposition(s,f.target,f.d);ok=key!==null&&key!==decomposition(answers[f.first]||'',f.target,f.d)}
 else if(f.type==='regroup'){let [l,r]=equation(s);if(l.type==='number'&&r.type==='+')[l,r]=[r,l];let p=terms(l,'+');ok=l.type==='+'&&r.type==='number'&&equal(val(r),rat(f.target,f.d))&&equal(val(l),val(r))&&p.some(x=>x.type==='number'&&x.parts.length===1&&x.parts[0]===f.whole)&&p.some(x=>x.type==='number'&&x.parts.length===2&&x.parts[0]===f.target-f.whole*f.d&&x.parts[1]===f.d)}
 else if(f.type==='hundredSum'){let [l,r]=equation(s);if(l.type==='number'&&r.type==='+')[l,r]=[r,l];let p=terms(l,'+');ok=r.type==='number'&&equal(val(r),rat(f.target,100))&&l.type==='+'&&p.every(x=>x.type==='number'&&x.parts.length===2&&x.parts[1]===100)&&p.map(x=>x.parts[0]).sort((a,b)=>a-b).join(',')===f.parts.slice().sort((a,b)=>a-b).join(',')}
 }catch(e){}result.push(ok)}return {ok:result.every(Boolean)&&result.length===q.fields.length,fields:result}}
function examples(q){return q.fields.map(f=>f.sample)}
const api={parse,shape,eq,numeric,conversion,assess,examples,decomposition,rat};if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.MathEvidence=api;
})(typeof globalThis!=='undefined'?globalThis:this);
