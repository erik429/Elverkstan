const fs=require('fs'),assert=require('node:assert/strict'), THREE={...require('./dist/three.js'),WebGLRenderer:class{setSize(){}setPixelRatio(){}shadowMap={};render(scene){scene.updateMatrixWorld();scene.traverse(o=>{if(o.geometry){o.geometry.computeBoundingSphere();assert(Number.isFinite(o.geometry.boundingSphere.radius))}})}}}
const window={},innerWidth=1200,devicePixelRatio=1,ResizeObserver=class{observe(){}}
const stub={style:{},clientWidth:1160,clientHeight:690,prepend(){},close(){},getBoundingClientRect(){return {left:0,top:0}},setPointerCapture(){},getContext(){return {fillText(){}}},classList:{toggle(){},add(){},remove(){}}}
const document={getElementById:()=>stub,querySelectorAll:()=>[],createElement:()=>stub}
eval(['switches','circuit','scene','panel','lab','wiring','instruments','app'].map(n=>fs.readFileSync('dist/'+n+'.js','utf8')).join('\n')+`
boot();demo();let orig=structuredClone(s)
init();for(let t of ['main','rcd','fuse','bar','earth','wag3','wag3','wag3','wag2'])add(t)
tool('cable');route=orig.parts.at(-1).pts.slice(0,-1);releaseCable(orig.parts.at(-1).pts.at(-1));act('peel',0);act('peel',1)
let tap=k=>{let [x,y]=ports[k];let a=find(x+160,y);assert.equal(a.h.k,k);clickAt(a)}
for(let w of orig.wires){
 tool('wire');col=w.c
 for(let k of [w.a,w.b]){let [id,i]=k.split('.');if(get(+id).t=='wag'){sel=+id;act('lever',+i)}}
 let root=[w.a,w.b].find(coreRoot)
 if(root){
 let lead=s.wires.find(l=>l.a==root),k=w.a==root?w.b:w.a
 let h={k,p:get(+k.split('.')[0])}
 assert(!lead.bBare);placeEnd(lead,'b',{h});assert(lead.bPoint)
 tool('strip');clickAt({h:{side:'b',id:lead.id}})
 assert(lead.bBare);placeEnd(lead,'b',{h});assert.equal(lead.b,k)
 }else{
 tap(w.a);for(let pt of w.pts)clickAt({pt});tap(w.b);assert.equal(end,w.b)
 commitLead()
 }
 for(let k of [w.a,w.b]){let [id,i]=k.split('.');if(get(+id).t=='wag'){sel=+id;act('lever',+i)}}
}
assert.equal(s.wires.length,21)
tool('move');for(let id of [5,6,7]){sel=id;act('toggle')}
energize();assert(net.U('3.0','3.1')>220);assert(net.U('4.0','4.1')<1)
sel=2;act('toggle');assert(net.U('4.0','4.1')>220)
console.log('manual build OK',net.U('4.0','4.1'),net.I(get(4)))
let saved=structuredClone(orig);saved.live=true;saved.parts[2].on=true
for(let t of ['PE','N','lever','earth fault','overload','short']){
 s=structuredClone(saved)
 if(t=='PE')s.wires[17].fixed=false
 if(t=='N')s.wires[10].fixed=false
 if(t=='lever')get(10).open[0]=true
 if(t=='earth fault')s.wires[15].a='12.1'
 if(t=='overload')get(3).watts=2400
 if(t=='short')s.wires.push({...s.wires[1],a:'3.0',b:'3.1'})
 net=solve(s)
 if(t=='PE')assert(!net.path('0.2','4.2',true)&&net.U('4.0','4.1')>220)
 if(t=='N'||t=='lever')assert(!(net.U('4.0','4.1')>100))
 if(t=='earth fault')assert(get(6).trip)
 if(t=='overload'||t=='short')assert(get(7).trip)
 console.log(t,'OK')
}
for(let t of ['loop','stairs','cross','crown','dim1','dim2','rel2']){
 sample(t);energize()
 let lamps=s.parts.filter(p=>p.t=='lamp'),switches=s.parts.filter(p=>rocker(p.t)),d=s.parts.find(p=>smart(p.t))
 let lit=i=>net.U(lamps[i].id+'.0',lamps[i].id+'.1')>150
 let press=(p,i=0)=>{sel=p.id;act('toggle',i)}
 for(let w of s.wires)for(let k of [w.a,w.b])assert(s.wires.filter(q=>q.a==k||q.b==k).length==1,k)
 if(t=='loop'){assert(net.U('3.0','3.1')>220);assert(net.path('3.2','0.2',true));assert(!net.path('2.4','2.6'));assert(!lit(0));press(get(2));assert(lit(0)&&net.U('3.0','3.1')>220)}
 if(['stairs','cross'].includes(t))for(let mask=0;mask<2**switches.length;mask++){
 switches.forEach((p,i)=>p.on=!!(mask&(1<<i)));refresh()
 for(let p of switches){let before=lit(0);press(p);assert(before!==lit(0));press(p)}}
 if(t=='crown'||d){
 assert(!lit(0));press(get(2));assert(lit(0))
 if(lamps.length==2){assert(!lit(1));press(d?switches[1]:get(2),d?0:1);assert(lit(1)&&lit(0));press(get(2));assert(!lit(0)&&lit(1))}
 if(d){sel=d.id;if(t!='rel2'){dim(0,35);assert(lamps[0].light===.35)};energize();assert(!lit(0)&&!d.powered)}
 }
 console.log(t,'OK')
}
threeDemo();energize()
assert.equal(net.U('0.0','0.1'),230)
assert(Math.abs(net.U('0.0','0.3')-398.37)<.1)
assert(net.P(get(5))>5900&&net.P(get(5))<6000)
assert(net.I(s.wires.at(-2))<.0001)
probe=['5.0','5.4'];device=4;dial=2;tripTest()
assert(get(1).trip);console.log('RCD',result)
energize();get(5).leak=true;refresh()
assert(Math.abs(net.resistance('5.0','5.4')-100000)<1)
assert(net.resistance('0.2','5.4')<.2)
let w=s.wires.at(-2),n=s.wires.length
snip(w,[530,540,54]);assert.equal(s.wires.length,n+1)
let half=s.wires.at(-1)
assert(!net.path('5.3','3.1'))
placeEnd(half,'a',{pt:[500,500],h:{k:'3.2',p:get(3)}});assert(half.aPoint)
half.aBare=true;placeEnd(half,'a',{pt:[500,500],h:{k:'3.2',p:get(3)}});assert(!half.aPoint);assert(net.path('5.3','3.1'))
console.log('snip, reconnect, insulation OK')
init(true);reset();s.rows=4;s.tnc=true;refresh()
for(let t of Object.keys(extra))part(t,700,460)
refresh()
assert(!ports['0.2']);assert(ports['0.1'])
init(true);reset();s.rows=4
for(let i=0;i<4;i++)add('fuse3')
add('comb3',200,190);mountComb()
assert.equal(combLinks(get(sel)).length,12)
assert(net.path('1.0','2.0'));assert(!net.path('1.0','1.2'))
console.log('comb OK')
for(let r of rates){
 let state=structuredClone(saved),f=state.parts[7]
 sizeFuse(f,r);state.parts[3].watts=2400
 solve(state);assert.equal(!!f.trip,r<=10)
}
console.log('2400 W B10/B16 and all ratings OK')
init(true);reset();s.rows=4
for(let n=0;n<48;n++){
 let [x,y]=railSpot('fuse');assert.equal(x,-80+n%12*40);assert.equal(y,300+402*Math.floor(n/12));part('fuse',x,y)
}
assert(!railSpot('fuse'))
refresh();add('comb1',140,190);mountComb()
assert.equal(combLinks(get(sel)).length,12)
assert(net.path('1.0','12.0'));assert(!net.path('1.0','13.0'))
assert(!occupied('1.0'));assert(!Object.keys(ports).some(k=>k.startsWith(sel+'.')))
s.cover=true;render();s.cover=false
console.log('4x12 slots, 1P comb, feed terminal, cover OK')
init(true);reset();delete s.panelVersion
let old=part('comb1',180,190);old.w=240;old.mounted=true;part('fuse',80,300)
s.wires.push({id:s.next++,a:'0.0',b:'1.0',len:1,c:0,fixed:true,area:1.5,pts:[]})
assert(!migratePanel());assert.equal(s.wires[0].b,'2.0');refresh();console.log('migration OK')
for(let t of ['motion','dusk','coil','pulse']){
 init(true);let q=part(t,640,440);q.on=true
 s.wires=[0,1].map(i=>({a:'0.'+i,b:'1.'+i,fixed:true,area:1.5,len:2}))
 s.live=true;solve(s);assert(q.active)
 s.live=false;solve(s);assert(!!q.active==(t=='pulse'))
 s.live=true;solve(s);assert(!!q.active!=(t=='pulse'))
}
console.log('control devices OK')
for(let t of sockets){
 init(true);reset();let q=part(t,550,430),l=part(t=='dcl'?'lamp':'stove',815,425)
 l.on=true;sel=q.id;plugLoad(l.id)
 let inputs=t=='dcl'?[0,1,2]:[0,3,4,1,2]
 s.wires=inputs.map((i,j)=>({id:s.next++,a:'0.'+i,b:q.id+'.'+j,area:2.5,len:1,fixed:true,c:0,pts:[]}))
 energize();assert(net.P(l)>50);sel=q.id;plugLoad();assert.equal(net.P(l),0)
}
console.log('plug loads OK')
init(true);reset();fit()
let ev=(x,y,buttons=1)=>({clientX:x+160,clientY:y,buttons,pointerId:1,pointerType:'mouse',button:0})
for(let name of ['Flexslang','EXQ','EQLQ']){
 init(true);tool('cable');count=5;jacket=name
 canvas.onpointerdown(ev(450,230));canvas.onpointermove(ev(660,235));canvas.onpointerup(ev(730,230,0))
 assert.equal(s.parts.length,2);assert.equal(mode,'move');let cable=get(1),path=JSON.stringify(cable.pts)
 canvas.onpointermove(ev(830,340,0));assert.equal(JSON.stringify(cable.pts),path);assert(!hover&&!route.length)
 for(let i=0;i<2;i++)clickAt(find(cable.pts.at(i?-1:0)[0]+160,cable.pts.at(i?-1:0)[1]))
 assert.equal(s.wires.length,10)
 for(let w of s.wires){assert(!w.bBare);assert(!hits.some(h=>h.k==w.a))}
 let q=part('out',900,265);refresh();let w=s.wires[5]
 function attach(){
 let [x,y]=w.bPoint,[u,v]=ports[q.id+'.0']
 canvas.onpointerdown(ev(x,y));canvas.onpointermove(ev(u,v));canvas.onpointerup(ev(u,v,0))
 }
 attach();assert(!w.bBare&&w.bPoint)
 tool('strip');clickAt(find(w.bPoint[0]+160,w.bPoint[1]));assert(w.bBare)
 attach();assert.equal(w.b,q.id+'.0');assert(!w.bPoint)
 assert(s.wires.filter(a=>a.bBare).length==1)
 console.log(name,'drag, release, strip and connect OK')
}
init();reset();fit();tool('wire')
tap('0.0');tap('4.0')
assert(end=='4.0')
let done=finish();finish()
assert(fastening&&s.wires.length==0)
done.then(()=>{
 assert(!fastening&&s.wires.length==1&&s.wires[0].fixed)
 undo(-1);assert.equal(s.wires.length,0)
 tool('cable')
 canvas.onpointerdown({...ev(441,220),button:2})
 canvas.onpointermove(ev(660,200,2));canvas.onpointerup(ev(660,200,0))
 assert(!route.length&&s.parts.length==5)
 canvas.onpointerdown(ev(441,220));canvas.onpointermove(ev(660,200));canvas.onpointercancel()
 assert(!route.length&&!drag&&!hover&&s.parts.length==5)
 console.log('single-click animation, undo, right click and cancel OK')
})
`)
