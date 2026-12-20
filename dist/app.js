const types={src:['Matning',220,52],main:['Huvudbrytare',80,160],rcd:['Jordfelsbrytare',80,160],fuse:['Dvärgbrytare B10',40,160],bar:['Nollplint',160,48],earth:['Jordplint',160,48],box:['Kopplingsdosa',260,230],wag:['WAGO 221',78,60],switch:['Trappbrytare',142,142],crown:['Kronbrytare',142,142],cross:['Korsbrytare',142,142],push:['Tryckknapp',142,142],dim1:['Plejd DIM-01',128,112],dim2:['Plejd DIM-02',128,112],rel2:['Plejd REL-02',128,112],out:['Jordat uttag',142,142],lamp:['Taklampa',150,160],cable:['EXQ',0,0]}
const colors=[0x804122,0x141920,0x75797c,0x1374d6,0xffdb29,0xfefefa,0xf87915,0x893cba,0xf281ad,0xd73127],names='Brun Svart Grå Blå Gul/grön Vit Orange Violett Rosa Röd'.split(' '),cores=p=>p.n==3?[0,3,4]:[0,1,2,3,4],din=t=>['main','rcd','fuse'].includes(t),bar=t=>['bar','earth'].includes(t)
let s,net,sel,mode='move',route=[],start,end,hover,probe=[],step=0,col=0,area=1.5,count=3,visual=false,past=[],future=[],msg='',drag,placed
function part(t,x,y,n=3){let [name,w,h]=types[t],id=s.next++;if(t=='wag'){w=n*23+10;name+='-41'+n}
 let p={t,x,y,w,h,id,name,on:false,n:bar(t)?5:n,open:[],watts:t=='lamp'?60:0,front:false};s.parts.push(p);return p}
function init(empty=false){s={next:0,parts:[],wires:[],live:false};part('src',220,72)
 if(!empty){part('box',602,216);part('switch',550,508);part('out',822,508);part('lamp',870,213)}}
function demo(fault=false){
 save();init();let m=part('main',110,300),j=part('rcd',200,300),f=part('fuse',280,300),n=part('bar',135,460),e=part('earth',305,460)
 m.x=100;j.x=180;f.x=240;m.on=j.on=f.on=true
 let a=part('wag',548,165),b=part('wag',650,165),c=part('wag',548,260),d=part('wag',650,260,2)
 let k=part('cable',0,0);Object.assign(k,{pts:[[362,399],[430,388],[448,322],[466,339]],len:3,area:1.5,peel:[true,true]})
 let wire=(P,i,Q,l,c,...pts)=>s.wires.push({id:s.next++,a:(P.id??P)+'.'+i,b:(Q.id??Q)+'.'+l,c,pts,len:1,area:1.5,fixed:true})
 wire(0,0,m,0,0,[210,176],[80,176]);wire(0,1,m,2,3,[254,153],[124,153]);wire(0,2,e,0,4,[367,115],[384,421],[248,431])
 wire(m,1,j,0,0,[74,402],[147,397],[139,204]);wire(m,3,j,2,3,[115,420],[217,408],[215,204])
 wire(j,1,f,0,0,[165,388],[268,382],[269,208]);wire(j,3,n,0,3,[197,427],[78,437])
 wire(f,1,k,0,0,[271,400]);wire(n,1,k,1,3,[119,515],[227,505],[228,427]);wire(e,1,k,2,4)
 wire(k,3,a,0,0,[493,217]);wire(k,4,b,0,3,[605,300],[601,206]);wire(k,5,c,0,4)
 wire(a,1,2,0,0,[586,220],[591,376]);wire(a,2,3,0,0,[587,185],[599,352],[794,379])
 wire(b,1,4,1,3,[757,194],[801,291]);wire(b,2,3,1,3,[742,213],[739,405],[912,435],[912,548])
 wire(c,1,4,2,4,[606,330],[931,322]);wire(c,2,3,2,4,[630,353],[856,362])
 wire(2,1,d,0,6,[648,543],[673,398]);wire(d,1,4,0,6,[757,301])
 if(fault)s.wires[[9,10,12,13,14,15,19,20][Math.floor(Math.random()*8)]].fixed=false
 $('modal').close();reset();fit();refresh(fault?'Ett förband är löst. Hitta det med voltmetern.':'Slå till matningen och tryck på brytarens vippa eller välj den i Detaljer.');s.parts[2].front=true;render()
}
function save(){past.push(JSON.stringify(s));if(past.length>80)past.shift();future=[]}
function undo(dir){let a=dir<0?past:future,b=dir<0?future:past;if(!a.length)return;b.push(JSON.stringify(s));s=JSON.parse(a.pop());reset();refresh()}
function reset(){route=[];start=end=hover=sel=placed=null;step=0;probe=[];mode='move'}
function hide(){for(let i of ['left','right'])$(i).classList.remove('show')}
function panel(i){let open=$(i).classList.contains('show');hide();if(!open)$(i).classList.add('show')}
function details(){hide();$('right').classList.add('show')}
function fit(){cx=500;cy=350;scale=1;angle=0;refresh()}
function zoom(f,x=W/2,y=H/2){let old=z;scale=Math.max(.4,Math.min(9,scale*f));cx+=(x-W/2)*(1/old-1/(base*scale));cy+=(y-H/2)*(1/old-1/(base*scale))/Math.cos(angle);render();$('percent').textContent=Math.round(scale*100)+' %'}
function tilt(){if(!gpu)return refresh('WebGL saknas här. Öppna i en webbläsare med 3D-stöd.');angle=angle?0:.32;render()}
function icon(t){
 let art=din(t)?'<rect x="9" y="1" width="18" height="34" rx="2" fill="#eee"/><path stroke="#218658" stroke-width="3" d="M10 10h16"/><path stroke="#26303c" stroke-width="7" d="M12 19h12"/><circle cx="18" cy="5" r="2"/><circle cx="18" cy="30" r="2"/>':bar(t)?'<rect y="11" width="36" height="15" rx="3" fill="'+(t=='bar'?'#2086de':'#33936b')+'"/>'+[5,14,22,31].map(x=>'<circle cx="'+x+'" cy="18" r="3" stroke="#eacf77"/>').join(''):t=='lamp'?'<circle cx="18" cy="18" r="15" fill="#b9bbbc"/><circle cx="18" cy="18" r="12" fill="#fff5cc"/>':t=='wag'?'<rect x="3" y="6" width="30" height="24" rx="4" fill="#becace"/><path stroke="#ff751c" stroke-width="7" d="M9 7v16m9 0V7m9 0v16"/>':'<rect x="3" y="3" width="30" height="30" rx="4" fill="#f3f4f3"/>'+(t=='out'?'<circle cx="18" cy="18" r="11" fill="#ccc"/><circle cx="13" cy="18" r="2"/><circle cx="23" cy="18" r="2"/>':'<rect x="8" y="8" width="20" height="20" fill="#d2d5d4" stroke="#9fa5aa" rx="2"/>')
 if(smart(t))art='<rect x="2" y="4" width="32" height="28" rx="8" fill="#2874ba"/><text x="8" y="16" font-size="9" fill="white">plejd</text><rect x="4" y="21" width="28" height="8" fill="#eee"/>'+[8,13,18,23,28].map(x=>'<circle cx="'+x+'" cy="25" r="1.8"/>').join('')
 if(t=='crown')art+='<path stroke="#737a78" d="M18 8v20"/>'
 if(t=='cross')art+='<path stroke="#737a78" d="M12 12l12 12m0-12L12 24"/>'
 if(t=='push')art+='<circle cx="18" cy="18" r="3" fill="#879291"/>'
 return '<svg viewBox="0 0 36 36">'+art+'</svg>'
}
function library(q=''){$('list').innerHTML=['Brytare','Plejd','Central','Installation','Klämmor'].map((h,i)=>{
 let items=[['switch','crown','cross','push'],['dim1','dim2','rel2'],['main','rcd','fuse','bar','earth'],['box','out','lamp'],['wag2','wag3','wag5']][i].map(k=>{
 let t=k.slice(0,3)=='wag'?'wag':k,n=+k.slice(3)||3,name=types[t][0]+(t=='wag'?'-41'+n:'')
 return name.toLowerCase().includes(q.toLowerCase())?`<button draggable="true" ondragstart="event.dataTransfer.setData('text/plain','${k}')" onclick="add('${k}')">${icon(t)}${name}</button>`:''}).join('')
 return items?'<h4>'+h+'</h4>'+items:''}).join('')}
function add(k,x,y){if(s.live)return refresh('Bryt spänningen före montage.')
 let t=k.startsWith('wag')?'wag':k,n=+k.slice(3)||3,w=types[t][1]
 if(din(t)||bar(t)){
 if(s.cover)return refresh('Öppna centralens front först.')
 let slots=bar(t)?[135,305]:Array.from({length:9-w/40},(_,i)=>60+w/2+i*40)
 let free=slots.filter(a=>!s.parts.some(p=>(bar(t)?bar(p.t):din(p.t))&&Math.abs(p.x-a)<(p.w+w)/2))
 if(!free.length)return refresh('Det finns ingen ledig plats på skenan.')
 x=x?free.sort((a,b)=>Math.abs(a-x)-Math.abs(b-x))[0]:free[0];y=bar(t)?460:300
 }else if(!x){
 let box=s.parts.find(p=>p.t=='box'&&!p.front)
 if(t=='wag'&&box){let slot=[[-54,-52],[54,-52],[-54,40],[54,40]].find(([u,v])=>!s.parts.some(p=>p.t=='wag'&&Math.abs(p.x-box.x-u)<(p.w+23*n+10)/2&&Math.abs(p.y-box.y-v)<62))
 if(slot){x=box.x+slot[0];y=box.y+slot[1]}}
 if(!x){
 let free=[[706,520],[900,390],[468,392],[615,390],[790,390],[503,523],[810,526],[600,198],[910,193]].find(([u,v])=>!s.parts.some(p=>Math.abs(p.x-u)<(p.w+w)/2&&Math.abs(p.y-v)<(p.h+types[t][2])/2))
 if(free&&scale<1.4)[x,y]=free
 else{x=cx+Math.random()*40;y=cy+Math.random()*30}}}
 save();reset();let p=part(t,x,y,n);sel=p.id;hide();refresh(p.name+' monterad. Dra för att flytta.')}
const get=id=>s.parts.find(p=>p.id===id)||s.wires.find(p=>p.id===id)
const btn=(a,b,c='')=>`<button class="${c}" onclick="${b.replaceAll('"','&quot;')}">${a}</button>`
function refresh(note=''){
 net=solve(s);let p=get(sel),u=s.live
 $('power').className=u?'live':'hi';$('power').textContent=u?'⏻ Bryt spänning':'⏻ Spänningssätt'
 $('status').innerHTML='<span style="color:'+(u?'#ffa342':'#caf66b')+'">●</span> '+(u?'230 V · Till':'Spänningslös')+' &nbsp; / &nbsp; '+s.wires.length+' ledare'
 $('percent').textContent=Math.round(scale*100)+' %'
 document.querySelectorAll('[data-m]').forEach(b=>b.classList.toggle('active',b.dataset.m==mode))
 let html='<h4>Övning 01</h4><h3>Uttag och belysning</h3><p>Bygg centralen och anslut en lampa via brytaren. Uttaget ska ha spänning även när lampan är släckt.</p>'
 let lamp=s.parts.find(p=>p.t=='lamp'),out=s.parts.find(p=>p.t=='out'),volt=p=>p&&net.U(p.id+'.0',p.id+'.1')>100
 html+=[['Central bestyckad',['main','rcd','fuse','bar','earth'].every(t=>s.parts.some(p=>p.t==t))],['Kabel avmantlad',s.parts.some(p=>p.t=='cable'&&p.peel.every(Boolean))],['Lampa lyser',volt(lamp)],['Uttag spänningssatt',volt(out)],['PE till båda',lamp&&out&&[lamp,out].every(p=>net.path('0.2',p.id+'.2',true))]].map(([a,b])=>'<p style="margin:8px 0;color:'+(b?'#caf66b':'#b9c3cb')+'">'+(b?'✓':'○')+' &nbsp;'+a+'</p>').join('')
 html+='<hr>'+btn('Välj koppling','examples()')+btn('Hitta ett fel','demo(true)')+btn(s.cover?'Öppna central':'Stäng central','cover()')
 if(s.sample&&s.sample!='loop'){
 let title={stairs:'Trappkoppling',cross:'Korskoppling',crown:'Kronkoppling',dim1:'Plejd DIM-01',dim2:'Plejd DIM-02',rel2:'Plejd REL-02'}[s.sample]
 html='<h4>Övning</h4><h3>'+title+'</h3><p>Spänningssätt och prova vipporna. '+(smart(s.sample)?'Välj den blå pucken för att öppna den virtuella appen.':'Bryt spänningen och tryck på ramen för att visa baksidan.')+'</p>'+s.parts.filter(q=>q.t=='lamp').map((q,i)=>'<p>Lampa '+(i+1)+' · '+(volt(q)?Math.round(100*(q.light||1))+' %':'Släckt')+'</p>').join('')+btn('Välj koppling','examples()')
 }
 let lead=mode=='wire',cab=mode=='cable',meter=mode=='meter'
 if(lead||cab){
 html='<h4>'+ (cab?'Installationskabel':'Enkelledare')+'</h4>'+(cab?'<select onchange="count=+this.value">'+[3,5].map(i=>'<option value="'+i+'" '+(count==i?'selected':'')+'>EXQ '+i+'G</option>').join('')+'</select>':'<b>FK · '+names[col]+'</b><p>'+colors.map((c,i)=>`<button aria-label="${names[i]}" title="${names[i]}" onclick="col=${i};refresh()" style="width:29px;height:29px;margin:2px;padding:0;background:${i==4?'linear-gradient(45deg,#178f54 48%,#ffe138 49%)':css(c)};border:2px solid ${col==i?'white':'#444'}"></button>`).join('')+'</p>')+'<select onchange="area=+this.value;refresh()">'+[1.5,2.5].map(i=>'<option value="'+i+'" '+(area==i?'selected':'')+'>'+i.toString().replace('.',',')+' mm²</option>').join('')+'</select>'
 html+='<p>Tryck för varje böj. Välj mellanrum längs vägen.</p>'+btn('Tillbaka ett steg','back()')+btn('Avbryt','tool("move")')
 if(cab&&route.length>=2)html=btn('Kapa kabel','cutCable()','hi')+html
 if(end)html=btn(['Kapa ledaren','Skala båda ändarna','För in i plintarna','Fäst anslutningarna'][step],'finish()','hi')+html
 }
 else if(meter){html='<h4>Tvåpolig mätning</h4><h3>Spänning AC</h3><p>Välj två plintar. En ny mätning börjar vid tredje trycket. OL betyder obestämd potential.</p>'+btn(visual?'Dölj potential':'Visa fas i rött','visual=!visual;refresh()')+btn('Nollställ','probe=[];refresh()')}
 else if(sel=='panel')html='<h3>Normcentral</h3>'+btn(s.cover?'Öppna front':'Stäng front','cover()')
 else if(p){
 html='<h4>Vald komponent</h4><h3>'+(p.name||'FK · '+names[p.c])+'</h3>'
 if(rocker(p.t)||smart(p.t))html+=newInfo(p)
 if(din(p.t))html+=(p.trip?'<p class=warn>Utlöst</p>':'')+btn(p.on?'Slå från':'Slå till','act("toggle")','hi')
 if(p.t=='rcd')html+=btn('Testknapp T','act("test")')
 if(rocker(p.t)||['box','out'].includes(p.t))html+=btn(p.t=='box'?(p.front?'Öppna locket':'Sätt på locket'):(p.front?'Visa baksidan':'Visa framsidan'),'act("flip")')
 if(p.t=='wag')html+='<p>Öppna spaken före anslutning och stäng den efteråt.</p>'+p.open.concat(Array(p.n).fill(false)).slice(0,p.n).map((_,i)=>btn((i+1)+' · '+(p.open[i]?'Stäng':'Öppna'),'act(\'lever\','+i+')')).join('')
 if(p.t=='cable')html+='<p>'+p.n+'G'+p.area+' · '+p.len+' m</p>'+[0,1].map(i=>p.peel[i]?'<p>Ände '+(i+1)+' öppen</p>':btn('Avmantla ände '+(i+1),'act(\'peel\','+i+')')).join('')
 if(!p.t)html+='<p>'+p.area+' mm² · '+p.len+' m<br>'+Math.abs(net.I(p)).toFixed(3)+' A</p>'+btn(p.fixed?'Lossa ledaren':'Fäst ledaren','act("fix")')
 if(p.t=='lamp'||p.t=='out')html+='<p>'+(net.U(p.id+'.0',p.id+'.1').toFixed(1).replace('NaN','OL'))+' V · '+Math.abs(net.I(p)).toFixed(2)+' A</p>'+(net.path('0.2',p.id+'.2',true)?'PE-väg finns':'<span class=warn>PE-väg saknas</span>')+(p.t=='out'?btn(p.watts?'Koppla ur last':'Anslut 2 400 W','act("load")'):'')
 if(rocker(p.t)||smart(p.t)||['wag','out','lamp'].includes(p.t))html+=btn('Rotera 90°','act("rotate")')
 if(p.id!==0)html+=btn('Demontera','removeItem()')
 html+=btn('Till övningen','sel=null;refresh()')}
 $('info').innerHTML=html
 $('read').style.display=meter?'block':'none';$('read').textContent=probe.length==2?net.U(...probe).toFixed(1).replace('NaN','OL')+' V ~':'— — — V'
 let warning=s.cut?'Matningen bröts vid hög felström.':s.parts.filter(p=>p.trip).map(p=>p.name+' utlöst').join(' · ')
 let tip=lead?(end?'Slutför ledaren i panelen.':start?'Tryck för böjar och avsluta på nästa plint.':'Välj startplint. Öppna WAGO-spaken först.'):cab?(route.length>=2?'Lägg fler böjar eller kapa i Detaljer.':'Markera kabelns väg från mantelkant till mantelkant.'):meter?'Tryck på två anslutningar för att mäta.':mode=='remove'?'Tryck på det du vill ta bort.':'Välj material för montage. Dra på fri yta för att panorera.'
 $('hint').textContent=note||warning||tip
 render()
}
function tool(m){if(s.live&&!['move','meter'].includes(m))return refresh('Bryt spänningen först.')
 reset();mode=m;hide();refresh();if(['wire','cable'].includes(m)&&innerWidth<=860)details()}
document.querySelectorAll('[data-m]').forEach(b=>b.onclick=()=>tool(b.dataset.m))
function act(op,i){
 let p=get(sel);if(!p)return
 if(s.live&&!['toggle','test','load'].includes(op))return refresh('Bryt spänningen före ändring.')
 if(op=='test'&&(!s.live||!p.on||!(net.U(p.id+'.0',p.id+'.2')>150)))return refresh('Test kräver tillslagen JFB med matning.')
 save()
 if(op=='toggle'){
 if(smart(p.t)&&!p.powered)return refresh('Pucken behöver matning.')
 if(p.t=='push'){p.on=true;refresh();p.on=false;return refresh('Tryckknappen gav en puls.')}
 let k=chan(i||0);p[k]=!p[k];p.trip=false}
 if(op=='test'){p.on=false;p.trip=true}
 if(op=='rotate')p.r=(p.r||0)+Math.PI/2
 if(op=='flip')p.front=!p.front
 if(op=='lever'){if((start==p.id+'.'+i||end==p.id+'.'+i)&&p.open[i])return refresh('Fäst ledaren innan du stänger spaken.');p.open[i]=!p.open[i]}
 if(op=='peel')p.peel[i]=true
 if(op=='fix')p.fixed=!p.fixed
 if(op=='load')p.watts=p.watts?0:2400
 refresh()
}
function cover(){if(s.live)return refresh('Bryt spänningen först.');save();s.cover=!s.cover;refresh()}
function energize(){save();reset();s.cut=false;s.live=!s.live;hide();refresh(s.live?'Matningen är till. Tryck på vipporna för att manövrera.':'');if(s.cut||s.parts.some(p=>p.trip))refresh()}
function removeItem(){let p=get(sel);if(!p||!p.id||s.live)return refresh('Demontering kräver spänningslös tavla och en lös komponent.')
 save();s.parts=s.parts.filter(a=>a!=p);s.wires=s.wires.filter(w=>w!=p&&![w.a,w.b].some(k=>k.split('.')[0]==p.id));sel=null;refresh()}
function back(){if(end){end=null;step=0}else if(route.length)route.pop();else start=null;refresh()}
function lengthOf(a){return Math.max(.1,Math.round(a.slice(1).reduce((t,v,i)=>t+Math.hypot(v[0]-a[i][0],v[1]-a[i][1]),0)/20)/10)}
function cutCable(){if(route.length<2)return;save();let p=part('cable',0,0,count);Object.assign(p,{pts:route,len:lengthOf(route),area,peel:[false,false]});reset();sel=p.id;refresh('Tryck på kabeländarna för att avmantla.');details()}
function finish(){
 if(!end)return
 if(++step<4)return refresh(['','Kapad. Skala nu ändarna.','Skalad. För in kopparn.','Fäst förbanden och stäng sedan öppna spakar.'][step])
 save();let a=get(+start.split('.')[0]),c=a.t=='cable'?cores(a)[+start.split('.')[1]%a.n]:col
 s.wires.push({id:s.next++,a:start,b:end,c,area:a.t=='cable'?a.area:area,pts:route,len:lengthOf([ports[start],...route,ports[end]]),fixed:true})
 reset();mode='wire';hide();refresh('Ledare monterad. Stäng eventuella WAGO-spakar.')
}
function find(x,y){
 let a=cx+(x-W/2)/z,b=cy+(y-H/2)/z/Math.cos(angle)
 let targets=hits.filter(o=>{let dx=a-o.x,dy=b-o.y+o.d*Math.tan(angle),u=Math.cos(o.r),v=Math.sin(o.r)
 return Math.abs(dx*u+dy*v)<o.w/2&&Math.abs(dy*u-dx*v)<o.h/2})
 let score=o=>o.d+(o.k?100-4*Math.hypot(a-o.x,b-o.y+o.d*Math.tan(angle)):0)+(o.op?9:0)
 let h=targets.sort((a,b)=>score(b)-score(a))[0]
 let cover=targets.find(o=>o.d==80||o.d==64)
 if(cover&&h.d<cover.d)h=cover
 return {h,pt:[a,b+54*Math.tan(angle),54]}
}
function clickAt({h,pt}){
 hide();hover=null
 if(mode=='cable'){route.push(pt);refresh();if(route.length==2&&innerWidth<=860)details();return}
 if(mode=='meter'){if(h?.k){if(probe.length==2)probe=[];probe.push(h.k);refresh()}else refresh('Sätt mätspetsen på ett runt anslutningshål.');return}
 if(mode=='wire'){
 if(end)return details()
 if(h?.op=='lever'){sel=h.p.id;act('lever',h.i);return}
 if(!h?.k){if(start)route.push(pt);return refresh()}
 let {p,k}=h,i=+k.split('.')[1]
 if(p.t=='wag'&&!p.open[i])return refresh('Öppna den orange spaken först.')
 if(s.wires.some(w=>w.a==k||w.b==k))return refresh('Den plinten är upptagen. Använd en ledig anslutning.')
 if(start==k)return back()
 if(!start){start=k;if(p.t=='cable'){col=cores(p)[i%p.n];area=p.area}}
 else{end=k;details()}
 refresh();return
 }
 sel=h?.p?.id??h?.id
 if(mode=='remove'&&h){if(h.k){let w=s.wires.find(w=>w.a==h.k||w.b==h.k);if(w)sel=w.id}return removeItem()}
 if(h?.op){let value=act(h.op,h.i);if(h.op=='toggle'&&rocker(h.p.t)&&s.sample){sel=null;refresh()}return value}
 refresh();if(h&&innerWidth<=860)details()
}
let fingers=new Map(),pinch
const pos=e=>{let b=canvas.getBoundingClientRect();return [e.clientX-b.left,e.clientY-b.top]}
canvas.onpointerdown=e=>{
 hide();let [x,y]=pos(e);canvas.setPointerCapture(e.pointerId);fingers.set(e.pointerId,[x,y])
 if(fingers.size>1){drag=null;pinch=dist();return}
 let pick=find(x,y),p=pick.h?.p
 drag={x,y,cx,cy,pick,p:mode=='move'&&!s.live&&p&&p.id&&p.t!='cable'&&!pick.h.k?p:null,px:p?.x,py:p?.y}
}
function dist(){let [a,b]=fingers.values();return Math.hypot(a[0]-b[0],a[1]-b[1])}
canvas.onpointermove=e=>{
 let [x,y]=pos(e)
 if(fingers.has(e.pointerId))fingers.set(e.pointerId,[x,y])
 if(fingers.size==2){let d=dist();zoom(d/pinch,x,y);pinch=d;return}
 if(!drag){if((start||route.length)&&!end&&e.pointerType=='mouse'){hover=find(x,y).pt;render()}return}
 let dx=(x-drag.x)/z,dy=(y-drag.y)/z/Math.cos(angle),p=drag.p
 if(!drag.moved&&Math.hypot(dx,dy)*z<5)return
 if(!drag.moved&&p){save();sel=p.id}
 drag.moved=true
 if(!p){cx=drag.cx-dx;cy=drag.cy-dy}
 else if(din(p.t)||bar(p.t)){let a=bar(p.t)?135:60+p.w/2,b=bar(p.t)?170:40,u=a+Math.round((drag.px+dx-a)/b)*b
 if(u>=a&&u<=380-p.w/2+6&&!s.parts.some(q=>q!=p&&q.y==p.y&&Math.abs(q.x-u)<(p.w+q.w)/2))p.x=u}
 else{p.x=drag.px+dx;p.y=drag.py+dy}
 render()
}
canvas.onpointerup=e=>{fingers.delete(e.pointerId);let d=drag;drag=null;if(d&&!d.moved)clickAt(d.pick);else refresh()}
canvas.onpointercancel=e=>{fingers.delete(e.pointerId);drag=null}
canvas.onwheel=e=>{e.preventDefault();zoom(e.deltaY<0?1.16:1/1.16,...pos(e))}
canvas.ondragover=e=>e.preventDefault()
canvas.ondrop=e=>{e.preventDefault();let k=e.dataTransfer.getData('text/plain');if(types[k]||/^wag[235]$/.test(k))add(k,...find(...pos(e)).pt)}
function dialog(title,content){$('modal').innerHTML='<div class=row><h3>'+title+'</h3><div class=grow></div>'+btn('Stäng','document.querySelector("dialog").close()')+'</div>'+content;$('modal').showModal()}
function project(){
 dialog('Projekt','<p>Projekt sparas lokalt i den här webbläsaren. Ändringar kan ångras med ↶.</p><div class=row>'+btn('Spara','localSave()','hi')+btn('Öppna','restore()')+btn('Tom tavla','clearBoard()')+'</div><hr>'+btn('Välj koppling','examples()')+' '+btn('Hitta ett fel','demo(true)')+'<p id=feedback></p>')}
function clearBoard(){save();init(true);reset();fit();$('modal').close()}
function localSave(){try{localStorage.setItem('ev1',JSON.stringify(s));$('feedback').textContent='Projekt sparat.'}catch{$('feedback').textContent='Webbläsaren tillåter inte lagring.'}}
function restore(){try{let v=JSON.parse(localStorage.getItem('ev1'));if(!v)throw Error();save();s=v;for(let p of s.parts)if(p.t=='switch')p.name=types.switch[0];s.live=false;reset();fit();$('modal').close()}catch{$('feedback').textContent='Inget sparat projekt hittades.'}}
function help(){dialog('Så fungerar tavlan',`<ol><li>Starta med den tomma centralen eller välj Prova exempel. Klicka på material för att montera. Dra för att flytta och zooma med två fingrar eller mushjulet.</li>
<li>Välj Kabel. Klicka där manteln börjar, lägg böjar och välj Kapa kabel i detaljpanelen. Avmantla båda ändarna. De små hålen på ledarändarna är startpunkter för fortsatt dragning.</li>
<li>Placera klämmor i dosan. Öppna orange spakar, välj Ledare, tryck på ett hål, lägg böjar och välj målhålet. Kapa, skala, för in och fäst. Stäng spakarna.</li>
<li>Välj Flytta och klicka på apparatens ram för att vända den. Tryck på vippan för att slå till. Spänningssätt och välj Mät för att placera två spetsar. Tryck på procenttalet för att återställa vyn.</li></ol>
<p>Övningsmodell för enfas med resistiva laster. Centralens övre och undre anslutning i varje kolumn hör ihop. B10 och JFB använder förenklade momentana trösklar. PE-väg visar förbindelse, inte godkänd skyddsfunktion. Längder är uppskattningar. Samtliga modeller och plintlägen är preliminära.</p>`+btn('Prova exempel','demo()','hi'))}
window.onkeydown=e=>{if(e.target.tagName=='INPUT')return;if(e.key=='Escape')tool('move');if(e.ctrlKey&&e.key=='z')undo(-1);if(e.ctrlKey&&e.key=='y')undo(1)}
init();library();refresh();new ResizeObserver(()=>render()).observe(stage)
