/* Distinct original low-poly garden and studio scenes, using the shared WebGL renderer. */
class PreviewWorkbench{
 constructor(canvas,labels,onInput){
  this.canvas=canvas;this.labels=labels;this.onInput=onInput;this.hit=[];this.error='';
  try{this.r=new Renderer(canvas)}catch(e){this.error=String(e);return}
  canvas.addEventListener('pointerdown',e=>{const b=canvas.getBoundingClientRect();this.pick(e.clientX-b.left,e.clientY-b.top,e.shiftKey)});
  this.resize=new ResizeObserver(()=>{if(this.last)this.draw(...this.last)});this.resize.observe(canvas);
 }
 tag(text,x,y,z,kind=''){
  const p=this.r.project(x,y,z);if(p[2]<=0||p[0]<0||p[0]>this.canvas.clientWidth||p[1]<0||p[1]>this.canvas.clientHeight)return;
  const el=document.createElement('span');el.className='world-label '+kind;el.textContent=text;el.style.left=p[0]+'px';el.style.top=p[1]+'px';this.labels.append(el);
 }
 pick(px,py,minus){
  if(!this.last||!this.r)return;
  const q=this.last[0],p=this.r.plane(px,py,1.34);
  if(!p)return;const h=this.hit.find(h=>Math.abs(p[0]-h.x)<=h.w/2&&Math.abs(p[1]-h.z)<=h.d/2);
  if(h)this.onInput(h.i,minus?-1:h.v,minus?'delta':'set');
 }
 draw(q,values,phase,gesture=0){
  this.last=[q,values.slice(),phase,gesture];const w=this.r,c=this.canvas;if(!w||!c.clientWidth||!c.clientHeight)return;
  this.labels.replaceChildren();this.hit=[];
  const zoom=Math.max(1,1.2/(c.clientWidth/c.clientHeight));
  const at=[0,1,-.6],eye=[0,1+7.7*zoom,-.6+8.1*zoom];
  // Orthographic studio camera: equal physical lengths remain equal on screen.
  const ortho=q.model==='strip'?Math.hypot(7.7,8.1)*zoom*Math.tan(.82/2):0;
  if(!w.begin(eye,at,'a9d1df',.82,ortho))return;
  if(q.model==='array')this.garden(w,q,values,phase,gesture);else this.studio(w,q,values,phase,gesture);
 }
 garden(w,q,v,phase,g){
  box(w,0,-.20,0,17,.35,14,'658554');
  for(let x=-7;x<=7;x++)for(let z=-6;z<=5;z++)box(w,x,.015,z,.98,.045,.98,(x+z)%2?'8cab66':'9bb873');
  // Brick community center, planter beds, fence, water barrels.
  box(w,0,1.8,-5.5,13,3.6,.5,'b87b56');
  for(let x of [-5,-2.5,2.5,5]){box(w,x,2.15,-5.21,1.45,1.35,.1,'4e8090');box(w,x,2.15,-5.11,.08,1.31,.08,'eee5c0')}
  box(w,0,1.12,-5.20,1.5,2.2,.13,'42635a');
  for(let side of [-1,1]){for(let z=-4;z<=4;z++)box(w,side*7,.68,z,.19,1.35,.18,'e0ce9b');for(let y of [.35,.9])box(w,side*7,y,0,.1,.13,9.3,'e0ce9b')}
  for(let x of [-5.7,5.7]){box(w,x,.55,-1.2,2.0,1.0,3.4,'9b6a43');box(w,x,1.1,-1.2,1.72,.18,3.15,'654530');for(let j=0;j<5;j++){box(w,x,1.34,-2.6+j*.67,.16,.45,.17,'477c42');box(w,x,1.5,-2.6+j*.67,.57,.21,.36,'74a847')}}
  human(w,-3.82,-3,0,'a66b41','728d4d','edcc7f',0,phase==='do'?g:0,false,.15);
  human(w,4.2,1.4,Math.PI,'bd885c','53768f','d8c57a',0,0,false);
  const width=q.width,cell=.48,depth=.49,spanX=width*cell,spanZ=10*depth,front=1.9;
  box(w,0,.56,front-spanZ/2,spanX+.36,1.04,spanZ+.38,'996744');
  box(w,0,1.17,front-spanZ/2,spanX+.15,.16,spanZ+.12,'604c3c');
  for(let row=0;row<10;row++){
   const z=front-(row+.5)*depth;
   for(let col=0;col<width;col++){
    const x=(col-(width-1)/2)*cell;
    box(w,x,1.29,z,cell-.035,.095,depth-.035,row<v[0]?'be9865':'89694a');
    if(row<v[0]&&q.transfer){box(w,x,1.40,z,.33,.20,.37,'e0c58a');box(w,x,1.51,z,.23,.02,.20,'78a66d')}else if(row<v[0]){cyl(w,x,1.39,z,.055,.16,.055,'386d42');box(w,x-.10,1.50,z,.26,.12,.15,'76af50',.5);box(w,x+.10,1.54,z,.24,.10,.17,'acd36c',-.65)}
   }
   this.hit.push({i:0,v:row+1,x:0,z,w:spanX,d:depth});
   this.tag(String(row+1),spanX/2+.25,1.40,z,'tick');
  }
  this.tag(q.transfer?'HARVEST CO-OP · PACKING':'COMMUNITY GARDEN',0,3.85,-5.20,'shop-sign');this.tag('Gardener Luis',-3.82,1.85,-3,'speaker');
  this.tag(width+' '+(q.transfer?'packets':'plants')+' per row',0,1.45,front+.5,'marker');
 }
 studio(w,q,v,phase,g){
  box(w,0,-.2,0,17,.35,14,'cbaba0');
  for(let x=-7;x<=7;x++)for(let z=-6;z<=5;z++)box(w,x,.015,z,.98,.045,.98,(x+z)%2?'e7dfd1':'d4d8cc');
  box(w,0,1.7,-5.25,15.5,3.4,.35,'e8d3bd');
  for(let x of [-5,0,5]){box(w,x,2.1,-5.0,2.5,1.65,.12,'965f63');box(w,x,2.1,-4.9,2.25,1.42,.1,'f8e6c9');for(let i=0;i<5;i++)box(w,x-.9+i*.45,2.0+Math.sin(i*1.7)*.32,-4.82,.38,.7,.11,['529f9b','edb35e','cf7a58','6983b7','9779a5'][i])}
  for(let x of [-6,6]){box(w,x,.6,-1.5,1.3,1.1,2.5,'798f92');box(w,x,1.2,-1.5,1.5,.14,2.65,'d1b58e');for(let j=0;j<4;j++)cyl(w,x,1.4,-2.3+j*.5,.18,.3,.18,['559b9a','c66a4e','e8ba62','816da3'][j])}
  box(w,0,.62,-.4,8.4,1.18,4.3,'587a84');box(w,0,1.22,-.4,8.62,.17,4.52,'c9a478');
  human(w,-3.8,-3.35,0,'b87749','8863a0','edd3a5',0,phase==='do'?g:0,true,.12);
  human(w,4.1,2.3,Math.PI,'966044','537c87','e3b873',0,0,false);
  const length=6.2,height=.90,left=-length/2;
  for(const x of [left,left+length])box(w,x,1.313,-.65,.05,.035,2.65,'83734f');
  for(let i=0;i<2;i++){
   const z=-1.5+i*1.7,d=q.denoms[i],cell=length/d;
   box(w,0,1.33,z,length+.10,.11,height+.1,'3b575e');
   for(let k=0;k<d;k++){
    const x=left+(k+.5)*cell;
    box(w,x,1.41,z,cell-.032,.10,height,k<v[i]?'e8a754':'eae0cc');
    this.hit.push({i,v:k+1,x,z,w:cell,d:height});
   }
   // end points are on identical scales
   box(w,left,1.48,z,.045,.06,height+0.15,'243c46');box(w,left+length,1.48,z,.045,.06,height+0.15,'243c46');
   this.tag(v[i]+'/'+d,0,1.50,z-.64,'marker');
  }
  this.tag(q.transfer?'TEXTILE TABLE':'ART & MAKER STUDIO',0,3.65,-4.92,'shop-sign');this.tag('Maker Rosa',-3.8,1.90,-3.35,'speaker');this.tag('Same-size wholes',0,1.45,1.55,'speaker');
 }
}
