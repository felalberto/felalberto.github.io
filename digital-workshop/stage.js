/* Classroom demonstrations use extracts of the original source PD artwork.
   A guided timeline is not a full Scratch virtual machine. */
(()=>{
 const base="assets/pd-visuals/cat-fish/";
 const frames={};
 const shotNames=["opening","hungry","empty","delicious","shot-4","shot-5","hungry-empty","full","outdoors","exit-99","exit-102","exit-104","exit-106","exit-108"];
 for(const name of shotNames){let img=new Image();img.src=window.WORKSHOP_ASSETS?.[base+name+".webp"]||base+name+".webp";frames[name]=img}
 const F=(frame,caption,ms=1250,bubble="")=>({frame,caption,ms,bubble});
 const full=F("opening","Shot 1 · Cat and full fishbowl");
 const hungry=F("hungry","Shot 2 · Cat says it is hungry",1700);
 const empty=F("empty","Shot 3 · Fishbowl switches to empty");
 const yum=F("delicious","Cat speaks after the costume switch",1500);
 const family=F("shot-4","Shot 4 · Family member enters and speaks",1900);
 const exit=F("shot-5","Shot 5 · Cat leaves the room",1600);
 const glide=[99,102,104,106,108].map(n=>F("exit-"+n,"Cat glides out of the room",200));
 const tracks={
  story:[full,hungry,empty,yum,family,...glide,exit], opening:[full],
  hungry:[full,hungry], "opening-hungry":[full,hungry],
  eat:[full,hungry,empty,yum], ending:[empty,yum,family,...glide,exit],
  bugReset:[F("full","Take A · Starts full"),F("empty","Take A · Ends empty"),F("empty","Take B · BUG: starts empty",1800),F("hungry-empty","Take B · Cat is hungry but fish is already gone",1600)],
  fixedReset:[F("full","Take A · Green flag resets to Fishbowl-a"),F("empty","Take A · Ends empty"),F("full","Take B · Green flag resets to Fishbowl-a"),F("empty","Take B · Ends empty")],
  bugTiming:[full,F("hungry-empty","BUG: the bowl switches before Cat finishes speaking",2000)],
  fixedTiming:[full,hungry,empty,yum],
  bugCat:[full,hungry,F("opening","BUG: Cat speaks before the fishbowl changes",2200,"Mmmm, delicious!"),empty],
  fixedCat:[hungry,empty,yum,family,...glide,exit],
  outdoor:[F("outdoors","Day 3 · Original outdoor backdrop example",1800)],
  extension:[exit,F("outdoors","Proposed extension · a new outdoor scene",2200)]
 };
 function at(track,progress){let a=tracks[track]||tracks.opening, total=a.reduce((x,s)=>x+s.ms,0),t=Math.min(total-1,Math.max(0,progress*total));for(const s of a){if(t<s.ms)return s;t-=s.ms}return a.at(-1)}
 function draw(ctx,state,x,y,w,h){
  const im=frames[state.frame]||frames.opening;ctx.fillStyle="#192a38";ctx.fillRect(x,y,w,h);
  if(im.complete&&im.naturalWidth){let r=Math.min(w/im.naturalWidth,h/im.naturalHeight),iw=im.naturalWidth*r,ih=im.naturalHeight*r;ctx.drawImage(im,x+(w-iw)/2,y+(h-ih)/2,iw,ih)}
  if(state.bubble){const bw=w*.42,bh=h*.13,bx=x+w*.23,by=y+h*.53;ctx.fillStyle="#fff";ctx.beginPath();ctx.roundRect(bx,by,bw,bh,Math.min(12,bh/4));ctx.fill();ctx.fillStyle="#20242a";ctx.font="bold "+Math.max(11,h*.047)+"px sans-serif";ctx.fillText(state.bubble,bx+8,by+bh*.68,bw-16)}
 }
 window.studioStage={frames,tracks,at,draw,base};
})();
