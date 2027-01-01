// A confirmed command is committed once, when the scene ends (or is skipped).
let walk=null
const reduced=()=>matchMedia('(prefers-reduced-motion: reduce)').matches
const cast=()=>[
 ...household().slice(0,3).filter(p=>!away(p[2])).map(([x,y,k,w])=>({x,y,k,w,name:family[k][0],act:'fam'+k})),
 ...peopleNow().filter(p=>p[2]<3).map(([x,y,i])=>({x,y,k:[5,3,4][i],w:3,name:villagers[i][0],act:'meet'+i}))
]
function roster(){
 $('#roster').innerHTML=family.slice(0,3).map(([name,,,key],i)=>
  '<button data-act="portrait:'+i+'">'+icon(key,23)+'<span>'+name+'<small>'+(away(i)?i?'В школе':'На СТО':'Во дворе')+'</small></span></button>').join('')
}
function locatePerson(i){
 if(away(i))return city(i)
 dlg.close();if(compact)fold(true)
 plan=false;showMode();focusAt(...household()[i].slice(0,2),Math.max(15,startZoom()))
}
// All coordinates below are in the game's local metre grid, relative to the house.
const journey={
 garden:'Идёт в огород',garage:'Идёт к гаражу',oven:'Идёт к печи',school:'Идёт в школу',
 shop:'Идёт за покупками',bus:'Идёт к остановке',water:'Идёт к Бобровке',help:'Идёт к соседям',
 table:'Идёт во двор',bench:'Идёт к крыльцу',orchard:'Идёт в сад'
}
const taskScene={
 gather:[1,'pick','Собирает овощи',[12,-5]],harvest:[1,'pick','Наполняет корзины',[15,-9]],
 chop:[0,'hammer','Разбирает доски',[-10,5]],lumber:[0,'hammer','Готовит доски',[-10,5]],
 table:[0,'hammer','Сколачивает стол',[2,8]],bench:[0,'hammer','Мастерит скамейку',[20,9]],
 oven:[0,'hammer','Чинит печь',[1,5]],pies:[4,'cook','Печёт пирог',[1,5]],
 orchard:[1,'water','Сажает яблони',[26,6]],mural:[2,'draw','Рисует афишу'],
 volunteer:[3,'give','Помогает соседям'],water:[1,'pick','Собирает ягоды'],
 bus:[1,'give','Встречает гостей'],exchange:[1,'give','Меняет припасы'],
 help:[1,'chat','Договаривается с соседями',[-8,10]]
}
function sceneFor(act){
 const [,op,num]=act.split(':'),i=Number(num)
 const make=(k,job,label,to,face=1)=>{
  if(k<3&&away(k))k=1
  const actor=cast().find(a=>a.k===k)
  return {actor,job,label,to:to.slice(0,2),face}
 }
 const beside=([x,y],distance=3)=>[x-distance,y+.65]
 if(act.startsWith('confirm-')||act.startsWith('share-')){
  const id=act.split('-')[1],def=taskScene[id]
  if(!def)return
  const [,,c,,,limit]=actions()[id]
  if(closedReason(id)||!canPay(c)||limit&&state[id]>=limit||id==='help'&&(state.energy>=maxEnergy()||state.today.includes('help')))return
  let [k,job,label,to]=def
  if(k===0&&away(0))k=5
  if(!to){const [x,y]=aim('job',id);to=[x,y+(id==='water'?0:5)]}
  return {...make(k,job,label,to),journey:journey[regions[id]||id]}
 }
 if(act.startsWith('care')){
  let n=Number(act.slice(4));if(fed(n)||away(n)||!canPay(workCost(n))||n===11&&state.energy===maxEnergy())return
  if(n<3)return [make(0,'hammer','Ищет доски',[-9,5]),make(1,'pick','Собирает овощи',[13,-6]),make(2,'draw','Рисует приглашения',[1,8])][n]
  let k=n===11||n===12?0:n>=9?1:away(2)?1:2
  return make(k,['pet','pet','pet','pet','pet','pet','pick','pet','steam','hammer'][n-3],
   ['Играет с Эльзой','Гладит Мура','Играет с Мафином','Зовёт Черныша','Чешет Кузьму','Наливает воду Рэксу','Собирает яйца','Кормит свиней','Топит баню','Готовит машину'][n-3],
   n===12?[-9,5]:n===11?[1,-17]:n===10?[22,-4]:n===9?[8,-14]:beside(household()[n],2.5))
 }
 if(act.startsWith('invite')||act.startsWith('year:friend:')){
  const invite=act.startsWith('invite'),n=invite?Number(act.slice(6)):i
  if(!state.energy||(invite?state.invited.includes('p'+n):state.today.includes('friend'+n)))return
  return make(2,invite?'give':'chat',invite?'Вручает приглашение':'Помогает друзьям',beside(aim('guest',n),3.5))
 }
 if(act.startsWith('year:deliver:')&&destination===i&&!state.letters.includes(i)){
  const {b,c}=requestInfo(i);if(canPay(c))return make(2,'give','Выполняет поручение',[b[1],b[2]+4])
 }
 if(act.startsWith('year:')&&['sow','feed','plot'].includes(op)){
  let p=state.plots[i]
  if(op==='plot'&&(!p||p.due>state.day)||op==='feed'&&(!p||p.due<=state.day||state.heart<3)||op==='sow'&&(p||!canPay(seedCost())))return
  return make(1,op==='plot'?'pick':'water',{sow:'Сажает семена',plot:'Снимает урожай',feed:'Удобряет грядку'}[op],[[11,-6],[14,-16],[13,2]][i])
 }
 if(act.startsWith('spot:take:')&&walking()&&activeSpots().some(s=>s.i===i))
  return make(2,'chat',incidents[spots[i].k][1], [spots[i].x,spots[i].y])
 if(act.startsWith('film:trade:')&&swapsLeft()>0&&canPay(offer(i).c))return make(1,'give','Меняется с соседями',[-7,9])
 if(act.startsWith('film:light:')&&lampPrices[i]&&canPay(lampPrices[i]))return make(0,'hammer','Устанавливает фонарь',venues[step()])
 if(act==='film:take'&&[0,2,7].includes(step()))return make(2,'give',step()===0?'Забирает семена':step()===2?'Показывает снимок':'Раздаёт блины',venues[step()])
}
// Use shared road vertices and the nearest point along each end segment.
const metres=(a,b)=>hyp(a[0]-b[0],a[1]-b[1])
function villagePath(from,to){
 const nodes=new Map(),links=[]
 function node(p){
  const key=p.join(',')
  if(!nodes.has(key))nodes.set(key,{p,edges:[],d:Infinity})
  return nodes.get(key)
 }
 function link(a,b){
  let d=metres(a.p,b.p);a.edges.push([b,d]);b.edges.push([a,d])
 }
 for(const [,,line] of geo.roads)for(let i=1;i<line.length;i++){
  let a=node(line[i-1]),b=node(line[i])
  link(a,b);links.push([a,b])
 }
 function near(p){
  let best=Infinity,hit
  for(const [a,b] of links){
   let [x,y]=a.p,dx=b.p[0]-x,dy=b.p[1]-y
   let f=clamp(((p[0]-x)*dx+(p[1]-y)*dy)/(dx*dx+dy*dy||1),0,1)
   let q=[x+f*dx,y+f*dy],d=metres(p,q)
   if(d<best){best=d;hit={a,b,q}}
  }
  let v=node(hit.q);link(v,hit.a);link(v,hit.b);return v
 }
 const start=near(from),end=near(to),open=new Set([start])
 start.d=0
 while(open.size){
  let u
  for(let v of open)if(!u||v.d<u.d)u=v
  if(u===end)break
  open.delete(u)
  for(let [v,d] of u.edges)if(v.d>u.d+d){v.d=u.d+d;v.prev=u;open.add(v)}
 }
 const points=[]
 for(let v=end;v;v=v.prev)points.unshift(v.p)
 return [...points,to]
}
function stepsFor({actor,to}){
 let {x,y}=actor,[u,v]=to
 const path=[[x,y]],gate=[-7,8.6],outside=[-9,12]
 const visitor=actor.k>=3&&x<-13
 if(hyp(u,v)>49){
  if(visitor)path.push(...villagePath([x,y],to))
  else path.push([2,6],gate,outside,...villagePath(outside,to))
 }else{
  if(visitor)path.push(outside,gate)
  else if(u<-13||v>23||v<-35)path.push([1,6],gate,outside)
  else if(v<-3&&u<8)path.push([8,6],[8,-11])
  else if(x<0&&u>4)path.push(gate,[1,6])
  else if(x>5&&u<0)path.push([2,6])
  else if(u>10&&x<7)path.push([8,6])
  if(v<0&&u>8)path.push([9,3],[9,v])
  if(metres(path[0],to)<3)path.push([x+1,y+2])
  path.push(to)
 }
 return route(path.filter((p,i)=>!i||metres(p,path[i-1])>.05))
}
function beginScene(act){
 if(walk||reduced())return false
 const scene=sceneFor(act)
 if(!scene)return false
 const path=stepsFor(scene)
 if(path.a.length<2)return false
 const out=clamp(780+path.len*50,1100,3150),work=1680,back=path.len>55?0:760
 walk={...scene,act,path,start:performance.now(),out,work,back,total:out+work+back,
  camera:[x0,y0,z,plan],phase:'',p:path.a[0],f:0}
 dlg.close();dismissField();plan=false;showMode();pointers.clear()
 $('#toast').hidden=true
 document.body.classList.toggle('performing',true)
 $('#walker').textContent=scene.actor.name
 $('#doing').hidden=false
 $('#doing').innerHTML=icon('hero'+scene.actor.k,32)+'<div><b>'+scene.actor.name+'</b><span id="phase"></span><div class="meter"><i id="elapsed"></i></div></div><button data-act="skip">Пропустить ›</button>'
 dirty=true
 return true
}
function endScene(commit=true){
 if(!walk)return
 let {act,camera}=walk;walk=null
 ;[x0,y0,z,plan]=camera;showMode()
 document.body.classList.toggle('performing',false)
 $('#doing').hidden=true;dirty=true
 if(commit)executeAction(act)
}
function tickScene(t){
 let a=walk,ms=Math.max(0,t-a.start),{out,work,back,path}=a
 if(ms>=a.total)return endScene()
 const busy=ms>=out&&ms<out+work,returning=ms>=out+work
 const pos=returning?1-(ms-out-work)/back:Math.min(ms/out,1)
 const key=returning?'Возвращается':busy?a.label:(a.journey||'В пути')
 if(key!==a.phase){a.phase=key;$('#phase').textContent=key}
 $('#elapsed').style.width=(100*ms/a.total)+'%'
 const [u,v,d]=pointAt(path,pos*path.len)
 a.p=[u,v];a.f=pos;a.direction=returning?d:-d;a.working=busy
 a.time=ms;a.cycle=(ms-out)/work
 // Hold the camera still on short walks. Follow long routes at village scale.
 const far=path.len>55,detail=clamp(Math.min(W/19,H/23),12,21)
 let zoom=detail,cx=u,cy=v
 if(!far){
  const [ax,ay]=path.a[0],[bx,by]=a.to
  const fit=Math.min((W-95)/(Math.abs(ax-bx)+6),(H-180)/(Math.abs(ay-by)*.78+9))
  if(fit>=detail){cx=(ax+bx)/2;cy=(ay+by)/2}
  else {cx=u;cy=v}
 }else if(!busy&&pos>.12&&pos<.88){
  // Leave the house in close-up, then show the complete street itinerary.
  cx=path.midX;cy=path.midY;zoom=path.scale
  if(!zoom){
   const xs=path.a.map(p=>p[0]),ys=path.a.map(p=>p[1])
   cx=path.midX=(Math.min(...xs)+Math.max(...xs))/2
   cy=path.midY=(Math.min(...ys)+Math.max(...ys))/2
   zoom=path.scale=Math.min((W-100)/(Math.max(...xs)-Math.min(...xs)+6),(H-220)/(.78*(Math.max(...ys)-Math.min(...ys))+8),5)
  }
 }else if(!busy){
  const local=pos<=.12?pos/.12*7:path.len-(1-pos)/.12*7
  a.p=pointAt(path,local).slice(0,2);a.f=local/path.len
  ;[cx,cy]=a.p
 }
 if(far&&zoom!==detail){
  a.f=(7+(pos-.12)/.76*(path.len-14))/path.len
  const [x,y,dir]=pointAt(path,a.f*path.len);a.p=[x,y];a.direction=-dir
 }
 cy-=1.55
 if(x0!==cx||y0!==cy||z!==zoom){x0=cx;y0=cy;z=zoom;dirty=true}
}
document.addEventListener('visibilitychange',()=>{if(document.hidden&&walk)endScene()})
addEventListener('pagehide',()=>endScene())
