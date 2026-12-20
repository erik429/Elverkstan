const rocker=t=>['switch','cross','crown','push','double'].includes(t)
const smart=t=>['dim1','dim2','rel2'].includes(t)
const channels=p=>p.t=='dim1'?1:2
const chan=i=>i?'second':'on'
function switchModel(p){
 let t=p.t,dual=t=='crown',cross=t=='cross',push=t=='push'
 box(0,0,142,142,20,13,white,9);box(0,0,126,126,22,3,metal,7)
 for(let j of [-1,1]){screw(56*j,0,26);box(0,56*j,35,6,24,2,dark,3)}
 if(p.front){
 box(0,0,118,118,28,5,white,6);box(0,0,102,102,30,3,dark,5)
 for(let i=0;i<=(dual?1:0);i++){
 let x=dual?(i?25:-25):0,v=p[chan(i)],w=dual?48:99
 let m=box(x,0,w,98,40,10,white,4);if(m)m.rotation.x=v?.1:-.1
 box(x,v?-34:34,16,3,45,2,v?green:metal)
 if(push)label('●',0,0,11,45,metal)
 hit(x,0,w,100,62,{p,op:'toggle',i})
 }
 return
 }
 box(0,0,109,101,28,6,0xc0dbac,5)
 function pair(i,x,y,name){
 label(name,x,y+(y>0?-15:15),11,32)
 for(let j=0;j<2;j++)port(p,i+j,x,y+(j?10:-10),'',34)
 }
 function output(i,x){port(p,i,x,-36,'↑',34,16)}
 if(cross){
 output(0,-32);output(1,32);port(p,2,-32,36,'↓',34,-16);port(p,3,32,36,'↓',34,-16)
 label(p.on?'╲ ╱':'│  │',0,0,15,32)
 }else{
 output(1,-34);if(!push)output(2,34)
 for(let [i,x,n] of [[4,-34,'X'],[6,0,'X']]){
 box(x,33,26,43,30,2,0xa0bc90,5);pair(i,x,33,n)}
 box(34,33,26,43,30,2,0xa0bc90,5)
 port(p,0,34,23,'',34);port(p,3,34,43,'',34);label('L',34,7,11,35)
 label(dual?'KRON':push?'TRYCK':'TRAPP',0,-8,8,33)
 if(t=='switch'){
 box(p.on?-12:12,-23,7,3,33,1,green)
 }
 }
}
function puck(p){
 box(0,0,128,112,22,11,0x235c98,23);box(0,-3,122,103,26,4,0x327cc3,19)
 for(let i of [-1,1])screw(49*i,-29,29)
 label('plejd',0,-29,18,29,white);label(p.t=='dim1'?'DIM-01':p.t=='dim2'?'DIM-02':'REL-02',0,-9,9,29,white)
 disk(-41,-8,3,28,2,p.powered?0xabff62:dark)
 box(0,26,125,44,31,5,white,5)
 let a=channels(p)==1?['L','N','1','2','↗']:['L','N','1','2','↗','↗']
 a.forEach((v,i)=>port(p,i,(i-(a.length-1)/2)*20,33,v,33,-17))
}
function newInfo(p){
 const toggle=(i,title)=>btn(title,'act("toggle",'+i+')',p[chan(i)]?'hi':'')
 if(smart(p.t)){
 let h='<small>Virtuell Plejd-app</small><p>'+(p.powered?'● Ansluten':'Utan matning')+'</p>'
 for(let i=0;i<channels(p);i++){
 h+=toggle(i,'Kanal '+(i+1)+(p[chan(i)]?' · Till':' · Från'))
 if(p.t!='rel2')h+='<input type="range" min="5" max="100" aria-label="Dimring '+(i+1)+'" value="'+(p.levels?.[i]||100)+'" oninput="this.nextElementSibling.textContent=this.value+\' %\'" onchange="dim('+i+',this.value)"><small>'+(p.levels?.[i]||100)+' %</small>'
 }
 return h+'<p>1 och 2 är styringångar för tryckknappar. '+(channels(p)==1?'Båda styr samma utgång.':'Varje ingång styr motsvarande pil från vänster.')+'</p><small>Förenklad puck. Plintordning och dimning är preliminära.</small>'
 }
 let h=p.t=='crown'?toggle(0,'Vänster · '+(p.on?'Till':'Från'))+toggle(1,'Höger · '+(p.second?'Till':'Från')):toggle(0,p.t=='push'?'Tryck':p.t=='cross'?(p.on?'Korsat · Växla':'Rakt · Växla'):(p.on?'Vänster pil · Växla':'Höger pil · Växla'))
 return h+(p.t=='cross'?'<p>Växlar mellan raka och korsade mellantrådar.</p>':'<p>De två hålen ovanför varandra i varje X hör ihop. X-grupperna är separata. L har också två hål.</p><small>Övningsmodell. X innebär inte att en verklig plint är godkänd för PE.</small>')
}
function dim(i,v){
 let p=get(sel);if(!p?.powered)return refresh('Pucken behöver matning.')
 save();p.levels??=[100,100];p.levels[i]=Number(v);p[chan(i)]=true;refresh()
}
function examples(){
 dialog('Välj koppling','<p>Färdigkopplade övningar. Spänningssätt och prova vipporna. Ångra för att få tillbaka din tavla.</p>'+[
 ['three','Trefas · spis och JFB'],['single','Trapp som enpolig'],['loop','Vidarekoppling till uttag'],['stairs','Trapp · två platser'],['cross','Kors · tre platser'],['crown','Kron · två lampor'],['dim1','Plejd DIM-01'],['dim2','Plejd DIM-02'],['rel2','Plejd REL-02']
 ].map(([k,v])=>'<div style="margin:6px 0">'+btn(v,'sample("'+k+'")')+'</div>').join(''))
}
function sample(t){
 if(t=='three')return threeDemo()
 demo();hide()
 if(t=='single')return
 let p=get(2),out=get(3),lamp=get(4),a=get(10),b=get(11),c=get(12)
 s.wires.splice(13);s.parts=s.parts.filter(q=>q.id!=13&&(t=='loop'||q.id!=3))
 const link=(x,i,y,j,color,...pts)=>s.wires.push({id:s.next++,a:x.id+'.'+i,b:y.id+'.'+j,c:color,area:1.5,len:1,fixed:true,pts})
 const set=(q,t,x,y)=>Object.assign(q,{x,y,t,name:types[t][0],front:true})
 function bus(q){get(1).w=308;q.x=q==b?670:534;q.n=5;q.w=125;q.name='WAGO 221-415'}
 function load(l,i){
 link(b,i,l,1,3,[762,193+i*12],[l.x-29,l.y+93])
 if(i==2)link(c,i,l,2,4,[583,319],[956,370],[970,592],[912,614]);else link(c,i,l,2,4,[592,332+i*10],[l.x+57,l.y+98])
 }
 load(lamp,1)
 if(t=='loop'){
 set(p,'switch',538,505);p.front=false
 link(a,1,p,0,0,[593,208],[593,505]);link(p,3,out,0,0,[681,548],[755,466])
 link(b,2,p,4,3,[705,304],[490,380],[469,509]);link(p,5,out,1,3,[502,607],[888,607])
 link(c,2,p,6,4,[540,401]);link(p,7,out,2,4,[540,584],[911,574],[906,456])
 link(p,1,lamp,0,6,[466,407],[782,401])
 }else if(t=='stairs'||t=='cross'){
 set(p,'switch',500,510);let last=set(part('switch',0,0),'switch',867,510)
 link(a,1,p,0,0,[597,203],[589,418],[541,422])
 link(last,0,lamp,0,6,[953,545],[953,304])
 let mid=t=='cross'?set(part('cross',0,0),'cross',685,510):null
 for(let i=0;i<2;i++){
 if(mid){link(p,i+1,mid,i,6+i,[507,389+26*i],[639+i*68,389+26*i]);link(mid,2+i,last,i+1,6+i,[665+i*58,596+20*i],[779+i*11,596+20*i],[784+i*13,421-i*26],[839+64*i,421-i*26])}
 else link(p,i+1,last,i+1,6+i,[488+i*64,380+i*32],[840+i*64,380+i*32])
 }
 }else{
 let two=t!='dim1',bulb
 if(two){bus(b);bus(c);bulb=part('lamp',875,510);load(bulb,2)}
 if(t=='crown'){
 set(p,'crown',567,508)
 link(a,1,p,0,0,[604,226],[607,392]);link(p,1,lamp,0,6,[488,374],[768,374]);link(p,2,bulb,0,7,[689,452],[738,572])
 }else{
 set(p,'push',487,513)
 let d=part(t,677,411)
 bus(a);bus(b)
 link(a,1,d,0,0,[506,218],[610,356]);link(b,3,d,1,3,[718,243],[647,342])
 link(a,2,p,0,0,[598,222],[586,550]);link(p,1,d,2,6,[449,401],[606,395])
 link(d,4,lamp,0,7,[775,425],[782,284])
 if(two){let q=set(part('push',0,0),'push',674,562)
 link(a,3,q,0,0,[601,232],[606,618]);link(q,1,d,3,6,[623,475]);link(d,5,bulb,0,7,[776,467],[795,577])}
 }
 }
 s.sample=t;refresh(t=='loop'?'L och varje X har två hål. Följ ledarna till uttaget.':'Spänningssätt och prova varje vippa.')
}
