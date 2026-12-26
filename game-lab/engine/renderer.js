/* Reuses CodeBronx original Pizza Shift geometry and renderer. */
'use strict';
const H=h=>[parseInt(h.slice(0,2),16)/255,parseInt(h.slice(2,4),16)/255,parseInt(h.slice(4,6),16)/255];
function mul(a,b){let o=new Float32Array(16);for(let c=0;c<4;c++)for(let r=0;r<4;r++)for(let k=0;k<4;k++)o[c*4+r]+=a[k*4+r]*b[c*4+k];return o}
function norm(v){let m=Math.hypot(...v)||1;return v.map(x=>x/m)}function sub(a,b){return a.map((x,i)=>x-b[i])}function cross(a,b){return[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]]}function dot(a,b){return a.reduce((s,x,i)=>s+x*b[i],0)}
function perspective(fov,a,n,f){let s=1/Math.tan(fov/2);return new Float32Array([s/a,0,0,0,0,s,0,0,0,0,(f+n)/(n-f),-1,0,0,2*f*n/(n-f),0])}
function orthographic(half,a,n,f){return new Float32Array([1/(half*a),0,0,0,0,1/half,0,0,0,0,-2/(f-n),0,0,0,-(f+n)/(f-n),1])}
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
 begin(eye,at,bg,fov=.73,orthoHalf=0){const gl=this.gl,c=this.canvas,w=c.clientWidth,h=c.clientHeight;if(!w||!h)return false;let dpr=Math.min(devicePixelRatio||1,1.75);if(c.width!==Math.round(w*dpr)||c.height!==Math.round(h*dpr)){c.width=Math.round(w*dpr);c.height=Math.round(h*dpr)}gl.viewport(0,0,c.width,c.height);gl.clearColor(...H(bg),1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.useProgram(this.p);this.vp=mul(orthoHalf?orthographic(orthoHalf,w/h,.1,160):perspective(fov,w/h,.1,160),look(eye,at));this.orthoHalf=orthoHalf;this.eye=eye;this.at=at;this.fov=fov;this.aspect=w/h;this.last=null;return true}
 draw(mesh,x,y,z,sx,sy,sz,color,r=0){let gl=this.gl,g=this.meshes[mesh],m=model(x,y,z,sx,sy,sz,r);if(this.last!==mesh){gl.bindBuffer(gl.ARRAY_BUFFER,g.b);gl.enableVertexAttribArray(this.ap);gl.enableVertexAttribArray(this.an);gl.vertexAttribPointer(this.ap,3,gl.FLOAT,false,24,0);gl.vertexAttribPointer(this.an,3,gl.FLOAT,false,24,12);this.last=mesh}gl.uniformMatrix4fv(this.uM,false,m);gl.uniformMatrix4fv(this.uV,false,mul(this.vp,m));gl.uniform3fv(this.uC,H(color));gl.drawArrays(gl.TRIANGLES,0,g.count)}
 project(x,y,z){let p=point(this.vp,[x,y,z]);return[(p[0]/p[3]+1)*this.canvas.clientWidth/2,(1-p[1]/p[3])*this.canvas.clientHeight/2,p[3]]}
 plane(px,py,height=0){return rayPlane(this.eye,this.at,this.fov,this.canvas.clientWidth,this.canvas.clientHeight,px,py,height,this.orthoHalf)}
 ground(px,py){return this.plane(px,py,0)}
}
const box=(r,x,y,z,sx,sy,sz,c,a)=>r.draw('cube',x,y,z,sx,sy,sz,c,a),cyl=(r,x,y,z,rx,h,rz,c,a)=>r.draw('cyl',x,y,z,rx,h,rz,c,a);
// Original block-style characters, world geometry and physical countertop interactions.
function rayPlane(eye,at,fov,w,h,px,py,height=0,orthoHalf=0){
 const z=norm(sub(eye,at)),x=norm(cross([0,1,0],z)),y=cross(z,x),nx=2*px/w-1,ny=1-2*py/h,k=Math.tan(fov/2),origin=orthoHalf?eye.map((v,i)=>v+x[i]*nx*orthoHalf*w/h+y[i]*ny*orthoHalf):eye,ray=z.map((v,i)=>orthoHalf?-v:-v+x[i]*nx*k*w/h+y[i]*ny*k),t=(height-origin[1])/ray[1];
 return t>0&&Number.isFinite(t)?[origin[0]+ray[0]*t,origin[2]+ray[2]*t]:null;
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
