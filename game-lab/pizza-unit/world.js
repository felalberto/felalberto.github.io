/* Reuses CodeBronx original Pizza Shift geometry and renderer. */
'use strict';
const H=h=>[parseInt(h.slice(0,2),16)/255,parseInt(h.slice(2,4),16)/255,parseInt(h.slice(4,6),16)/255];
function mul(a,b){let o=new Float32Array(16);for(let c=0;c<4;c++)for(let r=0;r<4;r++)for(let k=0;k<4;k++)o[c*4+r]+=a[k*4+r]*b[c*4+k];return o}
function norm(v){let m=Math.hypot(...v)||1;return v.map(x=>x/m)}function sub(a,b){return a.map((x,i)=>x-b[i])}function cross(a,b){return[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]]}function dot(a,b){return a.reduce((s,x,i)=>s+x*b[i],0)}
function perspective(fov,a,n,f){let s=1/Math.tan(fov/2);return new Float32Array([s/a,0,0,0,0,s,0,0,0,0,(f+n)/(n-f),-1,0,0,2*f*n/(n-f),0])}
function look(eye,at){let z=norm(sub(eye,at)),x=norm(cross([0,1,0],z)),y=cross(z,x);return new Float32Array([x[0],y[0],z[0],0,x[1],y[1],z[1],0,x[2],y[2],z[2],0,-dot(x,eye),-dot(y,eye),-dot(z,eye),1])}
function model(x,y,z,sx,sy,sz,r=0){let c=Math.cos(r),s=Math.sin(r);return new Float32Array([c*sx,0,-s*sx,0,0,sy,0,0,s*sz,0,c*sz,0,x,y,z,1])}
function point(m,v){let a=[...v,1],o=[];for(let r=0;r<4;r++)o[r]=a.reduce((s,x,i)=>s+x*m[i*4+r],0);return o}
function face(g,a,b,c,n){for(let v of [a,b,c])g.push(...v,...n)}
function quad(g,a,b,c,d,n){face(g,a,b,c,n);face(g,a,c,d,n)}
function cubeGeom(){const g=[],o=.5;quad(g,[-o,-o,o],[o,-o,o],[o,o,o],[-o,o,o],[0,0,1]);quad(g,[o,-o,-o],[-o,-o,-o],[-o,o,-o],[o,o,-o],[0,0,-1]);quad(g,[-o,-o,-o],[-o,-o,o],[-o,o,o],[-o,o,-o],[-1,0,0]);quad(g,[o,-o,o],[o,-o,-o],[o,o,-o],[o,o,o],[1,0,0]);quad(g,[-o,o,o],[o,o,o],[o,o,-o],[-o,o,-o],[0,1,0]);quad(g,[-o,-o,-o],[o,-o,-o],[o,-o,o],[-o,-o,o],[0,-1,0]);return g}
function cylinderGeom(start=0,end=2*Math.PI,segments=32){let g=[];for(let i=0;i<segments;i++){let a=start+(end-start)*i/segments,b=start+(end-start)*(i+1)/segments,pa=[Math.cos(a),.5,Math.sin(a)],pb=[Math.cos(b),.5,Math.sin(b)];face(g,[0,.5,0],pb,pa,[0,1,0]);face(g,[0,-.5,0],[pa[0],-.5,pa[2]],[pb[0],-.5,pb[2]],[0,-1,0]);let n=norm([Math.cos((a+b)/2),0,Math.sin((a+b)/2)]);quad(g,[pa[0],-.5,pa[2]],[pb[0],-.5,pb[2]],pb,pa,n)}if(end-start<6.28){for(let a of [start,end]){let c=Math.cos(a),s=Math.sin(a);quad(g,[0,-.5,0],[c,-.5,s],[c,.5,s],[0,.5,0],[s,0,-c])}}return g}
class Renderer{
 constructor(canvas){this.canvas=canvas;const gl=this.gl=canvas.getContext('webgl',{antialias:true,alpha:false});if(!gl)throw Error('WebGL unavailable');let vs='attribute vec3 pos;attribute vec3 normal;uniform mat4 mvp;uniform mat4 mdl;uniform vec3 base;varying vec3 light;void main(){vec3 n=normalize(mat3(mdl)*normal);float d=max(0.,dot(n,normalize(vec3(-0.45,1.,0.75))));light=base*(0.61+0.39*d);gl_Position=mvp*vec4(pos,1.);}';let fs='precision mediump float;varying vec3 light;void main(){gl_FragColor=vec4(light,1.);}';const make=(type,src)=>{let s=gl.createShader(type);gl.shaderSource(s,src);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));return s};this.p=gl.createProgram();gl.attachShader(this.p,make(gl.VERTEX_SHADER,vs));gl.attachShader(this.p,make(gl.FRAGMENT_SHADER,fs));gl.linkProgram(this.p);if(!gl.getProgramParameter(this.p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(this.p));gl.useProgram(this.p);this.ap=gl.getAttribLocation(this.p,'pos');this.an=gl.getAttribLocation(this.p,'normal');this.uM=gl.getUniformLocation(this.p,'mdl');this.uV=gl.getUniformLocation(this.p,'mvp');this.uC=gl.getUniformLocation(this.p,'base');this.meshes={};this.add('cube',cubeGeom());this.add('cyl',cylinderGeom());for(let d of [2,3,4,5,6,8,10,12])this.add('slice'+d,cylinderGeom(.025,2*Math.PI/d-.025,12));gl.enable(gl.DEPTH_TEST);gl.disable(gl.CULL_FACE);this.last=null;}
 add(id,g){let gl=this.gl,b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(g),gl.STATIC_DRAW);this.meshes[id]={b,count:g.length/6};}
 begin(eye,at,bg,fov=.73){const gl=this.gl,c=this.canvas,w=c.clientWidth,h=c.clientHeight;if(!w||!h)return false;let dpr=Math.min(devicePixelRatio||1,1.75);if(c.width!==Math.round(w*dpr)||c.height!==Math.round(h*dpr)){c.width=Math.round(w*dpr);c.height=Math.round(h*dpr)}gl.viewport(0,0,c.width,c.height);gl.clearColor(...H(bg),1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.useProgram(this.p);this.vp=mul(perspective(fov,w/h,.1,160),look(eye,at));this.eye=eye;this.at=at;this.fov=fov;this.aspect=w/h;this.last=null;return true}
 draw(mesh,x,y,z,sx,sy,sz,color,r=0){let gl=this.gl,g=this.meshes[mesh],m=model(x,y,z,sx,sy,sz,r);if(this.last!==mesh){gl.bindBuffer(gl.ARRAY_BUFFER,g.b);gl.enableVertexAttribArray(this.ap);gl.enableVertexAttribArray(this.an);gl.vertexAttribPointer(this.ap,3,gl.FLOAT,false,24,0);gl.vertexAttribPointer(this.an,3,gl.FLOAT,false,24,12);this.last=mesh}gl.uniformMatrix4fv(this.uM,false,m);gl.uniformMatrix4fv(this.uV,false,mul(this.vp,m));gl.uniform3fv(this.uC,H(color));gl.drawArrays(gl.TRIANGLES,0,g.count)}
 project(x,y,z){let p=point(this.vp,[x,y,z]);return[(p[0]/p[3]+1)*this.canvas.clientWidth/2,(1-p[1]/p[3])*this.canvas.clientHeight/2,p[3]]}
 plane(px,py,height=0){return rayPlane(this.eye,this.at,this.fov,this.canvas.clientWidth,this.canvas.clientHeight,px,py,height)}
 ground(px,py){return this.plane(px,py,0)}
}
const box=(r,x,y,z,sx,sy,sz,c,a)=>r.draw('cube',x,y,z,sx,sy,sz,c,a),cyl=(r,x,y,z,rx,h,rz,c,a)=>r.draw('cyl',x,y,z,rx,h,rz,c,a);
// Original block-style characters, world geometry and physical countertop interactions.
function rayPlane(eye,at,fov,w,h,px,py,height=0){
 const z=norm(sub(eye,at)),x=norm(cross([0,1,0],z)),y=cross(z,x),nx=2*px/w-1,ny=1-2*py/h,k=Math.tan(fov/2),ray=z.map((v,i)=>-v+x[i]*nx*k*w/h+y[i]*ny*k),t=(height-eye[1])/ray[1];
 return t>0&&Number.isFinite(t)?[eye[0]+ray[0]*t,eye[2]+ray[2]*t]:null;
}
function human(r,x,z,angle,skin,shirt,cap,walk=0,gesture=0,apron=true,lift=0){
 const rotate=(dx,dz)=>[x+Math.cos(angle)*dx+Math.sin(angle)*dz,z-Math.sin(angle)*dx+Math.cos(angle)*dz];
 const part=(dx,y,dz,sx,sy,sz,c)=>{let[xx,zz]=rotate(dx,dz);box(r,xx,y+lift,zz,sx,sy,sz,c,angle)};
 cyl(r,x,.024+lift,z,.36,.025,.28,'71847d');
 for(const side of [-1,1]){const step=side*walk*.11;part(side*.14,.25,step,.24,.5,.24,'34495a');part(side*.14,.075,.055+step,.28,.15,.35,'29363d')}
 part(0,.80,0,.67,.60,.41,shirt);
 if(apron){part(0,.76,.22,.43,.46,.035,'fff0c9');part(0,.53,.235,.43,.055,.045,'c59c63')}
 for(const side of [-1,1]){let forward=side*walk*.10+gesture*.13;part(side*.44,.85+gesture*.045,forward,.20,.43,.24,shirt);part(side*.44,.59+gesture*.10,forward+.05,.20,.19,.25,skin)}
 part(0,1.30,0,.50,.47,.47,skin);
 part(0,1.51,0,.52,.14,.50,cap);part(0,1.47,.24,.53,.08,.11,cap);part(0,1.15,-.24,.50,.19,.06,'53392e');
 for(const side of [-1,1]){part(side*.105,1.33,.242,.048,.065,.025,'243139');part(side*.105,1.35,.253,.018,.021,.01,'f8f3df')}
 part(0,1.22,.245,.105,.023,.025,'744a38');
}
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
