let dial=0,device=0,clamped=null,measured='',result='',overlay,raf,beeper,chosenTip=null,clampPt
const kits=[['Multimeter','V~','Ω','SUM'],['Tvåpolig provare','V~','SUM'],['Strömtång','A~'],['Installationstestare','R PE','ISO'],['JFB-testare','30 mA','150 mA','Ramp']]
const setting=()=>kits[device][dial+1]
function meterMenu(){
 dialog('Mätinstrument',kits.map(([name,...rest],i)=>'<p>'+btn(name,'pickKit('+i+')')+' &nbsp; '+rest.join(' · ')+'</p>').join('')+'<small>Övningsvärden. Resistans och isolation kräver en spänningslös tavla. JFB-tiderna följer en förenklad modell.</small>')
}
function pickKit(i){
 $('modal').close();device=i;dial=0;clamped=null;result='';chosenTip=null;tool('meter')
}
function turnDial(n=1){
 dial=(dial+n+kits[device].length-1)%(kits[device].length-1)
 result='';refresh()
}
function sound(){
 try{beeper??=new AudioContext();beeper.resume();let a=beeper.createOscillator(),v=beeper.createGain();v.gain.value=.055;a.frequency.value=1420;a.connect(v).connect(beeper.destination);a.start();a.stop(beeper.currentTime+.18)}catch{}
}
function meterClick(h,pt){
 if(device==2){
 let target=get(h?.id)
 if(!target||target.t)return refresh('Sätt tången runt en enskild ledare.')
 clamped=target.id;clampPt=pt;return refresh()
 }
 if(!h?.k)return refresh('Placera spetsen på ett anslutningshål.')
 result=''
 if(chosenTip!=null){probe[chosenTip]=h.k;chosenTip=null}
 else{if(probe.length==2&&probe[0]&&probe[1])probe=[];if(!probe[0])probe[0]=h.k;else probe[1]=h.k}
 refresh()
 if(setting()=='SUM'&&!s.live&&probe[0]&&probe[1]&&net.resistance(...probe)<30)sound()
}
function reading(){
 if(device==2)return get(clamped)?net.I(get(clamped)).toFixed(3)+' A':'Välj ledare'
 if(!probe[0]||!probe[1])return '— — —'
 let u=net.U(...probe),m=setting()
 if(m=='V~')return Number.isFinite(u)?u.toFixed(1)+' V':'OL'
 if(device==4)return result||'Tryck TEST'
 if(s.live)return 'Bryt först'
 let r=net.resistance(...probe)
 if(m=='ISO')return r>=2e8?'>200 MΩ':(r/1e6).toFixed(3)+' MΩ'
 if(!isFinite(r))return 'OL'
 return m=='SUM'?(r<30?'Kontakt':'Avbrott'):r.toFixed(3)+' Ω'
}
function tripTest(){
 let [a,b]=probe,u=net.U(a,b)
 if(!s.live||!a||!b||!(u>180&&u<270)){result='Kontrollera V';return refresh()}
 let values=dial==2?Array.from({length:36},(_,i)=>i+10):[dial?150:30]
 result='Ingen utlösning'
 for(let ma of values){
 let copy=structuredClone(s)
 copy.injection=[a,b,u/(ma/1000*1.001)]
 solve(copy)
 let trips=copy.parts.filter(q=>['rcd','rcd4'].includes(q.t)&&q.trip&&get(q.id).on)
 if(!trips.length)continue
 save();for(let q of trips){get(q.id).on=false;get(q.id).trip=true}
 result=ma+' mA · '+Math.round(9+20*30/ma)+' ms';break
 }
 refresh()
}
function instrument(){
 let box=$('meterbox')
 if(!box)return
 box.hidden=mode!='meter'
 if(box.hidden)return
 $('metername').textContent=kits[device][0];$('display').textContent=reading();$('scale').textContent=setting()
 $('knob').style.transform='rotate('+(-65+dial*65)+'deg)'
 $('leads').hidden=device==2;$('testing').hidden=device!=4
 $('knob').disabled=kits[device].length==2
 $('meterHint').textContent=device==2?'Tryck på en ledare':device==4?'Simulerad tid · välj två plintar':setting()=='ISO'?'Ideal isolation utan inlagt fel':'Tryck på två plintar'
}
function instrumentsInit(){
 let box=$('meterbox')
 let move
 $('handle').onpointerdown=e=>{let b=box.getBoundingClientRect();move=[e.clientX-b.left,e.clientY-b.top];e.target.setPointerCapture(e.pointerId)}
 $('handle').onpointermove=e=>{if(!move)return;let b=stage.getBoundingClientRect();box.style.left=Math.max(0,Math.min(W-box.offsetWidth,e.clientX-b.left-move[0]))+'px';box.style.top=Math.max(0,Math.min(H-box.offsetHeight,e.clientY-b.top-move[1]))+'px';box.style.right='auto';paint()}
 $('handle').onpointerup=$('handle').onpointercancel=()=>move=null
 let dragging=false,knob=$('knob')
 knob.onpointerdown=e=>{if(knob.disabled)return;dragging=[e.clientX,e.clientY,dial];knob.setPointerCapture(e.pointerId)}
 knob.onpointermove=e=>{if(!dragging)return
 let delta=e.clientX-dragging[0]-e.clientY+dragging[1]
 if(Math.abs(delta)>10){dragging[3]=true;dial=Math.min(kits[device].length-2,Math.max(0,dragging[2]+Math.round(delta/22)));result='';refresh()}}
 knob.onpointerup=e=>{if(dragging&&!dragging[3])turnDial();dragging=false}
 knob.onkeydown=e=>{if(['ArrowRight','ArrowLeft','Enter',' '].includes(e.key))turnDial(e.key=='ArrowLeft'?-1:1)}
 overlay=$('overlay')
}
function follow(id){trace=id;visual=true;hide();refresh('Markerad förbindelse visas i turkos.')}
function xray(){visual=!visual;trace=null;refresh()}
function paint(){
 if(!overlay)return
 if(raf)cancelAnimationFrame(raf)
 let a=overlay.getContext('2d')
 if(overlay.width!=Math.round(W*dpr)||overlay.height!=Math.round(H*dpr)){overlay.width=W*dpr;overlay.height=H*dpr}
 a.setTransform(dpr,0,0,dpr,0,0);a.clearRect(0,0,W,H)
 if(!visual&&mode!='meter')return
 let screen=([x,y,d=54])=>[W/2+(x-cx)*z,H/2+((y-cy)*Math.cos(angle)-d*Math.sin(angle))*z]
 function tag(str,pos,c='#caf66b'){
 let [x,y]=screen(pos);a.font='bold 11px system-ui';let width=a.measureText(str).width+10
 a.fillStyle='#13202aee';a.fillRect(x-width/2,y-9,width,17);a.fillStyle=c;a.textAlign='center';a.fillText(str,x,y+3)
 }
 function path(pts,c,w,animate=false){
 if(!pts.length)return
 a.beginPath();for(let v of pts)a.lineTo(...screen(v));a.strokeStyle=c;a.lineWidth=w
 if(animate){a.setLineDash([4,13]);a.lineDashOffset=12*Math.sin(performance.now()/220)}
 a.stroke();a.setLineDash([])
 }
 if(visual){
 let marked=new Set(),target=get(trace)
 if(target&&!target.t){marked.add(target.a);marked.add(target.b)
 for(let k of marked)for(let e of net.edges)if(e.r<5){if(k==e.a)marked.add(e.b);if(k==e.b)marked.add(e.a)}}
 for(let w of s.wires){
 let pts=painted.get(w.id);if(!pts?.length)continue
 let hot=net.V[w.a]>50||net.V[w.b]>50,tracked=marked.has(w.a)||marked.has(w.b),amps=net.I(w)
 if(hot||tracked)path(pts,tracked?'#00ffda':'#ff533d',Math.max(3,5*z))
 if(amps>.0005)path(pts,'#fcffda',Math.max(2,3*z),true)
 if(scale>1.3||sel==w.id||tracked||amps>.001)tag(amps.toFixed(3)+' A',pts[Math.floor(pts.length/2)],tracked?'#33ffde':'#fff')
 }
 for(let e of net.edges){
 let p=e.p
 if((rocker(p.t)||coil(p.t)||din(p.t)||smart(p.t))&&ports[e.a]&&ports[e.b]&&e.r<2)path([ports[e.a],ports[e.b]],'#00ffda',3)
 if(p.t=='cable'&&marked.has(e.a))path(p.pts,'#00ffda',4)
 }
 for(let p of s.parts){
 if(p.front&&rocker(p.t)){
 let pair=(x1,y1,x2,y2)=>path([[p.x+x1,p.y+y1,45],[p.x+x2,p.y+y2,45]],'#007f74',4)
 if(p.t=='cross')for(let j of [-1,1])pair(j*22,29,(p.on?-j:j)*22,-29)
 else if(p.t=='double')for(let i=0;i<2;i++){let x=i?24:-24;pair(x,24,x+(p[chan(i)]?-13:13),-24)}
 else if(p.t=='switch')pair(0,28,p.on?-26:26,-28)
 else{if(p.on)pair(0,28,-24,-28);if(p.second)pair(0,28,24,-28)}
 }
 if(p.t!='cable'&&(appliance(p.t)||['out','lamp'].includes(p.t)||net.P(p)>.01))tag(net.P(p).toFixed(1)+' W',[p.x,p.y-p.h/2-12,30])
 }
 }
 if(mode=='meter'){
 let b=$('meterbox').getBoundingClientRect(),r=stage.getBoundingClientRect()
 if(device==2&&clampPt&&get(clamped)){a.beginPath();a.arc(...screen(clampPt),15,0,Math.PI*2);a.strokeStyle='#ffae2c';a.lineWidth=7;a.stroke()}
 else probe.forEach((k,i)=>{if(!ports[k])return
 let [x,y]=screen(ports[k]),c=i?'#1c2633':'#df3429'
 a.beginPath();a.moveTo(b.left-r.left+(i?115:44),b.bottom-r.top-15);a.quadraticCurveTo(x+65,y+105,x+10,y+19);a.strokeStyle=c;a.lineWidth=3;a.stroke()
 a.beginPath();a.moveTo(x,y);a.lineTo(x+16,y+28);a.lineWidth=6;a.stroke();a.fillStyle='#fff';a.beginPath();a.arc(x,y,3,0,7);a.fill()
 })
 }
 if(visual&&s.live)raf=requestAnimationFrame(paint)
}
