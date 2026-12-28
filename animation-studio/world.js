import * as T from './vendor/three.module.js';
import {buildActor} from './actors.js?v=3';
const container=document.getElementById('world');
const scene=new T.Scene();scene.background=new T.Color('#263e59');scene.fog=new T.FogExp2('#233446',.009);
const camera=new T.PerspectiveCamera(72,1,.06,95);
const renderer=new T.WebGLRenderer({antialias:true,alpha:false,powerPreference:'high-performance'});
renderer.setPixelRatio(Math.min(devicePixelRatio||1,innerWidth<700?1.2:1.6));
renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;renderer.shadowMap.autoUpdate=false;
renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.18;renderer.outputColorSpace=T.SRGBColorSpace;
container.appendChild(renderer.domElement);renderer.domElement.setAttribute('aria-hidden','true');
const group=new T.Group();scene.add(group);const V=(x,y,z)=>new T.Vector3(x,y,z);
const mat=(c,rough=.76,metal=0)=>new T.MeshStandardMaterial({color:c,roughness:rough,metalness:metal});
const wall=mat('#203147',.82), oak=mat('#856045',.66), oakLight=mat('#b38e69',.64), black=mat('#121e2b',.36,.4), steel=mat('#38536a',.4,.6), fabric=mat('#364d58'), amber=mat('#ad7743'), cream=mat('#e8d9be'), concrete=mat('#9faaa7',.92), paper=mat('#f5e8c7'), leaf=mat('#42725a'), leaf2=mat('#628a60'), terra=mat('#b16b4a'), glass=new T.MeshPhysicalMaterial({color:'#b8d9e9',roughness:.1,transparent:true,opacity:.16,metalness:.1,depthWrite:false});
const shadowMaterial=new T.MeshBasicMaterial({color:'#0b1720',transparent:true,opacity:.13,depthWrite:false});
const gbox=new T.BoxGeometry(1,1,1), gCylinder=new T.CylinderGeometry(1,1,1,20), sphere=new T.SphereGeometry(1,14,10);
function box(p,x,y,z,w,h,d,m,shadow=true){let o=new T.Mesh(gbox,m);o.position.set(x,y,z);o.scale.set(w,h,d);o.castShadow=shadow;o.receiveShadow=true;p.add(o);return o}
function cyl(p,x,y,z,r,h,m,r2=r,shadow=true){let geo=r2===r?gCylinder:new T.CylinderGeometry(r2,r,h,18);let o=new T.Mesh(geo,m);o.position.set(x,y,z);if(r2===r)o.scale.set(r,h,r);o.castShadow=shadow;o.receiveShadow=true;p.add(o);return o}
function ball(p,x,y,z,sx,sy,sz,m){let o=new T.Mesh(sphere,m);o.position.set(x,y,z);o.scale.set(sx,sy,sz);o.castShadow=true;o.receiveShadow=true;p.add(o);return o}
function cluster(x,z,angle=0){let p=new T.Group();p.position.set(x,0,z);p.rotation.y=angle;group.add(p);return p}
function panel(p,x,y,z,w,h,m){let o=new T.Mesh(new T.PlaneGeometry(w,h),m);o.position.set(x,y,z);p.add(o);return o}
function texture(w,h,draw){let c=document.createElement('canvas');c.width=w;c.height=h;let ctx=c.getContext('2d');draw(ctx,w,h);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=Math.min(renderer.capabilities.getMaxAnisotropy(),4);return {canvas:c,ctx,t}}
function colorTex(t,em=.35){return new T.MeshStandardMaterial({map:t,roughness:.72,emissive:'#ffffff',emissiveMap:t,emissiveIntensity:em})}
const rnd=(()=>{let seed=1234;return()=>((seed=Math.imul(1664525,seed)+1013904223|0)>>>0)/4294967296})();
const wallTexture=texture(512,512,(c,w,h)=>{c.fillStyle='#283d54';c.fillRect(0,0,w,h);for(let i=0;i<11000;i++){c.fillStyle=i%2?'rgba(184,207,223,.025)':'rgba(0,0,0,.035)';let x=rnd()*w,y=rnd()*h;c.fillRect(x,y,2+rnd()*4,1+rnd()*4)}for(let y=0;y<h;y+=128){c.fillStyle='#17293b66';c.fillRect(0,y,w,2)}});wall.map=wallTexture.t;wall.color.set('#c8d5e4');wall.roughness=.84;wall.bumpMap=wallTexture.t;wall.bumpScale=.018;
const floor=texture(1024,1024,(c,w,h)=>{c.fillStyle='#735238';c.fillRect(0,0,w,h);const plank=128;for(let i=0;i<8;i++){for(let j=-1;j<5;j++){let x=i*plank,y=j*290+(i%2)*130;let light=48+rnd()*12;c.fillStyle='hsl(28 28% '+light+'%)';c.fillRect(x+1,y+1,plank-2,288);for(let z=0;z<45;z++){c.strokeStyle='rgba(48,30,18,'+(.02+rnd()*.09)+')';c.lineWidth=.5+rnd()*1.5;c.beginPath();let xx=x+rnd()*plank;c.moveTo(xx,y+2);c.bezierCurveTo(xx+4,y+80,xx-5,y+210,xx+2,y+285);c.stroke()};c.fillStyle='#4a392a';c.fillRect(x,y,plank,2)}}});floor.t.wrapS=floor.t.wrapT=T.RepeatWrapping;floor.t.repeat.set(5,5);
const floorMat=new T.MeshStandardMaterial({map:floor.t,roughness:.59,metalness:.02,bumpMap:floor.t,bumpScale:.025});
box(group,0,-.12,0,24.8,.24,23.5,floorMat,false);
box(group,0,4.56,0,24.8,.22,23.5,mat('#233347'),false);
box(group,0,2.25,-11.68,24.8,4.5,.22,wall);
box(group,0,2.25,11.68,24.8,4.5,.22,wall);
box(group,11.9,2.25,0,.22,4.5,23.4,wall);
box(group,-11.9,.38,0,.23,.78,23.4,concrete);
box(group,-11.9,4.23,0,.23,.55,23.4,wall);
for(let z=-10.5;z<=10.5;z+=3){box(group,-11.86,2.3,z,.3,3.15,.19,black);box(group,-11.83,2.3,z+1.5,.17,.11,2.9,black);box(group,-11.95,2.3,z+1.5,.08,3.1,2.85,glass,false)}
// Loft steel and timber architectural rhythm.
for(let z=-10;z<=10;z+=4.5){box(group,0,4.33,z,24.1,.25,.28,black);for(let x of [-11.6,11.6])box(group,x,2.18,z,.35,4.35,.35,black)}
for(let x of [-9,-3,3,9]){box(group,x,4.17,0,.13,.11,22.5,black);for(let z of [-8,-2,4,9]){box(group,x,4.0,z,.11,.25,.11,black);cyl(group,x,3.82,z,.20,.14,black,.31);let glowMat=new T.MeshBasicMaterial({color:'#ffe5b9'});cyl(group,x,3.73,z,.20,.026,glowMat)}} 
// Skyline outside the windows (actual 3D buildings).
const facades=['#34485d','#4b5268','#334f69','#455065','#65748a'].map(c=>mat(c,.92));
const exteriorWindows=[new T.MeshBasicMaterial({color:'#adc6db'}),new T.MeshBasicMaterial({color:'#deb781'}),mat('#162c48')];
for(let i=0;i<26;i++){let z=-25+i*2.0,x=-19-rnd()*17,h=3+rnd()*14,w=1.6+rnd()*2.4;box(scene,x,h/2-1,z,w,h,1.55,facades[i%5],false);for(let y=.6;y<h-1;y+=1.4)for(let q=-.45;q<=.45;q+=.9)box(scene,x+w/2+.009,y,z+q,.025,.55,.35,exteriorWindows[Math.floor(rnd()*3)],false)}
// General and directional light; shadows are baked after first frame.
scene.add(new T.HemisphereLight('#afc8ff','#785037',1.18));scene.add(new T.AmbientLight('#acc4ec',.15));
const sunlight=new T.DirectionalLight('#a1c8ff',1.55);sunlight.position.set(-15,12,5);sunlight.castShadow=true;sunlight.shadow.mapSize.set(2048,2048);Object.assign(sunlight.shadow.camera,{left:-18,right:18,top:18,bottom:-18,near:.5,far:55});sunlight.shadow.bias=-.0006;sunlight.shadow.normalBias=.026;sunlight.target.position.set(0,0,0);scene.add(sunlight,sunlight.target);
for(let [x,z] of [[0,8],[-8,4],[-7,-7],[0,-7],[7,-7],[8,4]]){let l=new T.PointLight('#ffddb3',20,11,2);l.position.set(x,3.45,z);scene.add(l)}
// Interior spotlights and illuminated trim establish a cinematic game-art treatment.
const cyan=new T.MeshStandardMaterial({color:'#29a8bd',emissive:'#26b9e1',emissiveIntensity:2.4,roughness:.35});
const warmGlow=new T.MeshStandardMaterial({color:'#dba14f',emissive:'#e59837',emissiveIntensity:2.4,roughness:.4});
const blueGlow=new T.MeshStandardMaterial({color:'#4176c7',emissive:'#3669d8',emissiveIntensity:2.0,roughness:.36});
const keyLight=new T.DirectionalLight('#ffe3bb',1.35);keyLight.position.set(5,4.1,8);keyLight.target.position.set(0,1,-1);scene.add(keyLight,keyLight.target);
for(let x of [-10.9,10.9]){box(group,x,.15,0,.06,.043,22.8,cyan,false);box(group,x,4.08,0,.055,.044,22.8,blueGlow,false)}
for(let z of [-9.8,2.1,9.4])box(group,0,4.11,z,23.4,.056,.065,blueGlow,false);
for(let i=0;i<18;i++)box(group,-5.25,.026,9-i*1.02,.06,.025,.42,warmGlow,false);
for(let i=0;i<17;i++)box(group,-7+i*.85,.026,-4.22,.44,.022,.055,cyan,false);
for(let i=0;i<11;i++)box(group,5.22,.026,-3.8+i*1.05,.055,.022,.42,cyan,false);
for(let i=0;i<12;i++)box(group,-11.68,1.15,-10+i*1.9,.13,.025,.90,blueGlow,false);
const actors=[],guideScreens=[],worldClips=[],referenceScreens=[];
function actor(p,id,x,z,angle=0){const a=buildActor(p,id,x,z,angle);actors[id]=a;return a}
function accent(p,w=2.6){box(p,0,.695,.49,w,.025,.025,cyan,false);box(p,0,.12,.49,w,.02,.025,warmGlow,false)}
function taskProp(p,x,z,color){const g=new T.Group();g.position.set(x,.89,z);p.add(g);box(g,0,.02,0,.36,.04,.25,black);box(g,0,.049,.002,.31,.021,.21,color);for(let k=0;k<3;k++)box(g,-.10+k*.1,.066,0,.057,.014,.09,cream);return g}

function rug(x,z,w,d,color){let p=new T.Mesh(new T.PlaneGeometry(w,d),mat(color,.96));p.rotation.x=-Math.PI/2;p.position.set(x,.014,z);p.receiveShadow=true;group.add(p);return p}
function plant(p,x,z,size=1){let po=new T.Group();po.position.set(x,0,z);po.scale.setScalar(size);p.add(po);cyl(po,0,.2,0,.26,.4,terra,.32);cyl(po,0,.41,0,.28,.025,mat('#463b28'));cyl(po,0,.74,0,.025,.7,oak);for(let i=0;i<9;i++){let ang=i*2.4;let leafObj=ball(po,Math.cos(ang)*(.20+(.1*i% .15)),.56+i*.077,Math.sin(ang)*.23,.16,.28,.075,i%2?leaf:leaf2);leafObj.rotation.set(.3,ang,.60*Math.cos(ang))}}
function chair(p,x,z,angle=0,color=fabric){let q=new T.Group();q.position.set(x,0,z);q.rotation.y=angle;p.add(q);cyl(q,0,.19,0,.062,.34,steel);box(q,0,.45,0,.58,.13,.54,color);box(q,0,.84,.255,.57,.69,.11,color);for(let a of [-1,1]){box(q,a*.34,.62,0,.05,.08,.37,black);box(q,a*.29,.54,.11,.04,.24,.05,steel)}for(let i=0;i<5;i++){let a=i*Math.PI*2/5;let leg=box(q,Math.sin(a)*.17,.088,Math.cos(a)*.17,.05,.05,.35,black);leg.rotation.y=a;cyl(q,Math.sin(a)*.31,.055,Math.cos(a)*.31,.054,.065,black)}return q}
function desk(p,w=2.7,d=.94){box(p,0,.81,0,w,.095,d,oakLight);box(p,0,.71,0,w-.13,.09,d-.12,black);for(let x of [-w/2+.13,w/2-.13]){box(p,x,.365,-d/2+.13,.07,.72,.07,black);box(p,x,.365,d/2-.13,.07,.72,.07,black);box(p,x,.19,0,.07,.06,d-.17,black)}box(p,0,.39,-d/2+.14,w-.28,.035,.055,steel)}
function mug(p,x,z){cyl(p,x,.92,z,.07,.18,cream);cyl(p,x,1.015,z,.056,.015,mat('#58422f'));let handle=new T.Mesh(new T.TorusGeometry(.052,.014,8,14),cream);handle.position.set(x+.08,.92,z);p.add(handle)}
const keyboard=texture(512,160,(c,w,h)=>{c.fillStyle='#25313b';c.fillRect(0,0,w,h);for(let y=0;y<5;y++)for(let x=0;x<14;x++){c.fillStyle='#657682';c.fillRect(11+x*35,8+y*28,29,22);c.fillStyle='#21313c';c.fillRect(12+x*35,9+y*28,27,18)}c.fillStyle='#71808e';c.fillRect(166,124,170,24)});
function accessories(p){box(p,0,.875,.25,.62,.025,.24,black);let k=panel(p,0,.89,.25,.60,.235,colorTex(keyboard.t,0));k.rotation.x=-Math.PI/2;ball(p,.48,.894,.25,.065,.032,.095,black);mug(p,-.96,.23);for(let i=0;i<3;i++){let b=box(p,-.62+i*.021,.873+i*.015,-.035,.32,.012,.23,paper);b.rotation.y=.1+i*.12}}
function textScreen(title,sub,kind='generic'){return texture(1024,576,(c,w,h)=>{c.fillStyle='#102638';c.fillRect(0,0,w,h);c.fillStyle='#1c3e52';c.fillRect(0,0,w,89);c.fillStyle='#f0bd72';c.font='bold 30px sans-serif';c.fillText(title.toUpperCase(),42,56);c.fillStyle='#b4cbd8';c.font='23px sans-serif';c.fillText(sub,42,131);if(kind==='story'){c.fillStyle='#eedfc0';c.fillRect(66,172,892,350);c.fillStyle='#485055';c.font='bold 27px sans-serif';c.fillText('THE CAT AND FISH',102,225);c.font='26px sans-serif';['A fish lives in a bowl.','Cat is hungry and eats the fish.','The family sends Cat outside.'].forEach((s,i)=>c.fillText(s,102,286+62*i));}else{c.fillStyle='#17374a';c.fillRect(44,177,940,320);for(let i=0;i<4;i++){c.fillStyle=['#71bba7','#f6ca80','#a4bde9','#d796ad'][i];c.fillRect(82,211+i*63,185+i*74,35);c.fillStyle='#9bb9c8';c.fillRect(390,219+i*63,445-i*47,17)}c.fillStyle='#90b5c2';c.font='22px sans-serif';c.fillText('PRODUCTION WORKSPACE',42,548)}})}
function monitor(p,x,z,w,h,tex,angle=0){let q=new T.Group();q.position.set(x,0,z);q.rotation.y=angle;p.add(q);box(q,0,1.5,0,w+.095,h+.095,.095,black);panel(q,0,1.5,.051,w,h,colorTex(tex,.55));box(q,0,1.07,-.015,.085,.45,.095,steel);box(q,0,.9,.005,.35,.039,.22,black);return q}
function plaque(p,txt,x,y,z,w=2.2,h=.36){const t=texture(768,128,(c)=>{c.fillStyle='#183242';c.fillRect(0,0,768,128);c.fillStyle='#d5a86b';c.fillRect(0,0,11,128);c.font='bold 42px sans-serif';c.fillStyle='#f2eadc';c.fillText(txt,31,81)});box(p,x,y,z,w,h,.045,black);panel(p,x,y,z+.027,w-.025,h-.025,colorTex(t.t,.18));if(y<3.15){let top=y+h/2,span=4.42-top;for(let side of [-1,1])box(p,x+side*w*.38,top+span/2,z,.026,span,.026,black)}}
function lowCabinet(p,x,z,w=1.4,h=.85){box(p,x,h/2,z,w,h,.55,oak);for(let i=0;i<3;i++){box(p,x,h*(i+.5)/3,z+.281,w-.06,h/3-.018,.035,oakLight);box(p,x,h*(i+.5)/3,z+.31,.26,.026,.05,black)}}
function lamp(p,x,z){cyl(p,x,.9,z,.12,.045,black);cyl(p,x,1.22,z,.025,.65,steel);let l=box(p,x+.12,1.55,z,.30,.14,.18,black);l.rotation.z=-.18;box(p,x+.13,1.465,z,.25,.025,.14,new T.MeshBasicMaterial({color:'#ffe2b6'}))}
function deskSign(p,txt){const tx=texture(640,160,c=>{c.fillStyle='#223a45';c.fillRect(0,0,640,160);c.fillStyle='#e7be7b';c.font='bold 40px sans-serif';c.fillText(txt,26,101)});box(p,0,.40,.49,1.9,.42,.045,black);panel(p,0,.4,.517,1.87,.39,colorTex(tx.t,.3))}
rug(0,8.55,5.8,4.7,'#344950');
const reception=cluster(0,6.95);desk(reception,3.45,1.02);box(reception,0,.39,.44,3.35,.75,.13,oak);deskSign(reception,'CODEBRONX  /  STUDIO');guideScreens[0]=textScreen('Studio mission','Today: Digital Storytelling');monitor(reception,-.65,-.17,1.10,.68,textScreen('CodeBronx','Production team online').t);monitor(reception,.76,-.15,1.12,.67,guideScreens[0].t);referenceScreens[0]=guideScreens[0];accessories(reception);plant(reception,2.2,.12,1.65);chair(reception,0,-1.00,Math.PI);plaque(reception,'PRODUCTION RECEPTION',0,2.78,-.31,3.18,.38);lamp(reception,1.38,-.22);accent(reception,3.2);actor(reception,0,-2.15,.32,.08);taskProp(reception,-1.17,.24,warmGlow);
plant(group,3.3,10.0,1.7);plant(group,-3.5,10.2,1.4);
// Story department side desk facing the central aisle.
rug(-8.9,6.1,3.8,4.0,'#6c5946');const story=cluster(-9.15,6.1,Math.PI/2);desk(story,3.2,1.1);guideScreens[1]=textScreen('Story desk','Select a moment','story');monitor(story,-.56,-.28,1.18,.69,guideScreens[1].t);referenceScreens[1]=textScreen('Narrative lab','Setting • action • dialogue');monitor(story,.78,-.27,.89,.65,referenceScreens[1].t);accessories(story);deskSign(story,'STORY DEPARTMENT');plaque(story,'THE STORY DEPARTMENT',0,2.7,-.43,3.1,.36);chair(story,.9,1.15);lowCabinet(story,-2.08,-.13,1.3);plant(story,1.9,-.05,1.24);lamp(story,-1.25,-.32);accent(story,2.9);actor(story,1,-1.92,.46,.10);taskProp(story,1.21,.25,cyan);
// Board with original graphic panels on a solid freestanding partition.
const board=cluster(-10.65,.10,Math.PI/2);box(board,0,1.74,0,5.85,3.45,.20,wall);box(board,0,1.88,.135,5.45,2.30,.12,oakLight);
const boardTex=texture(1536,640,(c,w,h)=>{c.fillStyle='#ede6d6';c.fillRect(0,0,w,h);c.fillStyle='#3c4e51';c.font='bold 44px sans-serif';c.fillText('CAT AND FISH  •  FIVE-SHOT STORYBOARD',40,68);c.font='26px sans-serif';c.fillText('Original PD: Day 2, slide 35',40,602)});
const boardImg=new Image();boardImg.src='assets/pd-visuals/storyboard-to-stage.webp';
function paintBoard(){let c=boardTex.ctx,w=boardTex.canvas.width,h=boardTex.canvas.height;c.fillStyle='#ede6d6';c.fillRect(0,0,w,h);c.fillStyle='#293d48';c.font='bold 40px sans-serif';c.fillText('CAT AND FISH  •  FIVE SHOTS',40,57);if(boardImg.complete&&boardImg.naturalWidth)c.drawImage(boardImg,30,91,w-60,490);c.font='23px sans-serif';c.fillText('Source: Digital Storytelling Day 2 • slide 35',40,614);boardTex.t.needsUpdate=true}boardImg.onload=paintBoard;if(boardImg.complete)paintBoard();
panel(board,0,1.88,.205,5.28,2.14,colorTex(boardTex.t,.22));/* The storyboard wall stays anchored to the original source. */plaque(board,'STORYBOARD WALL',0,3.25,.16,2.6,.32);box(board,0,.75,.28,5.0,.06,.26,oakLight);for(let i=0;i<8;i++)box(board,-1.5+i*.16,.8,.29,.1,.029,.04,[amber,steel,terra,leaf][i%4]);plant(board,2.8,.5,1.1);rug(-8.2,.1,3.4,5.3,'#4e5958');
actor(board,2,-2.95,.75,.15);
const boardFrames=[];
for(let i=0;i<5;i++){let p=new T.Group();p.position.set(-2.04+i*1.02,1.88,.235);board.add(p);for(let x of [-.48,.48])box(p,x,0,0,.024,1.46,.035,cyan,false);for(let y of [-.73,.73])box(p,0,y,0,.98,.026,.035,cyan,false);p.visible=false;boardFrames.push(p)}

// Three actual workstations.
const screenTextures=[];
const stage=window.studioStage;
function drawPreview(o,kind,state=stage.at("opening",0)){
 let c=o.ctx,w=o.canvas.width,h=o.canvas.height;c.fillStyle='#0c2030';c.fillRect(0,0,w,h);c.fillStyle='#25465a';c.fillRect(0,0,w,66);
 c.fillStyle='#f5cb82';c.font='bold 29px sans-serif';c.fillText(kind.toUpperCase(),25,43,w-270);c.fillStyle='#c5e0ec';c.font='21px sans-serif';c.fillText('CAT AND FISH',w-215,42);
 stage.draw(c,state,18,75,w-36,h-130);
 c.fillStyle='#a9dbe4';c.font='bold 22px sans-serif';c.fillText(state.caption,25,h-20,w-50);o.t.needsUpdate=true;
}

for(let i=0;i<3;i++){let x=-7+i*7;let room=['ANIMATION','QUALITY CONTROL','EDITING SUITE'][i]; let p=cluster(x,-7.95);rug(x,-6.2,4.3,4.1,i===1?'#66554c':'#304b58');desk(p,3.6,1.12);let prev=texture(1024,576,()=>{});drawPreview(prev,room);screenTextures.push(prev);monitor(p,-.82,-.21,1.46,.85,prev.t,-.04);referenceScreens[i+3]=textScreen(room,i===0?'Event • sequence • repeat':i===1?'Test • identify • repair':'Backdrop • scene • sound');monitor(p,.85,-.20,1.45,.85,referenceScreens[i+3].t,.04);accessories(p);deskSign(p,room);plaque(p,room,0,3.03,-.4,3.08,.39);chair(p,1.24,1.23);lowCabinet(p,-2.6,-.07,1.1);lamp(p,1.49,-.28);plant(p,2.05,.34,1.05);accent(p,3.3);actor(p,i+3,-2.08,.50,.12);taskProp(p,1.22,.27,i===1?warmGlow:cyan)}
// Backwall storage, studio posters and acoustic panels.
for(let x=-9;x<=9;x+=3){box(group,x,1.45,-11.44,2.55,2.5,.20,mat(x%2?'#2a3e48':'#3b4e53'));for(let k=0;k<8;k++){box(group,x-1.05+k*.3,2.45,-11.31,.13,.65,.08,oak)}}
for(let x of [-10.5,-3.5,3.5,10.5]){let shelf=cluster(x,-10.57);lowCabinet(shelf,0,0,1.9,.95);box(shelf,0,1.50,-.1,1.96,.055,.37,oakLight);for(let k=0;k<5;k++)box(shelf,-.75+k*.27,1.68,-.07,.19,.32,.26,[amber,cream,steel,terra,leaf][k]);plant(shelf,.85,.25,.7)}
// Screening theatre: actual seats, a screen and floor-level aisle.
rug(8.75,4.02,5.5,6.8,'#343d47');const theatre=cluster(11.3,4.0,-Math.PI/2);box(theatre,0,2.0,0,6.5,3.9,.18,black);const finalScreen=texture(1024,576,()=>{});drawPreview(finalScreen,'SCREENING ROOM',stage.at('story',.98));box(theatre,0,2.05,.15,5.55,3.16,.13,steel);panel(theatre,0,2.05,.225,5.40,3.02,colorTex(finalScreen.t,.65));/* Keep the theatre screen playing the story, not static reference art. */plaque(theatre,'SCREENING & EDUCATION',0,3.83,.17,3.8,.32);
for(let x of [8.0,9.55])for(let z of [2.3,4.05,5.8]){let p=cluster(x,z,-Math.PI/2);box(p,0,.44,0,.86,.27,.82,mat('#814b42'));box(p,0,.97,.36,.86,.92,.17,mat('#814b42'));for(let a of [-1,1])box(p,a*.44,.67,.01,.13,.17,.80,black);box(p,0,.20,0,.67,.25,.63,black)}
const portfolio=cluster(9.65,8.2,-Math.PI/2);desk(portfolio,2.7,.85);guideScreens[7]=textScreen('Classroom transfer','Plan • assess • adapt');monitor(portfolio,0,-.22,1.55,.85,guideScreens[7].t);referenceScreens[7]=guideScreens[7];accessories(portfolio);plaque(portfolio,'EDUCATION LAB',0,2.65,-.4,2.4,.34);chair(portfolio,.8,1.24);plant(group,10.9,9.9,1.5);accent(portfolio,2.4);actor(portfolio,7,1.52,.42,-.10);actor(theatre,6,-2.83,.82,.15);
plant(group,-10.7,-9.4,1.2);plant(group,10.65,-9.6,1.35);
// Department boundaries: frosted glass and framed blue/amber-lit acoustic wings.
const dividerGlass=new T.MeshPhysicalMaterial({color:'#52728c',roughness:.38,metalness:.12,transparent:true,opacity:.23,depthWrite:false,side:T.DoubleSide});
const acoustic=mat('#27374b',.98);
function partition(x,z,length,angle=0,glow=cyan,height=3.12){
 const p=cluster(x,z,angle);box(p,0,.39,0,length,.78,.20,wall);box(p,0,.77,0,length,.05,.22,glow,false);box(p,0,height-.13,0,length,.17,.13,black);
 for(let j=0;j<Math.ceil(length/1.45)+1;j++){let xx=-length/2+j*length/Math.ceil(length/1.45);box(p,xx,(height+.78)/2,0,.085,height-.78,.12,black)}
 for(let j=0;j<Math.ceil(length/1.45);j++){let span=length/Math.ceil(length/1.45);box(p,-length/2+(j+.5)*span,(height+.78)/2,0,span-.10,height-.95,.033,dividerGlass,false)}
 box(p,0,height+.04,0,length,.038,.048,glow,false);return p
}
partition(-3.93,6.7,3.45,Math.PI/2,warmGlow);
partition(-3.46,-9.2,3.95,Math.PI/2,cyan);
partition(3.48,-9.2,3.95,Math.PI/2,blueGlow);
partition(9.25,.75,4.6,0,blueGlow);
partition(9.35,7.35,4.4,0,warmGlow);
for(let x of [-3.45,3.45]){box(group,x,2.1,-6.9,.24,4.18,.23,black);box(group,x,1.25,-6.73,.055,1.68,.035,cyan,false)}
// Cinematic doorway overhead; the rail passes beneath the lintel, not through a wall.
const portal=cluster(-5.3,-3.3);for(let x of [-2.35,2.35]){box(portal,x,1.72,0,.18,3.44,.23,black);box(portal,x,-.02,0,.55,.10,.53,steel);box(portal,x,1.7,.13,.052,3.13,.023,cyan,false)}
box(portal,0,3.39,0,4.72,.23,.24,black);box(portal,0,3.27,.13,4.45,.04,.027,cyan,false);plaque(portal,'PRODUCTION FLOOR',0,3.36,.18,2.8,.30);
for(let i=0;i<12;i++){let z=1.06+i*.49;box(group,11.67,1.86,z,.13,3.3,.28,acoustic);box(group,11.53,1.86,z,.08,3.23,.09,oak)}
const posters=texture(1024,576,(c,w,h)=>{c.fillStyle='#18293f';c.fillRect(0,0,w,h);c.fillStyle='#87d2de';c.font='bold 46px sans-serif';c.fillText('PRODUCTION WORKFLOW',45,82);const entries=['STORY','STORYBOARD','ANIMATION','TEST','SHARE'];for(let i=0;i<5;i++){let x=45+i*190;c.fillStyle=['#3f8191','#ae8351','#6f90b3','#a77899','#437c71'][i];c.fillRect(x,152,168,285);c.fillStyle='#edf3f1';c.font='bold 23px sans-serif';c.fillText(entries[i],x+8,205);c.strokeStyle='#f3d695';c.lineWidth=8;c.beginPath();c.arc(x+84,304,45,0,Math.PI*2);c.stroke();c.fillStyle='#edf3f1';c.font='bold 35px sans-serif';c.fillText(String(i+1),x+74,316)}c.fillStyle='#b4cde1';c.font='24px sans-serif';c.fillText('A STORY BECOMES A PROGRAM',45,522)});
const entrance=cluster(5.1,11.43,Math.PI);box(entrance,0,2.06,0,3.38,1.95,.11,black);panel(entrance,0,2.06,.063,3.24,1.81,colorTex(posters.t,.3));
// Small practical lighting distinguishing work areas, without changing the rail.
for(let [x,z,color] of [[-8,6,'#e7b677'],[-8,0,'#ffc88f'],[-7,-7,'#54a8d5'],[0,-7,'#cf9adb'],[7,-7,'#669fca'],[9,4,'#d99a77']]){const l=new T.PointLight(color,10,6.8,2);l.position.set(x,2.6,z);scene.add(l)}
// Guided first-person positions and hotspots. Learners can rotate, but never translate the camera.
const shots=[
 {p:[-.50,1.68,10.65],l:[-.55,1.67,6.95],h:[.76,1.52,6.82],via:[[0,1.66,10.3]],name:'Briefing terminal'},
 {p:[-5.85,1.68,6.6],l:[-9.15,1.60,6.55],h:[-9.0,1.50,6.66],via:[[-5.2,1.66,9.2]],name:'Story script'},
 {p:[-5.85,1.68,.5],l:[-10.60,1.84,.45],h:[-10.42,1.95,.10],via:[],name:'Storyboard wall'},
 {p:[-7.55,1.68,-4.05],l:[-7.65,1.68,-7.95],h:[-7.82,1.5,-7.99],via:[],name:'Animation monitor'},
 {p:[-.55,1.68,-4.05],l:[-.65,1.68,-7.95],h:[-.82,1.50,-7.99],via:[],name:'Quality control monitor'},
 {p:[6.45,1.68,-4.05],l:[6.35,1.68,-7.95],h:[6.18,1.50,-7.99],via:[],name:'Editing monitor'},
 {p:[5.55,2.05,4.2],l:[10.9,2.25,4.0],h:[11.05,2.0,4.0],via:[[5.0,1.66,-1.0]],name:'Screening display'},
 {p:[5.95,1.68,8.02],l:[9.65,1.64,8.25],h:[9.51,1.50,8.20],via:[[5.2,1.66,7.48]],name:'Classroom transfer terminal'}
];
let speaking=false,mouthLevel=0,guideFraming=null;let ix=0,focused=false,flight=null,cinematic=null,pausedAt=0,entering=false,marker=document.getElementById('hotspot'),reduced=matchMedia('(prefers-reduced-motion: reduce)').matches,arrived=0;
const vec=a=>new T.Vector3(...a);
camera.position.copy(vec(shots[0].p));camera.lookAt(vec(shots[0].l));let look=vec(shots[0].l);
// Free look changes only the camera quaternion. The guided rail retains its position and target.
const experience=document.getElementById("experience"),lookSurface=document.getElementById("lookSurface"),lookReset=document.getElementById("lookReset"),sceneHint=document.getElementById("sceneHint");
const freeLook={available:false,away:false,dirty:false,pointer:null,x:0,y:0,yaw:0,pitch:0};
const lookEuler=new T.Euler(0,0,0,"YXZ");
function setLookAvailable(value){
 freeLook.available=value;lookSurface.hidden=!value;lookSurface.tabIndex=value?0:-1;lookReset.disabled=!value;
 if(value){lookReset.hidden=false;sceneHint.textContent="Drag or swipe to look around · Position locked"}
 if(!value){if(freeLook.pointer!==null&&lookSurface.hasPointerCapture(freeLook.pointer))lookSurface.releasePointerCapture(freeLook.pointer);freeLook.pointer=null;lookSurface.classList.remove("dragging");}
}
function resetLook(){
 if(freeLook.away){camera.lookAt(look);freeLook.dirty=true}
 freeLook.away=false;experience.dataset.looking="guide";lookReset.classList.remove("looking-away");
}
function prepareLook(){resetLook();setLookAvailable(false);lookReset.hidden=false;sceneHint.textContent="Camera moving · follow the studio team";}
function rotateLook(dx,dy){
 if(!freeLook.available||experience.dataset.phase!=="scene"||flight)return;
 if(!freeLook.away){lookEuler.setFromQuaternion(camera.quaternion,"YXZ");freeLook.yaw=lookEuler.y;freeLook.pitch=lookEuler.x;}
 freeLook.yaw=T.MathUtils.euclideanModulo(freeLook.yaw+dx+Math.PI,2*Math.PI)-Math.PI;
 freeLook.pitch=T.MathUtils.clamp(freeLook.pitch+dy,-Math.PI*65/180,Math.PI*65/180);
 camera.quaternion.setFromEuler(lookEuler.set(freeLook.pitch,freeLook.yaw,0,"YXZ"));
 freeLook.away=true;freeLook.dirty=true;experience.dataset.looking="around";lookReset.classList.add("looking-away");
}
lookSurface.addEventListener("pointerdown",e=>{
 if(!freeLook.available||freeLook.pointer!==null||e.button!==0)return;
 freeLook.pointer=e.pointerId;freeLook.x=e.clientX;freeLook.y=e.clientY;lookSurface.setPointerCapture(e.pointerId);lookSurface.classList.add("dragging");lookSurface.focus({preventScroll:true});e.preventDefault();
});
lookSurface.addEventListener("pointermove",e=>{
 if(freeLook.pointer!==e.pointerId)return;
 const dx=e.clientX-freeLook.x,dy=e.clientY-freeLook.y;
 freeLook.x=e.clientX;freeLook.y=e.clientY;
 if(dx||dy)rotateLook(dx*.005,dy*.005);
});
function endLookPointer(e){if(freeLook.pointer===e.pointerId){freeLook.pointer=null;lookSurface.classList.remove("dragging")}}
for(const name of ["pointerup","pointercancel","lostpointercapture"])lookSurface.addEventListener(name,endLookPointer);
lookSurface.addEventListener("keydown",e=>{
 const directions={ArrowLeft:[.12,0],ArrowRight:[-.12,0],ArrowUp:[0,.10],ArrowDown:[0,-.10]};
 if(directions[e.key]){e.preventDefault();rotateLook(...directions[e.key]);}
 else if(e.key==="Home"||e.key==="Escape"){e.preventDefault();resetLook();}
});
lookReset.addEventListener("click",resetLook);
function updateSize(){let r=container.getBoundingClientRect();let w=Math.max(1,r.width),h=Math.max(1,r.height);renderer.setSize(w,h,false);camera.aspect=w/h;camera.fov=w/h<.85?76:64;camera.updateProjectionMatrix();if(guideFraming){applyGuideFraming(guideFraming.id,freeLook.away||!!flight)}freeLook.dirty=true}
new ResizeObserver(updateSize).observe(container);updateSize();
function introPose(){resetLook();setLookAvailable(false);lookReset.hidden=true;clearGuideFraming();entering=true;camera.position.set(3.2,1.68,10.78);look.set(-.6,1.62,6.85);camera.lookAt(look);flight=null}
function go(id,focus=false,instant=false){resetLook();setLookAvailable(false);lookReset.hidden=true;if(experience.dataset.phase==="scene")sceneHint.textContent="Camera moving · follow the studio team";clearGuideFraming();id=Math.max(0,Math.min(7,id));let shot=shots[id],dest=vec(shot.p),target=vec(shot.l);let was=ix;ix=id;focused=focus;
 if(focus){let direction=target.clone().sub(dest).normalize();dest.addScaledVector(direction,Math.min(1.03,dest.distanceTo(target)*.24));if(container.clientWidth/container.clientHeight<.85)target.y-=.55}
 if(instant||reduced){camera.position.copy(dest);look.copy(target);camera.lookAt(look);flight=null;arrived=performance.now();return 0}
 const points=[camera.position.clone()];let introTravel=entering;entering=false;
 if(id!==was&&!focus){if(id===was+1)shot.via.forEach(a=>points.push(vec(a)));else{const mid=V(0,1.66,2.0);points.push(V(camera.position.x,1.66,2.0),mid,V(dest.x,1.66,2.0))}}
 points.push(dest);
 const curve=new T.CatmullRomCurve3(points,false,'centripetal');
 flight={start:performance.now(),length:introTravel?1850:focus||id===was?850:2100+Math.min(1350,curve.getLength()*65),curve,from:look.clone(),to:target};return flight.length;
}
function screenGuide(o,title,subtitle,items,idx){if(!o)return;let c=o.ctx,w=o.canvas.width,h=o.canvas.height;c.fillStyle='#102338';c.fillRect(0,0,w,h);c.fillStyle='#294b62';c.fillRect(0,0,w,88);c.fillStyle='#f2b967';c.font='bold 32px sans-serif';c.fillText(title.toUpperCase(),36,55);c.fillStyle='#c1dfeb';c.font='25px sans-serif';c.fillText(subtitle,36,133);for(let j=0;j<items.length;j++){let y=175+j*88;c.fillStyle=j===idx?'#217f8b':'#1f3f54';c.fillRect(36,y,w-72,68);c.fillStyle=j===idx?'#ffe2a7':'#c8dae3';c.font='bold 28px sans-serif';c.fillText((j+1)+'  '+items[j],58,y+43)}o.t.needsUpdate=true}

// Reserve an unobstructed cinematic guide region above the dialogue and beside the source reference.
function clearGuideFraming(){guideFraming=null;camera.clearViewOffset();camera.updateProjectionMatrix()}
function guideSafeArea(){
 const base=container.getBoundingClientRect(),w=base.width,h=base.height;
 const hdr=document.querySelector(".hud").getBoundingClientRect(),mission=document.querySelector(".mission-hud").getBoundingClientRect(),dialogue=document.getElementById("dialogue").getBoundingClientRect(),ref=document.getElementById("visualReference");
 let left=16,right=w-16,top=Math.max(hdr.bottom-base.top+12,mission.bottom-base.top+8),bottom=Math.min(h-20,dialogue.top-base.top-14);
 // Main reference monitor uses the opposite side for the screening room.
 if(!ref.hidden){const rr=ref.getBoundingClientRect();if(rr.left-base.left>w*.30)right=Math.min(right,rr.left-base.left-15);else left=Math.max(left,rr.right-base.left+15)}
 if(bottom-top<100){top=Math.max(hdr.bottom-base.top+7,12);bottom=Math.max(top+75,bottom)}
 if(right-left<100){left=12;right=w-12}
 return {w,h,left,right,top,bottom}
}
function applyGuideFraming(id,move=true){
 const a=actors[id];if(!a)return null;
 const area=guideSafeArea(),{w,h,left,right,top,bottom}=area;
 const center=a.root.getWorldPosition(new T.Vector3());
 const facing=new T.Vector3(0,0,1).applyQuaternion(a.root.getWorldQuaternion(new T.Quaternion())).setY(0).normalize();
 // Frame the full guide when space allows; prioritize the head and gestures in shorter viewports.
 const height=Math.max(75,bottom-top),width=Math.max(80,right-left);
 const halfTan=Math.tan(camera.fov*Math.PI/360);
 const distance=Math.max(2.05,Math.min(4.45,Math.max(2.12*h/(2*halfTan*height*.92),1.18*h/(2*halfTan*width*.84))));
 const target=center.clone().setY(Math.max(1.03,2.03-halfTan*distance*height/h*.91));
 const lateral=new T.Vector3(facing.z,0,-facing.x);
 const dest=center.clone().addScaledVector(facing,distance).addScaledVector(lateral,.18);dest.y=1.54;dest.x=Math.max(-11.45,Math.min(11.45,dest.x));dest.z=Math.max(-11.1,Math.min(11.1,dest.z));
 // Off-axis composition keeps the actor centered in visible space, not under the HUD.
 camera.setViewOffset(w,h,w/2-(left+right)/2,h/2-(top+bottom)/2,w,h);
 camera.updateProjectionMatrix();
 guideFraming={id,dest,target};
 if(!move){camera.position.copy(dest);look.copy(target);camera.lookAt(look)}
 return {dest,target}
}
function playBeat(id,beat,duration,track=""){
 prepareLook();
 cinematic={id,beat,start:performance.now(),duration:Math.max(1,duration),track,last:-1};pausedAt=0;
 const pose=applyGuideFraming(id);
 const dest=pose?.dest||vec(shots[id].p),target=pose?.target||vec(shots[id].l);
 let curve=new T.CatmullRomCurve3([camera.position.clone(),dest],false,'centripetal');flight=reduced?null:{start:performance.now(),length:Math.min(950,duration*.16),curve,from:look.clone(),to:target};
 if(reduced){camera.position.copy(dest);look.copy(target);camera.lookAt(look);setLookAvailable(true);freeLook.dirty=true}
}
const dialogueResize=new ResizeObserver(()=>{if(guideFraming&&!flight&&document.getElementById("experience").dataset.phase==="scene"){applyGuideFraming(guideFraming.id,freeLook.away);freeLook.dirty=true}});
dialogueResize.observe(document.getElementById("dialogue"));dialogueResize.observe(document.getElementById("visualReference"));
function stopScene(){resetLook();setLookAvailable(false);lookReset.hidden=true;cinematic=null;pausedAt=0;boardFrames.forEach(f=>f.visible=false)}
const originalScreens=new Map();let activeReference=null;
function drawReference(){
 if(!activeReference)return;const {id,img,title,source}=activeReference,o=referenceScreens[id];if(!o||!img.complete||!img.naturalWidth)return;
 const {ctx:c,canvas}=o,w=canvas.width,h=canvas.height;
 c.fillStyle="#102638";c.fillRect(0,0,w,h);c.fillStyle="#8ce1eb";c.font="bold 25px sans-serif";c.fillText(title,24,35,w-48);
 c.fillStyle="#e6edf0";c.fillRect(18,50,w-36,h-91);
 const scale=Math.min((w-44)/img.naturalWidth,(h-99)/img.naturalHeight),iw=scale*img.naturalWidth,ih=scale*img.naturalHeight;
 c.drawImage(img,(w-iw)/2,54+(h-99-ih)/2,iw,ih);c.fillStyle="#b9cedc";c.font="19px sans-serif";c.fillText(source,22,h-12,w-44);o.t.needsUpdate=true;
}
function clearReference(){if(activeReference){const o=referenceScreens[activeReference.id],saved=originalScreens.get(activeReference.id);if(o&&saved){o.ctx.putImageData(saved,0,0);o.t.needsUpdate=true}}activeReference=null;originalScreens.clear()}
function setReference(id,img,title,source){
 if(activeReference&&activeReference.id!==id)clearReference();
 const o=referenceScreens[id];if(!o)return;if(!originalScreens.has(id))originalScreens.set(id,o.ctx.getImageData(0,0,o.canvas.width,o.canvas.height));
 activeReference={id,img,title,source};if(img.complete)drawReference();else img.addEventListener("load",()=>{if(activeReference?.img===img)drawReference()},{once:true});
}
function cinematicTick(tm){
 const c=cinematic;if(!c)return;const q=Math.max(0,Math.min(1,(tm-c.start)/c.duration)),n=Math.min(4,Math.floor(q*5));
 if(c.id===2)boardFrames.forEach((f,i)=>f.visible=c.beat===1?i===n:c.beat===2?i<=n:false);
 if(tm-c.last<115&&q<1)return;c.last=tm;
 let state=stage.at(c.track||"opening",q);
 if(c.id===0){screenGuide(guideScreens[0],"Production assignment","From narrative to digital story",["Read & select a small moment","Plan five shots","Program, test, assess"],Math.min(2,Math.floor(q*3)))}
 if(c.id===1)screenGuide(guideScreens[1],"Story producer","Select the ending",["Cat sees the fish","Cat eats the fish","Family sends Cat outside"],Math.min(2,Math.floor(q*3)));
 if(c.id>=3&&c.id<=5)drawPreview(screenTextures[c.id-3],["ANIMATION WORKSTATION","QUALITY CONTROL","EDITING SUITE"][c.id-3],state);
 if(c.id===6)drawPreview(finalScreen,"SCREENING ROOM",stage.at(c.track||"story",q));
 if(c.id===7)screenGuide(guideScreens[7],"Classroom transfer","Apply the workflow",["Define a content objective","Plan computing evidence","Choose learner supports"],Math.min(2,Math.floor(q*3)));
 drawReference();
}
function finishBeat(){if(cinematic){cinematicTick(cinematic.start+cinematic.duration);cinematic=null;}}

function setPaused(value){const now=performance.now();if(value&&!pausedAt)pausedAt=now;else if(!value&&pausedAt){const delta=now-pausedAt;if(flight)flight.start+=delta;if(cinematic)cinematic.start+=delta;pausedAt=0}}
const proj=new T.Vector3();
let last=0;
function frame(tm){
 requestAnimationFrame(frame);
 if(pausedAt){if(freeLook.dirty){renderer.render(scene,camera);freeLook.dirty=false}return}if(!freeLook.dirty&&!flight&&!cinematic&&tm-last<90)return;if(!freeLook.dirty&&!flight&&cinematic&&tm-last<42)return;last=tm;
 cinematicTick(tm);for(let j=0;j<actors.length;j++)actors[j]?.update(tm/1000,!!cinematic&&cinematic.id===j,cinematic?.beat||0,!!cinematic&&speaking,cinematic?Math.min(1,(tm-cinematic.start)/cinematic.duration):1,mouthLevel);
 if(flight){let q=Math.min(1,(tm-flight.start)/flight.length),ease=q<.5?2*q*q:1-Math.pow(-2*q+2,2)/2;camera.position.copy(flight.curve.getPoint(ease));look.copy(flight.from).lerp(flight.to,ease);camera.lookAt(look);if(q===1){flight=null;arrived=tm;if(guideFraming&&experience.dataset.phase==="scene")setLookAvailable(true)}}
 renderer.render(scene,camera);freeLook.dirty=false;
 if(marker){
 const active=focused&&!flight&&document.getElementById('experience').dataset.phase==='work'&&(ix===3||ix===4||ix===5);
 const btn=document.getElementById('run');let r=container.getBoundingClientRect();proj.copy(vec(shots[ix].h)).project(camera);let x=(proj.x*.5+.5)*r.width,y=(-proj.y*.5+.5)*r.height;
 const vis=active&&btn&&!btn.disabled&&proj.z<1&&x>35&&x<r.width-35&&y>65&&y<r.height-130;
 marker.hidden=!active;marker.style.left=Math.min(r.width-75,Math.max(75,x))+'px';marker.style.top=Math.min(r.height-125,Math.max(75,y))+'px';marker.classList.toggle('visible',!!vis);
 if(active&&btn){document.getElementById('hotlabel').textContent=btn.textContent;marker.setAttribute('aria-label',btn.textContent+' on studio monitor')}
 }

}
renderer.shadowMap.needsUpdate=true;requestAnimationFrame(frame);
window.studioWorld={go,introPose,playBeat,finishBeat,stopScene,setPaused,setVoicing(value){speaking=value;if(!value)mouthLevel=0},setMouth(value){mouthLevel=value},
 showStage:(station,state)=>{if(station>=3&&station<=5)drawPreview(screenTextures[station-3],['ANIMATION WORKSTATION','QUALITY CONTROL','EDITING SUITE'][station-3],state);else if(station===6)drawPreview(finalScreen,'SCREENING ROOM',state)},
 setReduced:(value)=>{reduced=value;if(value){if(guideFraming){flight=null;applyGuideFraming(guideFraming.id,freeLook.away);if(experience.dataset.phase==="scene")setLookAvailable(true);freeLook.dirty=true}else go(ix,focused,true)}},setReference,clearReference,available:true};
container.dataset.ready='true';
window.dispatchEvent(new Event('studio-world-ready'));
