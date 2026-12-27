import * as T from './vendor/three.module.js';
const gSphere=new T.SphereGeometry(1,18,14),gCap=new T.CapsuleGeometry(1,1,5,12),gBox=new T.BoxGeometry(1,1,1);
const material=(color,roughness=.77,metalness=0)=>new T.MeshStandardMaterial({color,roughness,metalness});
const sole=material('#151c29'),white=material('#f5efe7'),dark=material('#171b24'),iris=material('#3d2d26'),badgeMaterial=material('#e9b867',.45,.25);
function mesh(p,geo,m,x,y,z,sx,sy,sz){const o=new T.Mesh(geo,m);o.position.set(x,y,z);o.scale.set(sx,sy,sz);o.castShadow=true;o.receiveShadow=true;p.add(o);return o}
const ell=(p,m,x,y,z,sx,sy,sz)=>mesh(p,gSphere,m,x,y,z,sx,sy,sz);
function capsule(p,m,x,y,z,sx,sy,sz){return mesh(p,gCap,m,x,y,z,sx,sy,sz)}
const box=(p,m,x,y,z,sx,sy,sz)=>mesh(p,gBox,m,x,y,z,sx,sy,sz);
function pivot(p,x,y,z){let g=new T.Group();g.position.set(x,y,z);p.add(g);return g}
const people=[
  {skin:'#a96c48',hair:'#302426',top:'#816059',pants:'#293b49',style:'short',name:'Mateo',role:'Studio director'},
  {skin:'#925533',hair:'#251c29',top:'#a96855',pants:'#32334b',style:'curls',name:'Imani',role:'Story producer'},
  {skin:'#d4ae86',hair:'#332923',top:'#416c78',pants:'#37465c',style:'bun',name:'Avery',role:'Storyboard artist'},
  {skin:'#795339',hair:'#1f1e27',top:'#426d62',pants:'#343950',style:'short',name:'Kai',role:'Lead animator'},
  {skin:'#bb815b',hair:'#252022',top:'#675c86',pants:'#293a48',style:'curls',name:'Sofia',role:'Quality control lead'},
  {skin:'#c58d68',hair:'#6a4936',top:'#7a5c46',pants:'#314b58',style:'short',name:'Jules',role:'Production editor'},
  {skin:'#8f573e',hair:'#1c2530',top:'#546b91',pants:'#30334a',style:'bun',name:'Dara',role:'Education specialist'},
  {skin:'#a96c48',hair:'#302426',top:'#816059',pants:'#293b49',style:'short',name:'Mateo',role:'Studio director'}
];
export function buildActor(parent,id,x,z,angle=0){
 const a=people[id],root=pivot(parent,x,0,z);root.rotation.y=angle;
 const skin=material(a.skin),hair=material(a.hair,.92),shirt=material(a.top,.85),pants=material(a.pants,.89),lip=material('#815648'),seam=material('#243442'),shoe=material('#384d55',.55);
 const body=pivot(root,0,.97,0),head=pivot(root,0,1.65,0),legs=[];
 // Smooth stylized game character with articulated hands and expressive eyes.
 ell(body,shirt,0,.26,0,.268,.345,.16);
 ell(body,shirt,0,.08,0,.231,.13,.15);
 ell(body,white,0,.45,.11,.103,.065,.045);
 ell(root,skin,0,1.47,0,.085,.11,.076);
 box(body,seam,0,-.02,.03,.39,.052,.245);
 box(body,badgeMaterial,.15,.265,.161,.09,.115,.018);
 box(body,dark,.15,.282,.174,.058,.022,.006);
 for(let side of [-1,1]){
   const leg=pivot(root,side*.12,.94,0);legs.push({leg,side});
   capsule(leg,pants,0,-.24,0,.115,.185,.12);
   capsule(leg,pants,0,-.60,.014,.090,.176,.09);
   ell(leg,shoe,0,-.82,.08,.116,.078,.18);
   ell(leg,sole,0,-.855,.1,.121,.031,.184);
 }
 ell(head,skin,0,0,0,.19,.236,.174);
 ell(head,skin,0,-.104,.017,.161,.121,.147);
 for(let side of [-1,1]){
   ell(head,skin,side*.177,-.015,-.005,.047,.075,.04);
   ell(head,white,side*.072,.033,.15,.052,.037,.024);
   ell(head,iris,side*.072,.03,.171,.024,.028,.012);
   ell(head,dark,side*.072,.03,.18,.013,.018,.007);
   ell(head,white,side*.066,.045,.185,.007,.009,.003);
   let brow=ell(head,hair,side*.073,.091,.149,.055,.012,.012);brow.rotation.z=side*.09;
 }
 ell(head,skin,0,-.025,.169,.029,.045,.033);
 const mouth=ell(head,lip,0,-.098,.174,.051,.015,.011);
 const smile=ell(head,white,0,-.097,.180,.033,.005,.006); 
 // Hair is actual sculpted geometry rather than a billboard.
 ell(head,hair,0,.13,-.054,.197,.165,.166);
 if(a.style==='curls'){for(let j=0;j<16;j++){let t=j*Math.PI*2/16;let c=ell(head,hair,.153*Math.cos(t),.14+.06*Math.sin(t*2),-.057+.11*Math.sin(t),.082,.085,.084);c.rotation.z=t}for(let side of [-1,1])for(let j=0;j<4;j++)ell(head,hair,side*.156,.07-j*.072,-.065,.084,.083,.088)}
 else if(a.style==='bun'){ell(head,hair,0,.262,-.063,.12,.107,.105);ell(head,hair,-.035,.158,.06,.17,.055,.11);ell(head,hair,.175,.02,-.08,.047,.115,.068)}
 else {ell(head,hair,-.055,.176,.027,.154,.087,.137);ell(head,hair,-.163,.012,-.045,.048,.112,.107);ell(head,hair,.165,.013,-.049,.042,.10,.104)}
 const arms=[];
 for(let side of [-1,1]){
   const arm=pivot(body,side*.24,.37,0);
   ell(arm,shirt,0,-.025,0,.103,.111,.108);
   capsule(arm,shirt,0,-.15,0,.083,.105,.085);
   const elbow=pivot(arm,0,-.27,0);
   capsule(elbow,skin,0,-.13,.003,.064,.091,.066);
   ell(elbow,skin,0,-.257,.018,.068,.092,.059);
   ell(elbow,skin,-side*.06,-.243,.032,.024,.048,.034);
   arms.push({arm,elbow,side});
 }
 // Small independent motions on idle, and expressive gesture during a scripted scene.
 return {root,body,head,mouth,smile,arms,name:a.name,role:a.role,
 update(t,active,beat=0,speaking=false,q=0,mouthLevel=0){
   const f=active?1:0, walk=active&&beat===0&&q<.19, k=walk?Math.min(1,q/.19):1, ease=k*k*(3-2*k), stride=walk?Math.sin(t*11)*.31:0;
   root.position.x=x-(1-ease)*.68;root.position.z=z+(1-ease)*.36;root.rotation.y=angle+(walk?.85*(1-ease):active&&beat===1?.37:0); 
   const breathe=Math.sin(t*1.9+id)*.007+(walk?.021*Math.abs(Math.sin(t*11)):0);body.position.y=.97+breathe;head.position.y=1.65+breathe;
   for(const {leg,side} of legs)leg.rotation.x=side*stride;

   head.rotation.y=f*(.09*Math.sin(t*.84)+(beat===1?.19:.05));head.rotation.x=f*.07*Math.sin(t*2.4);head.rotation.z=.025*Math.sin(t*1.25+id);
   mouth.scale.y=.014*(active&&speaking?(.75+2.2*mouthLevel):1);smile.visible=!(active&&speaking&&mouthLevel>.16);
   for(const {arm,elbow,side} of arms){const gesture=f*(.52+.25*Math.sin(t*2+side));arm.rotation.z=side*(.11+(side===1?gesture:gesture*.37));arm.rotation.x=-f*(.34+(side===1?.15:.08)*Math.sin(t*1.8));elbow.rotation.x=-f*(.8+.36*Math.sin(t*2+side));arm.rotation.y=f*.18*side;if(walk){arm.rotation.x=-side*stride;arm.rotation.z=side*.09;elbow.rotation.x=-.17}if(active&&beat===1&&side===1){arm.rotation.z=1.10+.10*Math.sin(t*1.7);arm.rotation.x=-.33;elbow.rotation.x=-.26}}
 }
 };
}
