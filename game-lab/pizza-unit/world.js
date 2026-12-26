// Pizza scene adapter. Shared primitives: ../engine/renderer.js
function pizzaOnCounter(w,p,n,d){
 cyl(w,p.x,1.30,p.z,p.r+.045,.06,p.r+.045,'364e55');
 cyl(w,p.x,1.35,p.z,p.r,.04,p.r,'b1a484');
 for(let k=0;k<d;k++){
  const a=-k*2*Math.PI/d;
  if(k>=n){w.draw('slice'+d,p.x,1.39,p.z,p.r-.035,.028,p.r-.035,'c8b89c',a);continue}
  w.draw('slice'+d,p.x,1.42,p.z,p.r-.01,.12,p.r-.01,'b96c33',a);
  w.draw('slice'+d,p.x,1.493,p.z,p.r-.046,.034,p.r-.046,'ffd16e',a);
  const t=a+Math.PI/d;cyl(w,p.x+Math.cos(t)*.20,1.522,p.z+Math.sin(t)*.20,.047,.027,.047,'b64535');
  cyl(w,p.x+Math.cos(t+.10)*.30,1.522,p.z+Math.sin(t+.10)*.30,.04,.026,.04,'bd4d37');
 }
}
// A single restaurant scene with physical representations selected by the lesson manifest.
class PizzaWorkbench{
 constructor(canvas,labels,onInput){
  this.canvas=canvas;this.labels=labels;this.onInput=onInput;this.r=null;this.last=null;this.hit=[];this.error='';
  try{this.r=new Renderer(canvas)}catch(e){this.error=String(e);return}
  canvas.addEventListener('pointerdown',e=>{let b=canvas.getBoundingClientRect();this.pick(e.clientX-b.left,e.clientY-b.top,e.shiftKey)});
  this.resize=new ResizeObserver(()=>{if(this.last)this.draw(...this.last)});this.resize.observe(canvas);
 }
 pick(px,py,minus){
  if(!this.last||!this.r)return;let p=this.r.plane(px,py,1.40);if(!p)return;
  let closest=null,best=Infinity;
  for(let h of this.hit){let dist=Math.hypot(p[0]-h.x,p[1]-h.z);if(h.mode==='grid'){if(Math.abs(p[0]-h.x)<=h.w/2&&Math.abs(p[1]-h.z)<=h.w/2){let col=Math.max(0,Math.min(9,Math.floor((p[0]-h.x+h.w/2)/h.w*10))),row=Math.max(0,Math.min(9,Math.floor((p[1]-h.z+h.w/2)/h.w*10)));this.onInput(h.i,minus?-10:row*10+col+1,minus?'delta':'set');return}}
   else if(h.mode==='line'||h.mode==='plot'){let dx=Math.abs(p[0]-h.x),dz=Math.abs(p[1]-h.z);if(dx<h.w/2&&dz<.50&&dist<best){closest=h;best=dist}}
   else if(dist<h.w&&dist<best){closest=h;best=dist}
  }
  if(closest)this.onInput(closest.i,closest.mode==='line'?closest.value:minus?-1:1,closest.mode==='line'?'set':'delta');
 }
 tag(text,x,y,z,kind=''){
  const p=this.r.project(x,y,z);if(p[2]<=0||p[0]<0||p[0]>this.canvas.clientWidth||p[1]<0||p[1]>this.canvas.clientHeight)return;
  const e=document.createElement('span');e.className='world-label '+kind;e.textContent=text;e.style.left=p[0]+'px';e.style.top=p[1]+'px';this.labels.append(e);
 }
 draw(q,values,phase,gesture=0){
  this.last=[q,values.slice(),phase,gesture];const w=this.r,c=this.canvas;if(!w||!c.clientWidth||!c.clientHeight)return;
  this.labels.replaceChildren();this.hit=[];
  const zoom=Math.max(1,1.24/(c.clientWidth/c.clientHeight));
  const at=[0,1.30,-.84],eye=[.18*zoom,1.30+5.8*zoom,-.84+7.20*zoom];if(!w.begin(eye,at,'9dc7dc',.82))return;
  // Original roofless Bronx restaurant and tile floor.
  box(w,0,-.24,-.6,17,.40,13,'9c886e');
  for(let x=-7;x<=7;x++)for(let z=-5;z<=4;z++)box(w,x,.008,z,.986,.045,.986,(x+z)%2===0?'f1e0b9':'b7c8b9');
  box(w,0,1.6,-4.86,15.5,3.2,.32,'e9c59a');box(w,0,.2,-4.66,15.1,.38,.16,'986550');
  for(let x of [-5.4,-2.7,0,2.7,5.4]){
   box(w,x,1.75,-4.65,2.12,1.38,.1,'507985');box(w,x,1.75,-4.57,1.86,1.17,.08,'9ccbd0');box(w,x,1.75,-4.51,.09,1.19,.04,'fff0ce');box(w,x,1.75,-4.51,1.90,.09,.04,'fff0ce');
  }
  box(w,0,3.49,-4.55,5.2,.70,.25,'a95040');
  for(let x=-7;x<=7;x+=.72)box(w,x,3.10,-4.16,.69,.13,.85,Math.round((x+7)/.72)%2?'f5d5a4':'b4523d');
  for(let x of [-7.3,7.3]){box(w,x,.45,0,.25,.88,10.0,'895749');box(w,x,.95,0,.34,.13,10.1,'d9bc8c')}
  // Working counter: one table, with lesson-specific physical learning tools.
  box(w,0,.62,-1.02,8.2,1.18,2.72,'3c6769');box(w,0,1.20,-1.02,8.55,.17,2.92,'c99264');
  for(let j=-3;j<=3;j++){box(w,j*.99,.65,.39,.86,.46,.06,'e6d6b7');box(w,j*.99,.63,.44,.62,.31,.025,'416569')}
  // NPCs and player remain in-world. The chef gestures during each animated modeling step.
  human(w,0,-3.34,0,'b87749','bd7654','f8e9ca',0,phase==='do'?gesture:0,true,.26);
  human(w,-3.82,1.19,Math.PI,'a76e46','42688f','eab64f',0,phase!=='do'?.19:0,false);
  human(w,3.90,1.14,Math.PI,'98613c','769b79','dca576',0,0,false);
  for(let x of [-6,6]){box(w,x,.6,-.85,1.5,1.15,1.15,'476a6a');box(w,x,1.22,-.85,1.6,.16,1.2,'d1a46e');cyl(w,x,1.35,-.85,.43,.08,.43,'e4b96d')}
  // Original 3D pizza slices, separate physical group plates, rail and measurement boards.
  if(q.model==='slices'||q.model==='groups'){
   const count=values.length,cols=count<=4?count:3,rows=Math.ceil(count/cols),r=rows>1?.54:.67;
   for(let i=0;i<count;i++){
    let row=Math.floor(i/cols),col=i%cols,nrow=Math.min(cols,count-row*cols),p={x:(col-(nrow-1)/2)*1.72,z:rows===1?-1.04:-1.74+row*1.36,r};
    if(q.id===20){box(w,p.x,1.34,p.z,1.36,.08,.68,'587477');for(let k=0;k<q.denom;k++)box(w,p.x+(k-(q.denom-1)/2)*1.14/q.denom,1.421,p.z,1.14/q.denom-.016,.09,.48,k<values[i]?'efbc65':'dfdfc2')}else pizzaOnCounter(w,p,values[i],q.denom);this.hit.push({mode:'pizza',i,x:p.x,z:p.z,w:r+.12});
    this.tag((q.model==='groups'?(q.id===20?'Panel ':'Plate ')+(i+1)+' · ':'')+values[i]+'/'+q.denom,p.x,1.50,p.z+r+.09);
   }
  }else if(q.model==='grid'){
   const count=values.length,spacing=2.08,sz=1.81;
   for(let i=0;i<count;i++){let x=(i-(count-1)/2)*spacing,z=-1.01;box(w,x,1.31,z,sz+.14,.08,sz+.14,'395a59');
    for(let k=0;k<100;k++){let xx=x+(k%10-4.5)*sz/10,zz=z+(Math.floor(k/10)-4.5)*sz/10;
     box(w,xx,1.39,zz,sz/10-.015,.07,sz/10-.015,k<values[i]?(Math.floor(k/10)%2===0?'e9ad4f':'f5c568'):'e5dfc8')}
    this.hit.push({mode:'grid',i,x,z,w:sz});this.tag(values[i]+'/100 cup',x,1.45,z+sz/2+.12);
    // Same capacity for every cup, visibly linked to the 100-square board.
    const fill=values[i]/100;box(w,x,1.50,z-1.03,.53,.42,.09,'dae9d7');box(w,x-.27,1.50,z-1.03,.05,.44,.34,'63867f');box(w,x+.27,1.50,z-1.03,.05,.44,.34,'63867f');box(w,x,1.30,z-1.03,.58,.05,.34,'63867f');if(fill>0)box(w,x,1.325+fill*.19,z-1.03,.48,.38*fill,.27,'ba5337');this.tag('1 cup',x,1.80,z-1.03,'tick');
   }
  }else{
   const plot=(freq,z,interactive)=>{let dx=6.64/(freq.length-1);box(w,0,1.32,z,7.12,.07,.35,'395a59');
    for(let i=0;i<freq.length;i++){let x=-3.32+i*dx;box(w,x,1.39,z,.055,.05,.35,'f5ecd2');for(let j=0;j<freq[i];j++){let zz=z-.20-j*.18;box(w,x,1.39,zz,.19,.16,.16,'e9ad4f')}
     if(interactive)this.hit.push({mode:'plot',i,x,z,w:dx});let raw=(q.plotOffset||0)+i,whole=Math.floor(raw/8),rem=raw%8;this.tag(rem?(whole?whole+' ':'')+rem+'/8':String(whole),x,1.41,z+.23,'tick');if(freq[i])this.tag('×'+freq[i],x,1.46,z-.23-freq[i]*.18,'stack-tag');
    }
   };
   if(q.model==='plot'){plot(values,-.08,true);if(q.measurements){let idx=Math.min(q.measurements.length-1,q.measureIndex||0),m=q.measurements[idx],z=-2.04;box(w,0,1.34,z,6.9,.07,.38,'e7c47e');for(let j=0;j<=40;j++)box(w,-3.35+j*6.7/40,1.40,z,.027,.04,j%8===0?.34:j%4===0?.26:.13,'4b503d');for(let j=0;j<=5;j++)this.tag(String(j),-3.35+j*6.7/5,1.42,z+.28,'tick');let len=m*6.7/40;box(w,-3.35+len/2,1.43,z-.33,len,.12,.19,'d3974e');this.tag('Object '+(idx+1)+' · inches',0,1.63,z-.35,'speaker')}}
   else{
    if(q.inputPlot)plot(q.inputPlot,-1.18,false);
    const max=q.max,dx=6.64/max,z=q.inputPlot?.21:-.86;
    box(w,0,1.32,z,7.12,.075,.58,'395a59');
    for(let i=0;i<=max;i++){let x=-3.32+i*dx;box(w,x,1.39,z,i%q.denom===0?.085:.037,.045,i%q.denom===0?.56:.34,i%q.denom===0?'f3d199':'e4e0c8');this.hit.push({mode:'line',i:0,value:i,x,z,w:dx});if(i===0||i===max||i%q.denom===0||max<=12)this.tag(i===0?'0':i%q.denom===0?String(i/q.denom):i+'/'+q.denom,x,1.41,z+.37,'tick')}
    let x=-3.32+values[0]*dx;box(w,x,1.49,z,.12,.20,.55,'f3b74c');cyl(w,x,1.70,z,.17,.16,.17,'eebe55');this.tag(values[0]+'/'+q.denom,x,1.90,z,'marker');
   }
  }
  this.tag('BRONX PIZZA & CATERING',0,3.48,-4.38,'shop-sign');this.tag(phase==='you'?'Customer':'Chef Maya',phase==='you'?3.9:0,phase==='you'?1.85:2.12,phase==='you'?1.14:-3.34,'speaker');
 }
}
