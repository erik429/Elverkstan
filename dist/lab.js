const collection={
 'Central · trefas':{main4:['Huvudbrytare 4P',160,160],rcd4:['JFB 4P · 30 mA',160,160],fuse3:['Automat 3P B16',120,160],pen:['PEN-delning',160,48],comb1:['Fasskena 1-fas',480,36],comb3:['Fasskena 3-fas',480,36]},
 'Styrning':{double:['Dubbeltrapp',142,142],motion:['Rörelsevakt',130,126],dusk:['Skymningsrelä',130,126],coil:['Kontaktor',80,160],pulse:['Impulsrelä',80,160]},
 'Uttag och laster':{dcl:['DCL-uttag',120,112],cee:['CEE 5-pol',152,145],peri:['Perilex',152,145],stove:['Spis',168,150],wash:['Tvättmaskin',136,152],dish:['Diskmaskin',136,152]},
 'WAGO 2273':Object.fromEntries([2,3,4,5].map(n=>['clip'+n,['WAGO 2273-20'+n,24*n+8,54]]))
}
const extra=Object.assign({},...Object.values(collection)),multi=t=>['main4','rcd4','fuse3'].includes(t),coil=t=>['coil','pulse'].includes(t),sensor=t=>['motion','dusk'].includes(t),appliance=t=>['stove','wash','dish'].includes(t)
const feed=['0.0','0.3','0.4'],poles=t=>t=='fuse3'?3:multi(t)?4:t=='fuse'?1:2
function extraEdges(p,pair){
 let {t,on}=p
 if(multi(t)&&on)for(let i=0;i<poles(t);i++)pair(i*2,i*2+1)
 if(t=='pen'||t.startsWith('clip')||t.startsWith('comb'))for(let i=0;i<(t=='pen'?5:t.startsWith('clip')?+t.at(-1):p.w/40);i++)pair(i,'bus'+(t=='comb3'?i%3:0))
 if(t=='double'){pair(0,on?1:2);pair(3,p.second?4:5)}
 if(sensor(t)){pair(0,1,52900);if(p.active)pair(0,2)}
 if(coil(t)){pair(0,1,13225);if(p.active)pair(2,3)}
 if(appliance(t)&&on){
 if(t=='stove')for(let i=0;i<3;i++)pair(i,3,52900/2000)
 else pair(0,1,52900/(t=='wash'?1900:2100))
 }
 if(p.leak)pair(0,t=='stove'?4:2,100000)
}
function upgradeLibrary(q){
 let groups=Object.entries(collection)
 $('list').innerHTML=groups.map(([h,l])=>{
 let list=Object.entries(l).filter(([t,[n]])=>n.toLowerCase().includes(q.toLowerCase())).map(([t,[n]])=>'<button draggable="true" ondragstart="event.dataTransfer.setData(\'text/plain\',\''+t+'\')" onclick="add(\''+t+'\')">'+icon(t=='pen'?'earth':appliance(t)?'out':t.startsWith('clip')?'wag':t=='double'?'crown':t)+n+'</button>').join('')
 return list?'<h4>'+h+'</h4>'+list:''}).join('')+$('list').innerHTML
}
function railSpot(t,x,y,ignore){
 let slots=[],w=types[t][1],bars=bar(t)
 for(let row=0;row<(s.rows||1);row++){
 let v=(bars?460:300)+row*402
 for(let a of bars?[-30,140,310]:Array.from({length:13-w/40},(_,i)=>board.left+w/2+i*40)){
 if(!s.parts.some(p=>p.mounted&&p.y==v-110&&din(t)&&Math.abs(p.x-a)<(p.w+w)/2)&&!s.parts.some(p=>p!=ignore&&p.y==v&&(bars?bar(p.t):din(p.t))&&Math.abs(p.x-a)<(p.w+w)/2))slots.push([a,v])
 }}
 let score=([u,v])=>Math.hypot(u-(x??board.left),v-(y??0))
 return slots.sort((a,b)=>score(a)-score(b))[0]
}
function railExtra(row){
 group(board.center,342+row*402)
 box(0,0,540,404,2,7,white,8);box(0,0,510,380,6,3,0xd7dbd9,6)
 box(0,-42,488,66,9,3,metal);box(0,118,488,34,10,4,metal)
 for(let i of [-1,1])box(0,-42+i*30,488,7,14,5,white)
 for(let i=-5;i<=5;i++)box(i*40,-42,23,9,10,1,0x697479,4)
 hit(0,0,540,400,3,{id:'panel'});rowLabels(row)
}
function newModel(p){
 let {t,on,w,h}=p
 if(t=='src'){
 box(0,0,324,54,15,12,dark,7);label(s.tnc?'TN-C':'TN-S',-117,-6,12,16,white);label('230/400 V',-117,10,10,16,white)
 ;[0,3,4,1,2].forEach((i,j)=>{if(!s.tnc||i!=2)port(p,i,j*47-63,7,['L1','L2','L3',s.tnc?'PEN':'N','PE'][j],18,-17)})
 return}
 if(t=='double'){
 if(p.front){switchModel({...p,t:'crown'});return}
 box(0,0,w,h,20,10,white,9);box(0,0,128,128,22,3,metal,4);box(0,0,112,107,30,7,0xb7d2ab,8)
 for(let i=0;i<2;i++){let x=i?28:-28;port(p,3*i,x,34,'L',33);for(let j of [1,2])port(p,i*3+j,x+(j==1?-12:12),-32,'↑',33,16)}
 label('DUBBELTRAPP',0,0,9,33);return}
 if(isComb(t))return drawComb(p)
 if(t=='pen'||t.startsWith('clip')){
 let clip=t.startsWith('clip'),pen=t=='pen',n=clip?+t.at(-1):pen?5:6
 box(0,0,w,h,24,12,clip?0xb5c4c6:pen?green:white,5)
 box(0,-11,w-3,19,26,3,clip?[0,0,white,orange,0xc43228,0xfaac28][n]:pen?0xf9d627:brass)
 label(clip?'2273-20'+n:pen?'PEN   /   PE   /   N':p.name,0,-12,clip?8:11,27)
 for(let i=0;i<n;i++){let x=(i-(n-1)/2)*(t.startsWith('comb')?40:(w-26)/(n-1));port(p,i,x,11,'',28)
 }
 return}
 if(din(t)){
 let n=coil(t)?2:poles(t)
 box(0,0,w-2,160,24,16,white,4)
 for(let i=0;i<n;i++){
 let x=(i-(n-1)/2)*40
 for(let j of [0,1]){port(p,2*i+j,x,j?65:-65,coil(t)?['A1','A2','1','2'][i*2+j]:i==3?'N':String(2*i+1+j),26,j?-15:15);screw(x,j?40:-40,27)}}
 box(0,0,w-3,64,35,11,white,3);box(0,-27,w-4,9,36,2,green);label(p.name,0,-14,10,37)
 if(coil(t)){label(p.active?'SLUTEN':'ÖPPEN',0,9,11,38,p.active?green:dark)}
 else{box(0,9,w-18,28,37,2,dark,4);box(0,on?3:15,w-14,15,44,7,t=='main4'?0xc23d29:black,3);label(on?'I':'O',0,on?3:15,10,45,white);hit(0,9,w,36,46,{p,op:'toggle'})}
 return}
 box(0,0,w,h,22,15,white,9)
 let five=['peri','cee','stove'].includes(t),names=five?['L1','L2','L3','N','PE']:['L','N',sensor(t)?'↑':'PE']
 if(t=='stove'){box(0,-19,152,91,26,3,black,4);for(let i of [-1,1])for(let j of [-1,1]){disk(36*i,21*j-18,19,27,1,metal);disk(36*i,21*j-18,17,28,1,net.P(p)>5?0xc94822:dark)}}
 else if(t=='wash'||t=='dish'){
 box(0,-46,118,23,26,4,metal,3);disk(42,-46,8,28,2,white);label(t=='wash'?'TVÄTT':'DISK',-20,-45,10,28)
 if(t=='wash'){disk(0,-3,34,27,5,metal);disk(0,-3,27,29,2,dark);disk(-5,-7,17,30,1,0x517591)}
 else box(0,-12,97,11,28,5,dark,4)
 }else if(sensor(t)){disk(0,-17,33,26,5,metal);disk(0,-17,29,31,5,p.on?0xffdc86:white);label(t=='motion'?'PIR':'LUX',0,-16,11,33);hit(0,-17,56,56,37,{p,op:'toggle'})}
 else {disk(0,-18,35,26,5,t=='cee'?0xc33229:metal);disk(0,-18,29,28,3,white);for(let i=0;i<names.length;i++)disk(17*Math.sin(i*6.28/names.length),-18+17*Math.cos(i*6.28/names.length),5,30,2,black)}
 if(appliance(t)){disk(-w/2+13,-h/2+12,7,32,3,on?green:dark);hit(0,-18,w-10,81,39,{p,op:'toggle'})}
 names.forEach((v,i)=>port(p,i,(i-(names.length-1)/2)*28,h/2-13,v,32,-14))
}
function extraInfo(p){
 let h='',t=p.t
 if(!t)return wireInfo(p)
 if(sockets.includes(t))h+=socketInfo(p)
 if(s.parts.some(q=>q.plug==p.id))h+='<p>Stickpropp ansluten. Dra ur den vid uttaget före omkoppling.</p>'
 if(t=='src')return btn('Central och grupper','central()')
 if(t=='double')h+=btn('Växla vänster','act("toggle",0)')+btn('Växla höger','act("toggle",1)')
 if(sensor(t))h+=btn((t=='motion'?'Rörelse':'Mörker')+(p.on?' · Ja':' · Nej'),'act("toggle")')
 if(appliance(t))h+=btn(p.on?'Stäng av':'Starta','act("toggle")','hi')
 if(coil(t)||sensor(t))h+='<p>Kontakt '+(p.active?'sluten':'öppen')+'</p>'
 if(t=='fuse')h+=fuseControls(p)
 if(['fuse','fuse3'].includes(t))h+='<label>Gruppnamn<input maxlength=38 value="'+safe(p.tag||'')+'" onchange="save();get(sel).tag=this.value"></label>'+btn('Gruppförteckning','central()')
 if(t=='cable')h+=btn(p.behind?'Lägg framför':'Dra bakom','layer()')
 if(t=='pen')h+='<p>Gemensam förbindelse för PEN-delning i modellen.</p>'
 if(t.startsWith('clip'))h+='<p>Insticksklämma för entrådig ledare i övningen.</p>'
 if(t=='lamp'||appliance(t))h+=btn(p.leak?'Ta bort isolationsfel':'Simulera 100 kΩ till PE','faultLeak()')
 if(isComb(t))h+=combOptions(p)
 if(t=='cable')return h+'<h4>Ström per ledare</h4>'+net.edges.filter(e=>e.p===p).map((e,i)=>names[cores(p)[i]]+' · '+e.amps.toFixed(3)+' A').join('<br>')
 return h+'<p>'+net.I(p).toFixed(3)+' A · '+net.P(p).toFixed(2)+' W</p>'
}
function faultLeak(){if(s.live)return refresh('Bryt spänningen först.');save();get(sel).leak=!get(sel).leak;refresh()}
function safe(a){return String(a).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;')}
function central(){
 let groups=s.parts.filter(p=>['fuse','fuse3'].includes(p.t)).sort((a,b)=>a.y-b.y||a.x-b.x)
 dialog('Central och grupper','<h4>Inkommande matning</h4>'+['TN-S','TN-C med PEN'].map((v,i)=>btn(v,'systemChange('+i+')',!!s.tnc==!!i?'hi':'')).join(' ')+'<h4>Antal rader · 12 moduler per rad</h4>'+[1,2,3,4].map(n=>btn(n,'rows('+n+')',(s.rows||1)==n?'hi':'')).join(' ')+
 '<p id="reason"></p>'+btn(s.cover?'Öppna front':'Stäng front','cover();$("modal").close()')+' '+btn('Visa allt','overview();$("modal").close()')+'<hr><h3>Gruppförteckning</h3>'+ (groups.map((p,i)=>{
 let phases=feed.map((k,j)=>[0,2,4].some(a=>net.path(k,p.id+'.'+a))?'L'+(j+1):'').filter(Boolean)
 let loads=s.parts.filter(q=>(appliance(q.t)||['out','lamp','cee','peri','dcl'].includes(q.t))&&[1,3,5].some(j=>[0,1,2].some(k=>net.path(p.id+'.'+j,q.id+'.'+k))))
 return '<p><b>'+(i+1)+' · '+safe(p.tag?p.tag+' · B'+rating(p):p.name)+'</b><br>Rad '+(1+Math.round((p.y-300)/402))+' · '+(phases.join(' / ')||'Fas ej spårbar')+' · '+net.I(p).toFixed(2)+' A<br>'+loads.map(q=>q.name).join(', ')+'</p>'
 }).join('')||'<p>Montera en automat för att skapa första gruppen.</p>')+'<small>Spårar slutna förbindelser. Öppna kontakter kan dölja laster. Alla plintlägen är preliminära.</small>')
}
function systemChange(i){
 if(s.live||s.wires.some(w=>[w.a,w.b].some(k=>['0.1','0.2'].includes(k))))return $('reason').textContent='Bryt spänningen och lossa N, PE eller PEN från matningen före systembyte.'
 save();s.tnc=!!i;refresh();central()
}
function rows(n){
 if(s.live||s.parts.some(p=>(din(p.t)||bar(p.t)||p.mounted)&&p.y>500+402*(n-1)))return $('reason').textContent='Bryt spänningen och töm rader som ska tas bort.'
 save();s.rows=n;s.cover=false;overview();central()
}
function overview(){let h=690+402*((s.rows||1)-1);cx=420;cy=h/2;angle=0;scale=Math.min(W/1160,H/h)/base;refresh()}
function threeDemo(){
 save();init(true);reset();s.sample='three'
 let j=part('rcd4',140,300),f=part('fuse3',300,300),b=part('bar',135,460),e=part('earth',305,460),l=part('stove',799,340)
 j.on=f.on=l.on=true
 function wire(p,i,q,k,c,...pts){s.wires.push({id:s.next++,a:p.id+'.'+i,b:q.id+'.'+k,c,pts,len:2,area:2.5,fixed:true,kind:'FQ'})}
 for(let i=0;i<4;i++)wire(get(0),[0,3,4,1][i],j,i*2,i,[151+47*i,128+13*i],[80+i*40,158+i*10])
 for(let i=0;i<3;i++){wire(j,2*i+1,f,i*2,i,[80+i*40,410-i*13],[233+i*40,396-i*12],[225+i*40,190-i*12]);wire(f,2*i+1,l,i,i,[265+i*43,405+i*20],[553+i*33,407+i*22])}
 wire(j,7,b,0,3,[184,423],[76,430]);wire(get(0),2,e,0,4,[395,112],[401,416],[263,430])
 wire(b,1,l,3,3,[117,544],[718,529]);wire(e,1,l,4,4,[275,512],[879,506])
 $('modal').close();hide();fit();refresh('Spänningssätt. Mät mellan faserna eller välj tången och tryck på en ledare.')
}
function combLinks(q){
 if(!q.mounted)return []
 let linked=[]
 for(let i=0;i<q.w/40;i++){
 let x=q.x-q.w/2+20+i*40
 for(let f of s.parts.filter(p=>['fuse','fuse3'].includes(p.t)&&p.y==q.y+110)){
 for(let j=0;j<poles(f.t);j++)if(f.x-f.w/2+20+40*j==x)linked.push([q.id+'.'+i,f.id+'.'+j*2])
 }
 }
 return linked
}
function occupied(k){return s.parts.some(q=>q.plug!=null&&k.startsWith(q.plug+'.'))||s.wires.some(w=>w.a==k||w.b==k)}
const sockets=['cee','peri','dcl']
function canPlug(socket,p){
 return socket.t=='dcl'?p.t=='lamp':p.t=='stove'
}
function plugLoad(id){
 let q=get(sel),p=get(id)
 if(!q||!sockets.includes(q.t))return
 if(!p&&id!=null)return
 if(p&&(!canPlug(q,p)||s.parts.some(a=>a.plug==p.id)||s.wires.some(w=>[w.a,w.b].some(k=>k.startsWith(p.id+'.')))))return refresh('Välj en ledig last utan anslutna ledare.')
 save();q.plug=p?.id;refresh()
}
function socketInfo(q){
 let p=get(q.plug),loads=s.parts.filter(a=>canPlug(q,a)&&!s.parts.some(b=>b.plug==a.id)&&!s.wires.some(w=>[w.a,w.b].some(k=>k.startsWith(a.id+'.'))))
 if(p)return '<p>'+p.name+' #'+p.id+' · '+net.P(p).toFixed(1)+' W</p>'+btn('Dra ur stickpropp','plugLoad()')
 return '<h4>Anslut stickpropp</h4>'+(loads.map(a=>btn(a.name+' #'+a.id,'plugLoad('+a.id+')')).join('')||'<p>Placera först en ledig '+(q.t=='dcl'?'taklampa':'spis')+' på tavlan.</p>')
}
function plugDrawing(){
 for(let q of s.parts)if(get(q.plug)){
 let p=get(q.plug),a=[q.x,q.y-15,33],b=[p.x-48,p.y-48,25]
 line([a,[q.x-46,q.y-100,48],[p.x-98,p.y-103,48],b],dark,6)
 group(q.x,q.y-15);disk(0,0,26,42,10,q.t=='cee'?0xb83424:white);disk(0,0,18,44,2,dark);label('IN',0,0,9,46,white)
 }
}
