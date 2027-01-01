// Hand-drawn sprites in the same pixel grid as the house.
sprite('drop',24,24,(R,L,E)=>{
 for(let j=0;j<3;j++){
  const c=[ink,'#248cbe','#5cdafa'][j]
  E(12,15,8-j,8-j,c)
  for(let y=2+j*2;y<16;y++){const w=Math.floor((y-2-j)/2);R(12-w,y,2*w+1,1,c)}
 }
 L(8,14,10,10,white,2);R(8,17,2,2,white)
})
for(let s=0;s<4;s++)for(let k=0;k<3;k++)sprite('veg'+s+k,24,24,(R,L,E)=>{
 const tint=[['#ef3c61','#8acf32','#ec3531'],['#64b53e','#ee4d23','#79bc29'],['#edb52c','#ba7834','#f17a19'],['#e4cf90','#4eb42d','#9ad428']][s][k]
 E(12,14,9,8,ink);E(12,14,8,7,tint);R(8,10,3,2,white)
 if(k===2)for(let i=0;i<6;i++)R(6+i%3*5,13+4*Math.floor(i/3),1,2,'#ffe089')
 else R(10,19,3,3,'#ffe8ac')
 for(let d of [-1,1]){L(11,6,11+6*d,2,ink,4);L(12,6,12+6*d,3,'#67bf38',2)}
})
sprite('hive',32,32,(R,L,E,B)=>{
 B(6,8,20,22,'#a65425')
 for(let j=0;j<3;j++){B(5,8+j*6,22,7,'#f9b02f');R(6,9+j*6,20,2,'#ffe683')}
 B(3,4,26,5,'#b64e32');B(7,1,18,5,'#ea6c32');R(13,22,6,3,ink);R(11,25,10,2,'#ffde74')
 for(let x of [3,25]){E(x,15,2,2,white);R(x-2,16,5,3,ink);R(x,16,2,3,'#ffc524')}
})
sprite('scare',32,36,(R,L,E,B)=>{
 B(14,11,4,25,'#bd713c');B(1,15,30,5,'#e4a949')
 B(5,14,22,7,'#2b8db4');B(10,14,12,13,'#459aca');B(9,13,14,5,'#f13f28')
 E(16,10,7,6,ink);E(16,10,6,5,'#ffc172')
 R(13,10,2,2,ink);R(18,10,2,2,ink);R(15,12,3,1,'#b52a18')
 B(9,0,14,8,'#ffd13a');B(4,5,24,4,'#ffc143');R(10,4,12,2,'#bd4926')
 for(let x of [1,28])for(let y of [15,18,21])R(x,y,3,1,'#ffe967')
})
for(let [id,tone] of [['pier','#4a9aba'],['stall','#e45143'],['glass','#5dbfa9'],['stage','#935599']])sprite(id,64,48,(R,L,E,B,D)=>{
 const glass=id==='glass'
 B(2,39,60,8,'#905332');R(3,40,58,2,'#ffc979')
 B(6,15,52,25,glass?'#93e3ef':'#633d37')
 for(let i=0;i<6;i++){
  B(6+9*i,16,6,25,'#df8a42')
  if(glass)L(7+9*i,26,14+9*i,19,white,2)
 }
 if(!glass)B(12,17,40,23,id==='stage'?'#513850':'#ffc676')
 for(let i=0;i<8;i++){const x=4+7*i;B(x,10,8,10,i%2&&!glass?white:tone)}
 for(let i=0;i<11;i++)R(16-i,1+i,32+i*2,2,i?tone:ink)
 R(5,11,54,2,ink)
 if(id==='stage'){D('heart',27,2,10,10)}
 else if(id==='pier'){D('drop',22,17,21,21);R(4,41,56,3,'#89e5eb')}
 else for(let i=0;i<3;i++)D('veg0'+i,10+i*15,23,14,15)
})
function yardLandscape(rect,oval,stroke,obj,inView){
 for(const [i,[,img,[x,y]]] of villageWorks.entries()){
  if(!inView(x,y))continue
  if(built(i)){
   if(i===3)for(let j=-1;j<=1;j++)obj(x+j*5,y+4,'bench',4,2.7)
  }else if(hyp(x-x0,y-y0)<14)obj(x,y,'hammer',3,3)
 }
 if(!inView(15,-8,42))return
 rect(10.2,-20.65,12.6,23.45,'#bc914c')
 for(const [i,[x,y]] of tiles.entries()){
  const p=cropAt(i),piece=pieceAt(i)
  rect(x-1.89,y-2.68,3.78,5.36,piece?'#8cb83e':p?.wet?'#683c2d':'#88452b')
  for(let j=0;j<4;j++)rect(x-1.77,y-2.48+j*1.25,3.54,1,piece?'#b1d256':p?.wet?'#955532':'#bc6938')
  if(piece)obj(x,y+2,piece,3.45,3.7)
  if(!p)continue
  const mature=p.due<=state.day,r=mature?.86:p.due-state.day===1?.67:.39
  for(let dx of [-.87,.87])for(let dy of [-1.4,.1,1.6]){
   oval(x+dx,y+dy,r,r*.9,'#296032')
   oval(x+dx-.22,y+dy-.28,r*.7,r*.64,'#86c135')
   if(mature)obj(x+dx,y+dy+.36,'veg'+p.s+p.k,1.18,1.18)
  }
 }
 const tapY=tiles[pumpFor(state.day)][1]
 obj(9,tapY+1.4,'drop',2.6,2.6)
 const path=yard?.tool==='hose'&&!watered()?yard.line:state.hose
 if(path.length){
  const points=[[9,tapY],...path.map(i=>tiles[i])]
  stroke(points,'#254a4d',.55);stroke(points,'#43dbee',.29)
 }
 // Food, lumber, invitations and the party stay visible after the walk.
 if(state.favours.includes(0))obj(-3,11,'bowl',2.1,1.35)
 if(state.favours.includes(1))obj(-8,10,'letterBox',2.3,3.1)
 if(state.favours.includes(2))obj(11,43,'wheel',2.2,2.2)
 if(state.favours.includes(3))obj(5,5,'wool',1.9,1.9)
 if(state.favours.includes(4))obj(5,-13,'food',2.1,2.1)
 if(state.favours.includes(5))obj(-11,11,'sign',3.6,3.4)
 if(!closedReason('chop'))for(let j=0;j<3;j++)obj(-13.6+j*1.7,4.8,'wood',2.4,2.2)
 if(!closedReason('gather'))obj(12,5.8,'food',3.2,3.1)
 if(!fed(9))obj(7,-14.6,'nest',2.3,2.1)
 if(fed(10))obj(27,-5.6,'food',2.7,2.7)
 for(let i=0;i<state.pies;i++)obj((state.table?.4:2.7)+i*1.6,state.table?6.3:4.6,'pie',1.8,1.6)
 if(state.invited.length){
  stroke([[-8,6],[0,8],[9,6]],'#673b24',.14)
  for(let i=0;i<state.invited.length*2;i++){
   const x=-7+i*1.35,y=8-Math.abs(x)*.23
   for(let j=0;j<5;j++)rect(x+j*.1,y+j*.32,1-j*.2,.35,['#e54435','#fcbd28','#1888be','#fff6cf'][i%4])
  }
 }
}
function yardMotion(t){
 if(walk||plan||trip||z<3)return
 const still=reduced();if(still)t=0
 if(built(3)&&state.evening){
  for(let i=0;i<2;i++){
   const [x,y]=project(17+i*4,35.4)
   if(x<-100||x>W+100||y<-100||y>H+100)continue
   actorAt(13+i,x,y+Math.sin(t*.005+i)*z*.2,z*2.5,t,'chat',i?-1:1,(t%3000)/3000)
   ctx.fillStyle='#fff0ad';ctx.font='900 '+Math.round(z*1.8)+'px Nunito'
   ctx.fillText('♪',x+Math.sin(t*.004+i*4)*z,y-z*(6+(t*.001+i)%2))
  }
 }
 for(const i of state.hives){
  const [u,v]=project(...tiles[i])
  for(let j=0;j<3;j++){
   const f=t*.002+j*3,x=u+Math.sin(f)*2.2*z,y=v+Math.cos(f*1.8)*1.7*z
   ctx.fillStyle=ink;ctx.fillRect(x,y,z*.49,z*.31);ctx.fillStyle='#ffcf33';ctx.fillRect(x+z*.1,y,z*.21,z*.31)
  }
 }
 const a=yard?.tool==='hose'&&!watered()?yard.line:state.hose
 if(!a.length)return
 for(let i=0;i<a.length;i++){
  const f=(t/780)%1,[x,y]=i?tiles[a[i-1]]:[9,-11.8],[u,v]=tiles[a[i]]
  const [px,py]=project(x+(u-x)*f,y+(v-y)*f)
  ctx.fillStyle=white;ctx.fillRect(px-z*.12,py-z*.12,z*.24,z*.24)
 }
}
sprite('flowers',48,22,(R,L,E,B)=>{
 B(1,14,46,7,'#cc6f35');R(2,15,44,2,'#ffce77')
 for(let i=0;i<8;i++){
  const x=4+i*5,y=i%2?9:5
  R(x,y,2,14-y,'#367642');E(x-1,12,2,1,'#77b824')
  E(x,y,3,3,['#ff5684','#ffe8e6','#ffae36'][i%3]);E(x,y,1,1,'#ffc92b')
 }
})
sprite('bowl',20,12,(R,L,E,B)=>{B(1,4,18,7,'#e75732');B(3,1,14,6,'#5ccef2')})
sprite('letterBox',22,32,(R,L,E,B)=>{B(9,9,5,23,'#bf7733');B(1,1,20,16,'#2786ac');B(4,4,14,4,white);R(5,13,12,2,'#89edf3')})
sprite('wheel',20,20,(R,L,E)=>{E(10,10,9,9,ink);E(10,10,6,6,'#94939a');E(10,10,3,3,ink)})
sprite('wool',20,20,(R,L,E)=>{E(9,10,8,8,'#dd5283');L(4,9,10,4,white);L(4,13,14,6,white);L(8,16,16,10,white)})
sprite('sign',30,29,(R,L,E,B)=>{B(14,1,4,28,'#ba6936');B(5,3,24,12,'#328c9c');L(8,5,4,9,white,2);L(4,9,8,12,white,2);E(17,9,4,2,white);R(21,7,2,5,white)})
