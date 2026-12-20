const T=THREE,$=id=>document.getElementById(id),stage=$('stage'),canvas=document.createElement('canvas')
stage.prepend(canvas)
let gpu,ctx,cam=new T.OrthographicCamera(-1,1,1,-1,.1,6000),scene,scale=1,base=1,cx=420,cy=350,angle=0,W,H,hits=[],g,ox,oy,rot,geo={},mats={},labels={}
try{gpu=new T.WebGLRenderer({canvas,antialias:true});gpu.shadowMap.enabled=true;gpu.shadowMap.type=T.PCFSoftShadowMap}catch{ctx=canvas.getContext('2d')}
const white=0xeeeFE9,metal=0xa4aeb3,dark=0x29343e,black=0x111a22,brass=0xc59145,blue=0x2075bd,green=0x259459,orange=0xff7315
function xy(x,y){return [ox+x*Math.cos(rot)-y*Math.sin(rot),oy+x*Math.sin(rot)+y*Math.cos(rot)]}
function group(x=0,y=0,r=0){ox=x;oy=y;rot=r
 if(ctx){ctx.setTransform(dpr*z,0,0,dpr*z,dpr*(W/2+(x-cx)*z),dpr*(H/2+(y-cy)*z));ctx.rotate(r);return}
 g=new T.Group();scene.add(g);g.position.set(x,-y,0);g.rotation.z=-r}
function hit(x,y,w,h,d,obj){let [a,b]=xy(x,y);hits.push({x:a,y:b,w,h,d,r:rot,...obj})}
function mesh(shape,color,x,y,d,opacity=1){
 let key=color+'_'+opacity,mat=mats[key]??=new T.MeshStandardMaterial({color,roughness:.46,metalness:[metal,brass].includes(color)?.36:.03,transparent:opacity<1,opacity})
 let m=new T.Mesh(shape,mat);m.position.set(x,-y,d);m.castShadow=opacity==1&&d>0;m.receiveShadow=true;g.add(m);return m
}
const css=c=>'#'+c.toString(16).padStart(6,'0')
function box(x,y,w,h,d,t,c,r=1,alpha=1){
 r=Math.min(w/2,h/2,r)
 if(ctx){ctx.save();ctx.globalAlpha=alpha;ctx.beginPath();ctx.roundRect(x-w/2,y-h/2,w,h,r);let f=ctx.createLinearGradient(x,y-h/2,x+w*.14,y+h/2);f.addColorStop(0,css(c));f.addColorStop(1,css(new T.Color(c).multiplyScalar(.76).getHex()));ctx.fillStyle=f;ctx.shadowColor='#17232c66';ctx.shadowBlur=Math.min(9,t)*z;ctx.shadowOffsetY=Math.min(5,t*.35)*z;ctx.fill();ctx.restore();return}
 let key=[w,h,t,r].join()
 if(!geo[key]){
 let a=w/2,b=h/2,s=new T.Shape()
 s.moveTo(-a+r,-b);s.lineTo(a-r,-b);s.quadraticCurveTo(a,-b,a,-b+r);s.lineTo(a,b-r);s.quadraticCurveTo(a,b,a-r,b);s.lineTo(-a+r,b);s.quadraticCurveTo(-a,b,-a,b-r);s.lineTo(-a,-b+r);s.quadraticCurveTo(-a,-b,-a+r,-b)
 geo[key]=new T.ExtrudeGeometry(s,{depth:t,bevelThickness:.45,bevelSize:.36,bevelSegments:2,curveSegments:4})}
 return mesh(geo[key],c,x,y,d-t,alpha)
}
function disk(x,y,r,d,t,c){if(ctx)return box(x,y,r*2,r*2,d,t,c,r)
 let a=mesh(geo['c'+r+t]??=new T.CylinderGeometry(r,r,t,40).rotateX(Math.PI/2),c,x,y,d-t/2);return a}
function label(str,x,y,size,d,c=dark){
 if(ctx){ctx.font='bold '+size+'px Arial';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle=css(c);ctx.fillText(str,x,y);return}
 let key=str+'_'+c
 if(!labels[key]){let l=document.createElement('canvas');l.width=48*str.length+28;l.height=70;let a=l.getContext('2d');a.fillStyle=css(c);a.textAlign='center';a.font='bold 48px Arial';a.fillText(str,l.width/2,52);let map=new T.CanvasTexture(l);map.colorSpace=T.SRGBColorSpace;labels[key]=new T.MeshBasicMaterial({map,transparent:true,depthWrite:false})}
 let m=new T.Mesh(geo.plane??=new T.PlaneGeometry(),labels[key]);m.scale.set(size*(str.length+.58),size*1.46,1);m.position.set(x,-y,d+1);g.add(m)
}
function screw(x,y,d){disk(x,y,5,d,2,black);disk(x,y,4,d+1,1,metal);box(x,y,7,1,d+2,1,dark);box(x,y,1,5,d+2,1,dark)}
function port(p,i,x,y,name,d=36,dy=-15){
 let k=p.id+'.'+i,used=s.wires.find(w=>w.a==k||w.b==k)
 let hot=probe.includes(k)||start==k||end==k
 disk(x,y,9,d,3,hot?0xc0ff46:visual&&s.live&&net.V[k]>100?0xff4343:metal)
 disk(x,y,7.3,d+1,2,brass);disk(x,y,5.6,d+2,2,used?0xe38b46:black)
 if(name)label(name,x,y+dy,10,d+2,p.t=='bar'||p.t=='earth'||p.t=='src'?white:dark)
 hit(x,y,22,22,d+3,{p,k});ports[k]=[...xy(x,y),d+3]
}
function drawPart(p){
 let {x,y,t,w,h,on}=p,a=w/2,b=h/2
 group(x,y,p.r||0);hit(0,0,w,h,t=='box'?2:20,{p})
 if(sel==p.id)box(0,0,w+9,h+9,t=='box'?1:14,3,0xbaef48,9)
 if(extra[t]||t=='src')return newModel(p)
 if(t=='src'){box(0,0,w,h,15,12,dark,7);label('230 V ~',-65,0,13,16,white);['L','N','PE'].forEach((n,i)=>port(p,i,i*44-10,6,n,18,-16))}
 if(t=='box'){
 box(0,0,w,h,8,7,white,22);box(0,0,w-14,h-14,9,2,metal,18);box(0,0,w-26,h-26,10,2,0xd3d7d4,15)
 for(let i of [-1,1]){for(let j of [-1,1])screw((a-20)*i,(b-20)*j,13)
 for(let j of [-1,0,1]){box(j*53,i*(b-7),30,11,16,7,0x899092,4);box(i*(a-7),j*50,11,30,16,7,0x899092,4)}}
 }
 if(['main','rcd','fuse'].includes(t)){
 box(0,0,w-2,h,22,16,white,4)
 let m=t=='fuse'?1:2
 for(let j=0;j<m;j++){let u=j*40-(m-1)*20
 port(p,2*j,u,-65,j&&t=='rcd'?'N':'',26,15);port(p,2*j+1,u,65,j&&t=='rcd'?'N':'',26,-15)
 screw(u,-44,27);screw(u,44,27)}
 box(0,0,w-3,72,35,13,0xfafaf5,3);box(0,-29,w-4,9,36,1,green)
 label(t=='rcd'?'40 A   30 mA':t=='fuse'?'B'+rating(p):'40 A',0,-16,10,36)
 box(0,7,w-12,26,37,2,dark,3);box(0,on?1:13,w-10,14,46,9,t=='main'?0xcb3827:0x26353f,2)
 label(on?'I':'O',0,on?1:13,10,47,white);hit(0,6,w,30,47,{p,op:'toggle'})
 if(t=='rcd'){disk(-23,28,7,40,4,0xf9cb2c);label('T',-23,28,9,41);hit(-23,28,20,19,45,{p,op:'test'})}
 box(8,28,11,5,37,1,on?0xc43828:green)
 }
 if(t=='bar'||t=='earth'){
 box(0,0,w,h,26,17,t=='bar'?blue:green,5)
 if(t=='earth')box(0,-21,w-4,4,27,1,0xfadd35)
 for(let i=0;i<5;i++){let u=(i-2)*26;screw(u,-10,28);port(p,i,u,10,'',28)}
 label(t=='bar'?'N':'PE',-75,0,11,28,white)}
 if(t=='wag'){
 box(0,0,w,h,25,11,0xadbabc,4,.72);box(0,2,w-5,9,26,2,brass)
 for(let i=0;i<p.n;i++){let u=(i-(p.n-1)/2)*23
 box(u,2,17,42,27,3,metal,2);box(u,1,11,39,28,2,brass)
 box(u,p.open[i]?-21:-10,19,p.open[i]?14:32,p.open[i]?49:34,p.open[i]?21:6,orange,3)
 for(let j=0;j<3;j++)box(u,(p.open[i]?-24:-18)+j*3,14,1,p.open[i]?50:35,1,0xe95208)
 hit(u,-13,22,32,51,{p,op:'lever',i});port(p,i,u,17,'',32)}
 box(0,2,w-2,9,36,1,0xd5e1e4,1,.86);label('221-41'+p.n,0,2,7,37)}
 if(rocker(t))switchModel(p)
 if(smart(t))puck(p)
 if(t=='out'){
 box(0,0,w,h,20,16,white,9);box(0,0,118,118,22,3,metal,6)
 for(let j of [-1,1])screw(j*53,0,25)
 if(p.front){
 box(0,0,114,114,27,6,white,5)
 if(t=='switch'){box(0,0,96,98,30,4,dark,5);let m=box(0,0,93,95,40,10,white,4);if(m)m.rotation.x=on?.1:-.1;hit(0,0,98,98,46,{p,op:'toggle'})}
 else{disk(0,0,49,32,5,metal);disk(0,0,46,33,1,0xd7d8d1);for(let j of [-1,1]){disk(22*j,0,6,34,2,black);box(0,j*40,13,12,35,3,metal)}screw(0,0,35)}
 }else{
 box(0,0,92,102,29,8,0x41494e,10)
 for(let j of [-1,1]){box(0,j*32,82,35,34,6,white,3);for(let k of [-1,1])box(k*34,j*31,8,18,36,2,orange)}
 label(t=='switch'?'1-POL':'16 A ~',0,0,11,31,white)
 port(p,0,-15,-35,'L',36,15);port(p,1,15,35,t=='out'?'N':'↗',36,-15)
 if(t=='out')port(p,2,15,-35,'PE',36,15)
 }}
 if(t=='lamp'){
 let brightness=p.light||1,bulbColor=new T.Color(0x958877).lerp(new T.Color(0xffef99),brightness).getHex()
 let lit=net.U(p.id+'.0',p.id+'.1')>100
 disk(0,-10,73,17,14,white);disk(0,-10,62,20,3,metal);disk(0,-10,59,23,3,white)
 for(let j of [-1,1])screw(j*51,-10,25)
 disk(0,-10,44,29,7,0xd4d3c9)
 if(ctx){if(lit){ctx.shadowColor='#ffce55';ctx.shadowBlur=65*z}disk(0,-10,39,48,20,lit?bulbColor:white);ctx.shadowBlur=0}
 else{let m=mesh(geo.bulb??=new T.SphereGeometry(39,48,32),lit?bulbColor:0xf6f5ee,0,-10,48)
 if(lit){m.material.emissive.set(0xffcc66).multiplyScalar(brightness);let l=new T.PointLight(0xffdb82,32000*brightness,350);l.position.set(0,10,115);g.add(l)}}
 box(0,59,108,38,27,13,white,4);['L','N','PE'].forEach((n,i)=>port(p,i,(i-1)*33,65,n,29))}
}
let ports={},z,dpr,light
if(!gpu)document.querySelector('[onclick="tilt()"]').hidden=true
function line(points,c,r,id,strip=false){
 if(points.length<2)return
 group()
 let curve=new T.CatmullRomCurve3(points.map(([x,y,d=54])=>new T.Vector3(x,-y,d))),n=Math.min(650,Math.max(14,Math.ceil(curve.getLength()/5))),q=curve.getSpacedPoints(n)
 if(ctx){ctx.lineCap='round';ctx.lineJoin='round';ctx.beginPath();q.forEach(v=>ctx.lineTo(v.x,-v.y));ctx.strokeStyle=css(c);ctx.lineWidth=2*r;ctx.shadowBlur=3;ctx.shadowColor='#0007';ctx.stroke();ctx.shadowBlur=0;ctx.strokeStyle='#ffffff38';ctx.lineWidth=.52*r;ctx.stroke();if(strip){ctx.setLineDash([9,9]);ctx.strokeStyle='#199552';ctx.lineWidth=r;ctx.stroke();ctx.setLineDash([])}}
 else{let m=mesh(new T.TubeGeometry(curve,n,r,10,false),c,0,0,0);m.userData.temp=true
 if(strip){let a=m.geometry.attributes.position,colors=[];for(let i=0;i<a.count;i++)colors.push(...(Math.floor(i/22)%2?[.05,.63,.24]:[1,1,1]));m.geometry.setAttribute('color',new T.Float32BufferAttribute(colors,3));m.material=mats.stripe??=new T.MeshStandardMaterial({vertexColors:true,color:0xffe84a})}}
 if(id)painted.set(id,q.map(v=>[v.x,-v.y,v.z]))
 if(id)for(let v of q)hit(v.x,-v.y,Math.max(16,r*2),Math.max(16,r*2),v.z,{id})
}
function render(){
 W=stage.clientWidth;H=stage.clientHeight;dpr=Math.min(devicePixelRatio,2);base=Math.min(W/1160,H/690);z=base*scale;hits=[];ports={}
 if(ctx){canvas.width=W*dpr;canvas.height=H*dpr;canvas.style.width=W+'px';canvas.style.height=H+'px'}
 else{
 scene?.traverse(m=>{if(m.userData.temp)m.geometry.dispose();if(m.isInstancedMesh)m.dispose()})
 scene=new T.Scene();scene.background=new T.Color(0xb9bdbb)
 gpu.setPixelRatio(dpr);gpu.setSize(W,H);cam.left=-W/2/z;cam.right=-cam.left;cam.top=H/2/z;cam.bottom=-cam.top;cam.position.set(cx,-cy-2000*Math.sin(angle),2000*Math.cos(angle));cam.lookAt(cx,-cy,0);cam.updateProjectionMatrix()
 scene.add(new T.HemisphereLight(0xffffff,0xdddbea,1.63));let l=light??=new T.DirectionalLight(0xfff9ed,2.03);l.position.set(-80,320,1250);l.target.position.set(500,-350,0);scene.add(l,l.target);l.castShadow=true;Object.assign(l.shadow.camera,{left:-850,right:850,top:850,bottom:-850,near:1,far:3000});l.shadow.mapSize.set(1536,1536);l.shadow.bias=-.00022;l.shadow.normalBias=.65;l.shadow.radius=4}
 group();box(500,350,4000,3000,-5,2,0xb6baba)
 if(ctx){ctx.fillStyle='#777f80';for(let i=-500;i<1500;i+=32)for(let j=-500;j<1200;j+=32)ctx.fillRect(i,j,2,2)}
 else{let a=new T.InstancedMesh(geo.dot??=new T.CircleGeometry(1.35,8),mats.dot??=new T.MeshBasicMaterial({color:0x818987}),3500);for(let i=0;i<3500;i++)a.setMatrixAt(i,new T.Matrix4().makeTranslation(i%70*32-600,480-Math.floor(i/70)*32,-4));g.add(a)}
 group(board.center,342);box(0,0,540,452,2,7,white,15);box(0,0,514,427,4,2,metal,9);box(0,0,500,410,6,2,0xd7dbd9,6)
 for(let j of [-1,1])for(let i of [-1,1])screw(i*254,j*210,7)
 for(let j of [-1,1])for(let i=-8;i<=8;i++)box(i*27,j*189,20,15,9,3,0xaab3b4,4)
 box(0,-42,488,66,9,3,metal);for(let i of [-1,1])box(0,-42+i*30,488,7,14,5,0xdde1e0)
 for(let i=-5;i<=5;i++)box(i*40,-42,23,9,10,1,0x697479,4)

 box(0,118,488,34,10,4,metal);if(!s.parts.some(p=>bar(p.t)))label('PLINTAR',0,81,11,8)
 hit(0,0,540,452,3,{id:'panel'});rowLabels(0)
 for(let i=1;i<(s.rows||1);i++)railExtra(i)
 behindLines()
 for(let p of s.parts)if(p.t!='cable')drawPart(p)
 plugDrawing()
 for(let p of s.parts.filter(p=>p.t=='cable')){
 if(!p.behind||visual)line(p.pts,p.name=='Flexslang'?0x657584:p.name=='EQLQ'?0xbfc6bf:0xe2e1d8,10,p.id)
 if(p.name=='Flexslang'&&painted.has(p.id)){
 let ribs=painted.get(p.id);for(let i=1;i<ribs.length-1;i+=2){
 let [x,y,d]=ribs[i],v=ribs[i+1];group(x,y,Math.atan2(v[1]-y,v[0]-x));box(0,0,3,20,d+10,3,0x939fa8,1)}
 }
 anchors(p,p.pts)
 for(let j=0;j<2;j++){let [x,y]=p.pts[j?p.pts.length-1:0];group(x,y);disk(0,0,11,53,6,metal);hit(0,0,26,26,54,{p,op:'peel',i:j})
 if(p.peel[j])for(let i=0;i<p.n;i++)ports[p.id+'.'+(i+j*p.n)]=fan(p,j,i)(6,.11)
 }}
 // Clip leads to the bezel when the terminals are hidden behind a rocker.
 function getCenter(k){let q=get(+k.split(".")[0]);return q&&[q.x,q.y]}
 function bezel(key,other){
 let p=get(+key.split('.')[0]);if(!p?.front||!other)return
 let dx=other[0]-p.x,dy=other[1]-p.y,k=68/Math.max(1,Math.abs(dx),Math.abs(dy))
 return [p.x+dx*k,p.y+dy*k,18]
 }
 for(let w of s.wires){
 let a=w.aPoint||ports[w.a],b=w.bPoint||ports[w.b]
 if(!a)a=bezel(w.a,w.pts[0]||b||getCenter(w.b))
 if(!b)b=bezel(w.b,w.pts.at(-1)||a)
 if(!a||!b)continue
 let pts=[a,...w.pts,b];if(!w.pts.length&&!coreRoot(w.a)&&!coreRoot(w.b))pts.splice(1,0,[(a[0]+b[0])/2+7,(a[1]+b[1])/2+12,55])
 anchors(w,pts)
 if(!w.behind||visual)line(pts,colors[w.c],2.5+Math.sqrt(w.area),w.id,w.c==4)
 if(!w.fixed){group(...b);disk(0,0,5,62,3,orange)}}
 if(s.cover){let extraH=((s.rows||1)-1)*402;group(board.center,342);box(0,extraH/2,539,451+extraH,63,5,white,12);label('GRUPPCENTRAL',0,-144,14,65);for(let p of s.parts.filter(p=>din(p.t)&&!coil(p.t))){group(board.center,p.y+42);box(p.x-board.center,-42,p.w-3,57,65,2,dark);box(p.x-board.center,p.on?-54:-31,p.w-10,22,73,8,metal);label(p.on?'I':'O',p.x-board.center,p.on?-54:-31,13,74);if(p.t=='fuse'||p.t=='fuse3')label('B'+rating(p),p.x-board.center,-1,11,67);hit(p.x-board.center,-42,p.w,57,75,{p,op:'toggle'})}group(board.center,342);hit(0,extraH/2,540,452+extraH,64,{id:'panel'})}
 for(let p of s.parts.filter(p=>p.t=='box'&&p.front)){group(p.x,p.y);box(0,0,p.w,p.h,74,5,white,20);for(let i of [-1,1])for(let j of [-1,1])screw(i*(p.w/2-19),j*(p.h/2-19),76);hit(0,0,p.w,p.h,80,{p})}
 if(route.length||start){let pts=[...(start?[ports[start]]:[]),...route,...(end?[ports[end]]:hover?[hover]:[])].filter(Boolean)
 if(end&&step<5&&pts.length>=2){
 let inner=pts.map(a=>[...a])
 for(let i of [0,pts.length-1]){
 let a=pts[i],b=pts[i?i-1:1],dist=Math.hypot(b[0]-a[0],b[1]-a[1])||1
 let lift=k=>[a[0]+(b[0]-a[0])*k/dist,a[1]+(b[1]-a[1])*k/dist,60]
 inner[i]=lift(Math.min(dist*.35,step==4?14:step>=2?23:step==1?15:9))
 if(step>=3||step==2&&i==0)line([inner[i],lift(step==4?0:Math.min(6,dist*.1))],0xd7894e,2.4)
 }
 pts=inner
 }
 line(pts,mode=='cable'?white:colors[col],mode=='cable'?10:4,null,mode!='cable'&&col==4)
 if(step==5)for(let v of [pts[0],pts.at(-1)]){group(...v);disk(0,0,7,67,3,0xcaff68)}
 if(pts.length==1){group(...pts[0]);disk(0,0,7,63,2,0xcaff50)}}
 if(gpu){gpu.render(scene,cam)}
 paint()
}
