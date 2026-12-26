const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const html=fs.readFileSync(path.join(__dirname,'index.html'),'utf8');
const context2d=new Proxy({}, {get:(target,key)=>target[key]??(()=>{}),set:(target,key,v)=>(target[key]=v,true)});
class Element{
 constructor(){this.children=[];this.hidden=false;this.attrs={};this.dataset={};this.style={};this.classList={toggle(){}};}
 append(...nodes){this.children.push(...nodes)}
 appendChild(node){this.children.push(node)}
 addEventListener(){}
 setAttribute(k,v){this.attrs[k]=v}
 removeAttribute(k){delete this.attrs[k]}
 getContext(){return context2d}
}
const elements={};const context=vm.createContext({document:{getElementById:id=>elements[id]??(elements[id]=new Element()),createElement:()=>new Element()},window:{addEventListener(){}},ResizeObserver:class{observe(){}},matchMedia:()=>({matches:false})});
const run=s=>vm.runInContext(s,context);
run(html.split('<script>')[1].split('</script>')[0]);
assert.equal(run('units.length'),9);
assert.equal(run('units.filter(u=>u.route).length'),1);
assert.equal(run('units.find(u=>u.route).id'),3);
assert.equal(elements.map.children.length,9);
assert.equal(elements.play.attrs.href,'../pizza-unit/');
for(let id=1;id<=9;id++){
 run('selectUnit('+id+')');
 assert.equal(elements.play.hidden,id!==3);
 assert.equal(elements.lockedNote.hidden,id===3);
 assert.equal(elements.stationsWrap.hidden,id!==3);
 assert.equal(elements.play.attrs.href,id===3?'../pizza-unit/':undefined);
 assert.equal(elements.map.children[id-1].attrs['aria-pressed'],'true');
 assert.equal(elements.map.children.filter(b=>b.attrs['aria-pressed']==='true').length,1);
}
assert.ok(fs.readFileSync(path.join(__dirname,'../3d/index.html'),'utf8').includes('id="worldMapLink" href="../world/"'));
console.log('PASS: nine curriculum nodes, exactly one playable route, all eight locked previews blocked, selected-unit controls and reciprocal pizza link.');
