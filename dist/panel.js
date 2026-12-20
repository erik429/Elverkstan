// Keep the old 8-module area in place so saved field wiring stays put.
const board={center:140,left:-100,pitch:40,slots:12,width:540}
const rates=[6,10,13,16,20,25,32]
const isComb=t=>t=='comb1'||t=='comb3'
const rating=p=>p.amps||(p.t=='fuse3'?16:10)
function sizeFuse(p,a){
 p.amps=a;p.name=(p.t=='fuse3'?'Automat 3P B':'Dvärgbrytare B')+a
}
function replaceFuse(a){
 let p=get(sel)
 if(!p||p.t!='fuse'||!rates.includes(a))return
 if(s.live||s.cover)return refresh('Bryt spänningen och öppna fronten först.')
 if(a==rating(p))return
 save();sizeFuse(p,a);p.trip=false;p.on=false;refresh('B'+a+' monterad i frånläge.')
}
function fuseButtons(q){
 let options=rates.filter(a=>('dvärgbrytare säkring automat 1p 1-polig enfas 1-fas b'+a+' '+a+' a '+a+'a').includes(q.toLowerCase().trim()))
 if(!options.length)return ''
 return '<h4>Dvärgbrytare · 1P</h4><div class="ratings">'+options.map(a=>'<button title="Montera B'+a+' · 1 pol" draggable="true" ondragstart="event.dataTransfer.setData(\'text/plain\',\'B'+a+'\')" onclick="add(\'B'+a+'\')">B'+a+'</button>').join('')+'</div>'
}
function fuseControls(p){
 return '<h4>Märkström · 1 pol</h4><div class="ratings">'+rates.map(a=>btn(a+' A','replaceFuse('+a+')',rating(p)==a?'active':'')).join('')+'</div><small>Byt i spänningslöst läge. Förenklad utlösning över märkströmmen.</small>'
}
function combIcon(t){
 return '<svg viewBox="0 0 42 36" aria-hidden="true">'+[0,1,2,3,4,5].map(i=>'<path transform="translate('+(i*7+1)+' 0)" d="M0 19V6h1.7v6h1.6V6H5v13" fill="#e1ae67"/><rect x="'+(i*7+1)+'" y="24" width="5" height="3" fill="'+['#905533','#28333b','#899398'][t=='comb3'?i%3:0]+'"/>').join('')+'<rect y="16" width="42" height="8" rx="1" fill="#edf0eb"/><path stroke="#b3bfbc" d="M1 22h40"/></svg>'
}
function drawComb(p){
 let n=p.w/40,side=p.mounted?1:-1
 for(let i=0;i<n;i++){
 let x=(i-(n-1)/2)*40
 box(x,side*16,20,13,25,4,0xb87b38,1)
 for(let sign of [-1,1]){
 box(x+sign*7,side*28,6,17,26,4,0xd39853,1)
 box(x+sign*7-1,side*28,2,16,27,1,0xf2c080,1)
 }
 }
 box(0,0,p.w-2,27,30,14,0xeaece7,3)
 box(0,-10,p.w-4,2,31,1,0xffffff)
 for(let sign of [-1,1])box(sign*(p.w/2-3),0,5,28,32,12,0xb1babc,1)
 for(let i=0;i<n;i++){
 let x=(i-(n-1)/2)*40,bus=p.t=='comb3'?i%3:0
 box(x,8,24,3,32,1,[0x874624,0x293036,0x838991][bus])
 label('L'+(bus+1),x,-2,10,33)
 }
 hit(0,0,p.w,28,34,{p})
}
function rowLabels(row){
 let y=300+402*row
 group(board.center,y)
 label('RAD '+(row+1)+'   /   12 MODULER',0,-144,11,11)
 for(let i=0;i<12;i++){
 let x=(i-5.5)*40
 label(String(i+1),x,96,10,10)
 if(!s.parts.some(p=>din(p.t)&&p.y==y&&Math.abs(p.x-board.center-x)<p.w/2)){
 box(x,-51,1,20,9,1,0xa5adab)
 box(x,50,1,20,9,1,0xa5adab)
 }
 }
}
function combOptions(p){
 let n=p.w/40,linked=combLinks(p)
 let help=p.t=='comb1'?'Alla gafflar har kontakt med varandra.':'Tre separata banor. Var tredje gaffel hör till samma bana.'
 return '<p>'+help+'</p>'+(p.mounted?'<p>Rad '+(1+(p.y-190)/402)+' · '+linked.length+' poler</p>':'<label>Längd<select onchange="changeComb(+this.value)"><option value="0">Anpassa till automater</option>'+Array.from({length:11},(_,i)=>'<option value="'+(i+2)+'" '+(p.span==i+2?'selected':'')+'>'+(i+2)+' moduler</option>').join('')+'</select></label>')+btn(p.mounted?'Lossa fasskena':'Montera på automater','mountComb()','hi')+'<p>Placera skenan nära rätt grupp. I modellen har automaterna separata anslutningar för gaffel och ledare. Mata via de övre plintarna.</p>'
}
function changeComb(n){
 if(s.live||s.cover)return refresh('Bryt spänningen och öppna fronten först.')
 let p=get(sel);if(p.mounted)return
 save();p.span=n;p.w=40*(n||12);refresh()
}
function mountComb(){
 if(s.live||s.cover)return refresh('Bryt spänningen och öppna fronten först.')
 let q=get(sel)
 if(q.mounted){save();q.mounted=false;q.y-=28;return refresh('Skenan är lossad.')}
 let choices=[]
 for(let row=0;row<(s.rows||1);row++){
 let y=190+row*402
 for(let n=q.span||12;n>=(q.span||2);n--)for(let i=0;i+n<=12;i++){
 let x=board.left+40*i+n*20,w=n*40
 if(s.parts.some(p=>p.mounted&&p.y==y&&Math.abs(p.x-x)<(p.w+w)/2))continue
 let other={...q,x,y,w,mounted:true},links=combLinks(other)
 if(links.length==n)choices.push({x,y,w,n,d:Math.abs(q.x-x),dy:Math.abs(q.y-y)})
 }}
 let best=choices.sort((a,b)=>a.dy-b.dy||b.n-a.n||a.d-b.d)[0]
 if(!best)return refresh('Ingen sammanhängande plats. Välj kortare skena eller montera fler automater.')
 save();Object.assign(q,{x:best.x,y:best.y,w:best.w,mounted:true});refresh('Skenan förbinder '+best.n+' poler. Mata via automaternas övre plintar.')
}
function migratePanel(){
 if(s.panelVersion===2)return false
 let loose=false
 for(let q of s.parts.filter(p=>isComb(p.t))){
 let links=combLinks(q)
 for(let w of s.wires)for(let side of ['a','b']){
 let [id,num]=w[side].split('.')
 if(id!=q.id)continue
 let target=links.find(([k])=>k==w[side])?.[1]
 if(target&&!occupied(target))w[side]=target
 else{
 w[side]='loose'+w.id+'.'+side
 w[side+'Point']=[q.x+(+num-2.5)*40,q.y+45,58];w[side+'Bare']=true;loose=true
 }
 }
 }
 s.panelVersion=2
 return loose
}
