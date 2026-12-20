let singleKind='FK',jacket='EXQ',pending=null,stroke=null,trace=null,wirePaths=new Map(),painted=new Map()
function wireInfo(p){
 return '<p>Ände A · '+endName(p.a)+'<br>Ände B · '+endName(p.b)+'</p>'+['a','b'].filter(side=>!coreRoot(p[side])).map(side=>{
 let free=p[side+'Point']
 return btn((free&&!p[side+'Bare']?'Skala ':free?'Anslut ':'Flytta ')+side.toUpperCase(),'relocate("'+side+'")')
 }).join('')+btn(p.behind?'Lägg framför':'Dra bakom','layer()')+btn('Följ förbindelsen','follow('+p.id+')')+'<p>Dra i ledaren för att skapa en böj. Dra en ljus punkt för att justera den.</p>'
}
function endName(k){let [id,i]=k.split('.');return get(+id)?.name?get(+id).name+' · '+(+i+1):'Lös'}
function layer(){if(s.live)return refresh('Bryt spänningen först.');save();let p=get(sel);p.behind=!p.behind;refresh()}
function relocate(side){
 if(s.live)return refresh('Bryt spänningen först.')
 let w=get(sel)
 if(w[side+'Point']&&!w[side+'Bare']){save();w[side+'Bare']=true;return refresh('Änden är skalad. Välj Anslut eller dra kopparänden till ett hål.')}
 if(locked(w[side]))return refresh('Öppna spaken först.')
 pending={id:w.id,side};hide();refresh('Välj ny plint eller tryck på en fri yta för att lossa änden.')
}
function locked(k){let [id,i]=k.split('.'),q=get(+id);return q?.t=='wag'&&!q.open[i]}
function placeEnd(w,side,{pt,h},remember=true){
 if(!w||s.live||coreRoot(w[side]))return
 let k=h?.k
 if(k&&k!=w[side]&&(locked(k)||occupied(k)))return refresh('Plinten är upptagen eller stängd.')
 if(k&&w[side+'Point']&&!w[side+'Bare'])return refresh('Skala först med Skaltång och dra sedan kopparänden till plinten.')
 if(k&&clipError(h.p,w.kind||'FK',w.area))return refresh('2273 kräver entrådig ledare upp till 2,5 mm² i modellen.')
 if(remember)save()
 w[side]=k||'loose'+w.id+'.'+side;w[side+'Point']=k?null:pt;if(k)w[side+'Bare']=true
 let a=w.aPoint||ports[w.a],b=w.bPoint||ports[w.b]
 if(a&&b)w.len=lengthOf([a,...w.pts,b])
 pending=null;sel=w.id;refresh(k?(h.p.t=='wag'?'Ledaren sitter i klämman. Stäng WAGO-spaken i Flytta.':'Ledaren är ansluten.'):'Änden ligger lös.')
}
function clipError(p,kind,a){return p.t.startsWith('clip')&&(!['EK','EXQ','EQLQ'].includes(kind)||a>2.5)}
function segment(pts,pt){
 let best=Infinity,index=0
 for(let i=0;i<pts.length-1;i++){
 let [x,y]=pts[i],dx=pts[i+1][0]-x,dy=pts[i+1][1]-y
 let u=Math.min(1,Math.max(0,((pt[0]-x)*dx+(pt[1]-y)*dy)/(dx*dx+dy*dy||1))),d=Math.hypot(x+dx*u-pt[0],y+dy*u-pt[1])
 if(d<best){best=d;index=i}
 }
 return index
}
function snip(w,pt){
 if(!w||w.t&&w.t!='cable'||s.live)return refresh('Tryck på en ledare eller kabel.')
 let cable=w.t=='cable',pts=cable?w.pts:wirePaths.get(w.id)
 if(!pts)return
 let i=segment(pts,pt),q=structuredClone(w),dx=pts[i+1][0]-pts[i][0],dy=pts[i+1][1]-pts[i][1],r=14/(Math.hypot(dx,dy)||1)
 let left=[pt[0]-dx*r,pt[1]-dy*r,54],right=[pt[0]+dx*r,pt[1]+dy*r,54]
 save();q.id=s.next++
 if(cable){
 q.pts=[right,...pts.slice(i+1)];w.pts=[...pts.slice(0,i+1),left];q.peel[0]=false;w.peel[1]=false
 for(let a of s.wires)for(let k of ['a','b']){let [id,j]=a[k].split('.');if(id==w.id&&+j>=w.n)a[k]=q.id+'.'+j}
 s.parts.push(q);for(let p of [w,q])p.len=lengthOf(p.pts)
 }else{
 w.pts=pts.slice(1,i+1);q.pts=pts.slice(i+1,-1)
 w.b='loose'+w.id+'.b';q.a='loose'+q.id+'.a';w.bPoint=left;q.aPoint=right;w.bBare=q.aBare=false
 s.wires.push(q);w.len=lengthOf([pts[0],...w.pts,left]);q.len=lengthOf([right,...q.pts,pts.at(-1)])
 }
 sel=w.id;mode=cable?'move':'strip';refresh(cable?'Kabeln är delad. Avmantla snittytorna.':'Kapad. Tryck på varje ny ände för att skala den.')
}
function behindLines(){
 for(let w of [...s.parts.filter(p=>p.t=='cable'),...s.wires])if(w.behind&&!visual){
 let points=w.t?w.pts:wirePaths.get(w.id)
 if(points)line(points.map(([x,y])=>[x,y,11]),w.t?white:colors[w.c],w.t?10:4,w.id,w.c==4)
 }
 wirePaths=new Map();painted=new Map()
}
function anchors(w,pts){
 let cable=w.t=='cable'
 wirePaths.set(w.id,pts)
 if(!cable)for(let key of ['a','b']){
 let a=w[key+'Point'];if(!a)continue
 let b=key=='a'?pts[1]:pts.at(-2),len=Math.hypot(a[0]-b[0],a[1]-b[1])||1
 let tip=[a[0]+(a[0]-b[0])*13/len,a[1]+(a[1]-b[1])*13/len,59]
 if(w[key+'Bare']){line([a,tip],0xe79246,2.7,null);group(...tip);hit(0,0,20,20,62,{id:w.id,side:key})}
 group(...a);if(w[key+'Bare'])disk(0,0,3,59,2,0xffab5a);hit(0,0,24,24,62,{id:w.id,side:key})
 }
 if(sel!=w.id||s.live||mode!='move')return
 w.pts.forEach(([x,y],i)=>{group(x,y);disk(0,0,6,61,2,dark);disk(0,0,4,62,1,0xcaff68);hit(0,0,18,18,63,{id:w.id,bend:i})})
}
function moveStroke(pick,x,y){
 let {h,pt}=drag.pick,w=get(h?.id),a=pick.pt
 if(s.live)return false
 if(!stroke){
 if(mode=='wire'&&!end&&(start||h?.k)||mode=='cable'){
 if(mode=='wire'&&!start){clickAt(drag.pick);if(!start){drag.moved=true;return true}}
 if(mode=='cable'&&!route.length)route.push(pt)
 stroke={draw:true,last:pt}
 }else if((mode=='move'||mode=='strip'&&h?.side)&&w&&(!w.t||w.t=='cable')){
 save();sel=w.id
 if(h.side)stroke={w,side:h.side,original:w[h.side+'Point']}
 else{
 let i=h.bend
 if(i==null){let points=wirePaths.get(w.id);if(!points)return false
 if(!w.t&&!w.pts.length&&points.length==3)w.pts=[points[1]]
 i=segment(points,pt)+(w.t?1:0);w.pts.splice(i,0,pt)}
 stroke={w,i}
 }
 }else return false
 }
 drag.moved=true
 if(stroke.draw){
 let last=stroke.last
 if(Math.hypot(a[0]-last[0],a[1]-last[1])>32){route.push(a);stroke.last=a}
 hover=a
 }else if(stroke.side)stroke.w[stroke.side+'Point']=a
 else{
 let {w,i}=stroke;w.pts[i]=a
 let points=w.t?w.pts:[wirePaths.get(w.id)[0],...w.pts,wirePaths.get(w.id).at(-1)]
 if(points)w.len=lengthOf(points)
 }
 render();return true
}
function stopStroke(e){
 if(!stroke)return false
 let p=find(...pos(e)),d=stroke;stroke=null;drag=null;hover=null;fingers.delete(e.pointerId)
 if(d.draw){
 if(mode=='wire'&&p.h?.k&&p.h.k!=start)clickAt(p)
 else if(mode=='cable')releaseCable(p.pt)
 else refresh()
 }else if(d.side){d.w[d.side+'Point']=d.original;placeEnd(d.w,d.side,p,false)}
 else refresh()
 return true
}

// A core begins inside the jacket. Only its free tip can be terminated.
function coreRoot(k){return get(+k.split('.')[0])?.t=='cable'}
function fan(p,j,i){
 let pts=j?[...p.pts].reverse():p.pts
 let [x,y]=pts[0],next=pts.find(v=>Math.hypot(v[0]-x,v[1]-y)>8)||pts.at(-1)
 let angle=Math.atan2(y-next[1],x-next[0]),dx=Math.cos(angle),dy=Math.sin(angle)
 let offset=(i-(p.n-1)/2)*26
 return (d,r)=>[x+d*dx-r*dy*offset,y+d*dy+r*dx*offset,58]
}
function expose(p,j){
 p.peel[j]=true
 for(let i=0;i<p.n;i++){
 let k=p.id+'.'+(p.n*j+i)
 if(s.wires.some(w=>w.a==k||w.b==k))continue
 let point=fan(p,j,i),tip=point(64,1),id=s.next++
 s.wires.push({id,a:k,b:'loose'+id+'.b',bPoint:tip,bBare:false,c:cores(p)[i],kind:p.name,area:p.area,pts:[],len:lengthOf([point(8,.1),tip]),fixed:true})
 }
}
function restoreCores(){
 for(let p of s.parts)if(p.t=='cable')for(let j of [0,1])if(p.peel[j])expose(p,j)
}
function releaseCable(pt){
 if(pt&&route.length){
 let last=route.at(-1)
 if(route.length>1&&Math.hypot(pt[0]-last[0],pt[1]-last[1])<6)route[route.length-1]=pt
 else route.push(pt)
 }
 if(route.length<2||Math.hypot(route[0][0]-route.at(-1)[0],route[0][1]-route.at(-1)[1])<2){
 route=[];hover=null;return refresh('Håll ned och dra kabeln en bit innan du släpper.')
 }
 cutCable()
}
function cancelDrawing(){
 if(mode=='cable'){route=[];hover=null}
 if(stroke?.side)stroke.w[stroke.side+'Point']=stroke.original
 stroke=null;drag=null;fingers.clear();render()
}
let fastening=false
async function finish(){
 if(!end||fastening||s.live)return
 fastening=true;hide()
 let labels=['Kapar ledaren','Skalar ände A','Skalar ände B','För in kopparn','Fäster anslutningarna']
 let controls=document.querySelectorAll('header,main,footer')
 try{
 for(let item of controls)item.inert=true
 for(let i=0;i<labels.length;i++){
 step=i+1
 $('hint').textContent=(i+1)+' / 5   ·   '+labels[i]
 $('hint').style.background='linear-gradient(to right,#316246 '+(20*step)+'%,#20262c '+(20*step)+'%)'
 render()
 await new Promise(done=>setTimeout(done,240))
 }
 commitLead()
 }finally{
 fastening=false
 for(let item of controls)item.inert=false
 $('hint').style.background=''
 }
}
