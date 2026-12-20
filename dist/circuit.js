// Resistive single-phase training network. Every terminal has a separate node.
function solve(s,depth=0){
 let edges=[],nodes=new Set(['0.0','0.1','0.2']),key=(p,i)=>p.id+'.'+i
 function link(a,b,r,p){nodes.add(a);nodes.add(b);edges.push({a,b,r,p})}
 for(let p of s.parts){
 let k=i=>key(p,i),pair=(a,b,r=.001)=>link(k(a),k(b),r,p)
 if(p.t=='bar'||p.t=='earth'||p.t=='wag')for(let i=0;i<p.n;i++)if(!p.open[i])pair(i,'bus')
 if(rocker(p.t)){
 if(p.t=='cross'){pair(0,p.on?3:2);pair(1,p.on?2:3)}
 else{
 for(let [a,b] of [[0,3],[4,5],[6,7]]){pair(a,b);edges.at(-1).through=true}
 if(p.t=='switch')pair(0,p.on?1:2)
 else {if(p.on)pair(0,1);if(p.t=='crown'&&p.second)pair(0,2)}
 }}
 if(smart(p.t)&&p.powered)for(let i=0;i<channels(p);i++)if(p[chan(i)])pair(0,4+i)
 if(p.on){
 if(['main','fuse','rcd','switch'].includes(p.t))pair(0,1)
 if(['main','rcd'].includes(p.t))pair(2,3)
 }
 if(p.t=='lamp'||p.t=='out'&&p.watts)pair(0,1,52900/p.watts/(p.light||1))
 if(p.t=='cable')for(let i=0;i<p.n;i++)pair(i,i+p.n,.0175*p.len/p.area)
 }
 for(let w of s.wires)if(w.fixed)link(w.a,w.b,.0175*w.len/w.area+.001,w)
 let fixed={'0.0':s.live?230:0,'0.1':0,'0.2':0},known=new Set(Object.keys(fixed))
 for(let i=0;i<nodes.size;i++)for(let {a,b} of edges)if(known.has(a)||known.has(b)){known.add(a);known.add(b)}
 let free=[...known].filter(k=>!(k in fixed)),n=free.length,A=free.map(()=>new Float64Array(n+1))
 for(let {a,b,r} of edges)for(let [x,y] of [[a,b],[b,a]]){
 let i=free.indexOf(x),j=free.indexOf(y);if(i<0)continue
 A[i][i]+=1/r;if(j>=0)A[i][j]-=1/r;else A[i][n]+=fixed[y]/r
 }
 for(let i=0;i<n;i++){
 let d=A[i][i];for(let j=i;j<=n;j++)A[i][j]/=d
 for(let k=0;k<n;k++)if(i!=k&&A[k][i]){let c=A[k][i];for(let j=i;j<=n;j++)A[k][j]-=c*A[i][j]}
 }
 let V={...fixed};free.forEach((k,i)=>V[k]=A[i][n])
 let I=p=>edges.filter(e=>e.p===p).reduce((a,e)=>a+((V[e.a]-V[e.b])/e.r||0),0)
 function path(a,b,pe=false){
 let seen=new Set([a]);for(let x of seen)for(let e of edges)if(e.r<5&&(!pe||e.through||!rocker(e.p.t)&&!smart(e.p.t)&&!['lamp','out','switch','main','rcd','fuse'].includes(e.p.t))){if(e.a==x)seen.add(e.b);if(e.b==x)seen.add(e.a)}return seen.has(b)
 }
 let changed=false
 let devices=s.parts.filter(p=>smart(p.t))
 for(let p of devices){
 let k=i=>key(p,i),powered=s.live&&Math.abs(V[k(0)]-V[k(1)])>180
 if(!!p.powered!==powered){p.powered=powered;changed=true}
 p.pressed??=[false,false]
 for(let i=0;i<2;i++){
 let active=powered&&Math.abs(V[k(2+i)]-V[k(1)])>180
 if(active&&!p.pressed[i]){let field=chan(i%channels(p));p[field]=!p[field];changed=true}
 p.pressed[i]=active
 }}
 for(let p of s.parts.filter(p=>p.t=='lamp')){
 let value=1
 for(let d of devices)if(d.powered&&d.t!='rel2')for(let i=0;i<channels(d);i++)if(d[chan(i)]){
 let seen=new Set([key(d,4+i)])
 for(let a of seen)for(let e of edges)if(e.r<5&&!smart(e.p.t)){if(e.a==a)seen.add(e.b);if(e.b==a)seen.add(e.a)}
 if(seen.has(key(p,0))||seen.has(key(p,1)))value=(d.levels?.[i]||100)/100
 }
 if(value!==(p.light||1)){p.light=value;changed=true}
 }
 if(changed&&depth<8)return solve(s,depth+1)
 if(changed){s.cut=true;s.live=false;return solve(s)}
 if(s.live){
 let trip=s.parts.filter(p=>p.on&&(p.t=='fuse'&&Math.abs(I(p))>10||p.t=='rcd'&&Math.abs(I(p))>=.03))
 if(trip.length){for(let p of trip){p.on=false;p.trip=true}return solve(s)}
 if(edges.some(e=>Math.abs(I(e.p))>100)){s.live=false;s.cut=true;return solve(s)}
 }
 return {V,I,path,U:(a,b)=>Math.abs(V[a]-V[b])}
}
