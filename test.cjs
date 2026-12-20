const fs=require('fs'),assert=require('node:assert/strict'), THREE={...require('./dist/three.js'),WebGLRenderer:class{setSize(){}setPixelRatio(){}shadowMap={};render(scene){scene.updateMatrixWorld();scene.traverse(o=>{if(o.geometry){o.geometry.computeBoundingSphere();assert(Number.isFinite(o.geometry.boundingSphere.radius))}})}}}
const window={},innerWidth=1200,devicePixelRatio=1,ResizeObserver=class{observe(){}}
const stub={style:{},clientWidth:1000,clientHeight:690,prepend(){},close(){},getContext(){return {fillText(){}}},classList:{add(){},remove(){}}}
const document={getElementById:()=>stub,querySelectorAll:()=>[],createElement:()=>stub}
eval(['switches','circuit','scene','app'].map(n=>fs.readFileSync('dist/'+n+'.js','utf8')).join('\n')+`
demo();let orig=structuredClone(s)
init();for(let t of ['main','rcd','fuse','bar','earth','wag3','wag3','wag3','wag2'])add(t)
tool('cable');for(let pt of orig.parts.at(-1).pts)clickAt({pt});cutCable();act('peel',0);act('peel',1)
let tap=k=>{let [x,y]=ports[k];let a=find(x,y);assert.equal(a.h.k,k);clickAt(a)}
for(let w of orig.wires){
 tool('wire');col=w.c
 for(let k of [w.a,w.b]){let [id,i]=k.split('.');if(get(+id).t=='wag'){sel=+id;act('lever',+i)}}
 tap(w.a);for(let pt of w.pts)clickAt({pt});tap(w.b);assert.equal(end,w.b)
 for(let i=0;i<4;i++)finish()
 for(let k of [w.a,w.b]){let [id,i]=k.split('.');if(get(+id).t=='wag'){sel=+id;act('lever',+i)}}
}
assert.equal(s.wires.length,21)
tool('move');for(let id of [5,6,7]){sel=id;act('toggle')}
energize();assert(net.U('3.0','3.1')>220);assert(net.U('4.0','4.1')<1)
sel=2;act('toggle');assert(net.U('4.0','4.1')>220)
console.log('manual build OK',net.U('4.0','4.1'),net.I(get(4)))
let saved=structuredClone(s)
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
`)
