// Resistive three-phase training network. Every terminal has a separate node.
function solve(s,depth=0){
 let edges=[],nodes=new Set(['0.0','0.1','0.2']),key=(p,i)=>p.id+'.'+i
 function link(a,b,r,p){nodes.add(a);nodes.add(b);edges.push({a,b,r,p})}
 for(let p of s.parts){
 let k=i=>key(p,i),pair=(a,b,r=.001)=>link(k(a),k(b),r,p)
 if(p.t=='bar'||p.t=='earth'||p.t=='wag')for(let i=0;i<p.n;i++)if(!p.open[i])pair(i,'bus')
 extraEdges(p,pair)
 if(p.plug!=null&&s.parts.some(a=>a.id==p.plug))for(let i=0;i<(p.t=='dcl'?3:5);i++)link(k(i),p.plug+'.'+i,.015,p)
 if(p.mounted)for(let [a,b] of combLinks(p))link(a,b,.001,p)
 if(rocker(p.t)&&p.t!="double"){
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
 for(let w of s.wires)if(w.fixed&&w.a&&w.b)link(w.a,w.b,.0175*w.len/w.area+.001,w)
 let supply=s.live?230:0
 let fixed={'0.0':[supply,0],'0.1':[0,0],'0.3':[-supply/2,-supply*Math.sqrt(3)/2],'0.4':[-supply/2,supply*Math.sqrt(3)/2]}
 if(!s.tnc)fixed['0.2']=[0,0]
 if(s.injection)link(...s.injection,{t:'test'})
 function matrix(ref,links){
 let known=new Set(Object.keys(ref))
 for(let a of known)for(let e of links){if(e.a==a)known.add(e.b);if(e.b==a)known.add(e.a)}
 let free=[...known].filter(k=>!(k in ref)),n=free.length,A=free.map(()=>new Float64Array(n+2)),idx=new Map(free.map((k,i)=>[k,i]))
 for(let {a,b,r} of links)for(let [x,y] of [[a,b],[b,a]]){
 let i=idx.get(x),j=idx.get(y);if(i==null)continue
 A[i][i]+=1/r;if(j!=null)A[i][j]-=1/r;else for(let c=0;c<2;c++)A[i][n+c]+=ref[y][c]/r
 }
 for(let i=0;i<n;i++){
 let d=A[i][i];for(let j=i;j<n+2;j++)A[i][j]/=d
 for(let k=0;k<n;k++)if(i!=k&&A[k][i]){let c=A[k][i];for(let j=i;j<n+2;j++)A[k][j]-=c*A[i][j]}
 }
 let values={...ref};free.forEach((k,i)=>values[k]=[A[i][n],A[i][n+1]])
 return values
 }
 let Z=matrix(fixed,edges),V=Object.fromEntries(Object.entries(Z).map(([k,v])=>[k,Math.hypot(...v)]))
 let U=(a,b)=>Z[a]&&Z[b]?Math.hypot(Z[a][0]-Z[b][0],Z[a][1]-Z[b][1]):NaN
 for(let e of edges){e.amps=U(e.a,e.b)/e.r||0;e.xy=[0,1].map(i=>((Z[e.a]?.[i]-Z[e.b]?.[i])/e.r)||0)}
 let own=p=>edges.filter(e=>e.p===p)
 let I=p=>Math.max(0,...own(p).map(e=>e.amps)),P=p=>own(p).reduce((a,e)=>a+e.amps**2*e.r,0)
 let residual=p=>Math.hypot(...[0,1].map(i=>own(p).reduce((a,e)=>a+e.xy[i],0)))
 function resistance(a,b){
 if(a===b)return 0
 let values=matrix({[a]:[1,0],[b]:[0,0]},edges)
 let amps=0;for(let e of edges)if(e.a==a||e.b==a)amps+=(1-values[e.a==a?e.b:e.a][0])/e.r
 return amps>1e-10?1/amps:Infinity
 }
 function path(a,b,pe=false){
 let seen=new Set([a]);for(let x of seen)for(let e of edges)if(e.r<5&&(!pe||!multi(e.p.t)&&!coil(e.p.t)&&!sensor(e.p.t))&&(!pe||e.through||!rocker(e.p.t)&&!smart(e.p.t)&&!['lamp','out','switch','main','rcd','fuse'].includes(e.p.t))){if(e.a==x)seen.add(e.b);if(e.b==x)seen.add(e.a)}return seen.has(b)
 }
 let changed=false
 for(let p of s.parts)if(coil(p.t)||sensor(p.t)){
 let powered=U(key(p,0),key(p,1))>175,active=powered&&(sensor(p.t)?p.on:true)
 if(p.t=='pulse')active=powered&&!p.held?!p.active:!!p.active
 p.held=powered
 if(!!p.active!==active){p.active=active;changed=true}
 }
 let devices=s.parts.filter(p=>smart(p.t))
 for(let p of devices){
 let k=i=>key(p,i),powered=s.live&&U(k(0),k(1))>180
 if(!!p.powered!==powered){p.powered=powered;changed=true}
 p.pressed??=[false,false]
 for(let i=0;i<2;i++){
 let active=powered&&U(k(2+i),k(1))>180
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
 let trip=s.parts.filter(p=>p.on&&((p.t=='fuse'||p.t=='fuse3')&&I(p)>rating(p)||['rcd','rcd4'].includes(p.t)&&residual(p)>=.03))
 if(trip.length){for(let p of trip){p.on=false;p.trip=true}return solve(s)}
 if(edges.some(e=>e.amps>100)){s.live=false;s.cut=true;return solve(s)}
 }
 return {V,I,path,U,P,edges,resistance,residual}
}
