// Ambient lives run on the visible map clock only. No inventory, quest or save writes.
const places={
 yard:[2,7],kitchen:[.5,5.4],porch:[3.3,12],cat:[-1.4,6.2],kennel:[-5,9],garage:[-10,4.6],
 gate:[-7,8.6],drive:[-10,11],entry:[-12,8],julia:[-17,2],misha:[-23.5,-6],
 turn:[-36,-19.6],post:[-50,-35],lane:[-76.8,-67],corner:[-90.1,-83.8],fork:[-95.6,-95.7],
 bend:[-93,-113.7],north:[-83.7,-122.7],top:[-70.3,-138.2],bags:[-45.4,-99.9],
 bike:[-60,-102],birch:[-25.6,-74.5],hill:[19,-38.6],east:[60.7,-2.2],
 trail:[68.8,13.4],meadow:[78.5,33.7],field:[92.6,45.9],grove:[60.5,49.1],apiary:[36.7,47.8],
 path:[21.1,43.7],ural:[13.1,43.3],cross:[12.3,38.6],south:[5,29],road:[-3,20],
 beds:[8.6,4.2],patch:[10,-6.5],coop:[8.8,-14.2],bath:[2,-17],tree:[18,4],pig:[22,-3.4],
 dog:[6.8,11.5],drawing:[15,11],seat:[18,8],steps:[5,7.4],flowers:[11,7],bench:[10,16]
}
const paths=[
 'misha julia entry drive road south cross path apiary grove field meadow trail east hill birch bags top north bend fork corner lane post turn misha',
 'bags bike','cross ural','drive gate garage','gate kennel cat kitchen yard steps beds patch coop bath',
 'yard porch dog steps','steps flowers drawing seat tree pig','beds tree','dog bench drawing','kennel yard','garage cat'
]
const lanes=new Map()
for(const path of paths){
 const points=path.split(' ')
 for(let i=1;i<points.length;i++){
  const a=points[i-1],b=points[i]
  for(let [p,q] of [[a,b],[b,a]]){
   if(!lanes.has(p))lanes.set(p,[])
   lanes.get(p).push(q)
  }
 }
}
function pathBetween(from,to){
 if(from===to)return [to]
 const previous=new Map([[from,null]]),todo=[from]
 for(const p of todo){
  if(p===to)break
  for(const next of lanes.get(p)||[])if(!previous.has(next)){
   previous.set(next,p);todo.push(next)
  }
 }
 let part=[]
 for(let p=to;p!==from&&p;p=previous.get(p))part.unshift(p)
 return part
}
const choresByPerson=[
 // Each stop names the path node, animation, visible activity and optional facing.
 [['garage','hammer','Чинит машину'],['kennel','pet','Гладит Рэкса'],['bath','steam','Топит баню'],['seat','chat','Отдыхает',-1]],
 [['patch','water','Поливает'],['coop','pick','Собирает яйца',-1],['pig','pet','Кормит свинок'],['kitchen','cook','Готовит ужин'],['tree','pick','В саду']],
 [['dog','pet','Играет с Эльзой'],['drawing','draw','Рисует'],['bench','read','Читает'],['flowers','water','Поливает цветы']],
 [['drive','give','Принесла гостинцы'],['flowers','pick','Собирает ягоды'],['dog','pet','Играет с Эльзой'],['road','read','Читает письмо',-1]],
 [['kitchen','cook','Печёт пироги'],['cat','pet','Гладит Мура',-1],['porch','knit','Вяжет носки'],['steps','read','Читает']],
 [['entry','chat','Зашёл к Юле'],['garage','hammer','Чинит полку'],['gate','sweep','Подметает двор',-1],['turn','give','Относит письмо']],
 [['apiary','pick','Проверяет ульи'],['path','give','Несёт мёд'],['grove','water','Поливает сад'],['field','read','Отдыхает']],
 [['road','hammer','Чинит забор'],['drive','give','Принёс доски'],['south','sweep','Чистит тропку'],['ural','chat','Говорит со Степаном']],
 [['hill','draw','Рисует пейзаж'],['east','pick','Собирает цветы'],['meadow','read','Читает'],['birch','draw','Делает набросок']],
 [['ural','hammer','Чинит «Урал»'],['cross','chat','Ждёт друзей'],['road','give','Несёт посылку'],['path','sweep','Чистит дорожку']],
 [['bike','hammer','Чинит мотоцикл'],['bags','give','Передаёт посылку'],['birch','pick','Собирает ягоды'],['bike','read','Читает журнал']]
]
const startNodes=['entry','beds','drawing','julia','porch','misha','grove','south','east','ural','bike']
const guestKeys=[5,3,4,6,7,8]
const everyone=new Map()
let lastVillageTime=null,lifeDay=0,streetTime=0
function newResident(k){
 const node=startNodes[k], [x,y]=places[node],guest=guestKeys.indexOf(k)
 const name=k<3?family[k][0]:guest>=0?villagers[guest][0]:k===9?'Степан':'Сосед Алексей'
 const act=k<3?'fam'+k:guest>=0?'meet'+guest:k===9?'spot:stepan':'spot:ride'
 const speed=[2.4,2.1,2.8,2.55,1.46,2.6,2.8,2.4,3.4,2.6,2.9][k]
 return {k,x,y,node,guest,name,act,w:k===2?2.6:k<3?3.2:3,speed,mode:'idle',face:k%2?1:-1,
  activity:'Отдыхает',elapsed:0,seconds:[.9,.2,.6,.4,2.6,1.7,.5,1.3,.2,1,1.2][k],
  cycle:0,index:state.day===1?0:(state.day+k)%choresByPerson[k].length,leg:null,party:false,clock:k*310}
}
function syncVillage(){
 if(state.day!==lifeDay){petsNow.clear();everyone.clear();lifeDay=state.day;lastVillageTime=null}
 for(let k=0;k<startNodes.length;k++){
  if(k<3&&away(k)){everyone.delete(k);continue}
  if(!everyone.has(k))everyone.set(k,newResident(k))
 }
}
function resetVillage(){lifeDay=0;everyone.clear();petsNow.clear();streetTime=0;lastVillageTime=null}
function present(k){return lifeDay===state.day?everyone.get(k):null}
function residentPosition(p,key){
 const a=present(key)
 return a?[a.x,a.y,...p.slice(2)]:p
}
function currentTask(k){
 const p=present(k)
 return p?'<div class="performer">'+icon('sun',18)+'Сейчас · '+p.activity+'</div>':''
}
function nextStop(a){
 const list=choresByPerson[a.k],evening=state.evening
 let [node,mode,activity,face=1]=list[a.index++%list.length]
 const winter=season()===3,wet=['Дождь','Ливень','Метель'].includes(weather())
 if(winter&&['water','pick'].includes(mode)&&node!=='coop'){
  mode='sweep';activity='Расчищает снег'
 }
 if(!winter&&wet&&a.k===1&&node==='patch'){node='kitchen';mode='cook';activity='Варит суп'}
 if(evening&&a.k===1&&node==='tree'){node='porch';mode='knit';activity='Вышивает'}
 if(evening&&a.k===2&&node==='flowers'){node='steps';mode='read';activity='Читает сказку'}
 if(evening&&a.k===4&&node==='steps'){node='porch';mode='chat';activity='Рассказывает сказку'}
 if(a.k===4&&state.day%2===0&&node==='cat'){node='dog';mode='pet';activity='Гладит Эльзу'}
 const j=state.invited.indexOf('p'+a.guest)
 a.party=state.won===state.day&&j>=0
 if(a.party){
  node=['porch','dog','bench','drawing','flowers','steps'][j]
  mode=a.index%2?'chat':'give';activity='На празднике'
 }
 const points=pathBetween(a.node,node).map(n=>places[n])
 const path=route([[a.x,a.y],...points])
 a.target={node,mode,activity,face}
 a.elapsed=0
 if(path.len<.15){arrive(a);return}
 a.leg=path;a.seconds=path.len/a.speed;a.mode='step'
 a.activity=({patch:'На грядки',coop:'К курочкам',pig:'К загону',garage:'В гараж',kitchen:'На кухню',dog:'К Эльзе',bath:'В баню',cat:'К Муру',kennel:'К Рэксу',tree:'В сад',porch:'К крыльцу',bike:'К мотоциклу',ural:'К «Уралу»'})[node]||'На прогулке'
}
function arrive(a){
 Object.assign(a,a.target)
 ;[a.x,a.y]=places[a.node]
 a.leg=null;a.elapsed=0;a.cycle=0
 a.seconds=(a.k===4?7:4)+((a.index*5+state.day+a.k)%4)*.9
}
function tickVillage(t){
 syncVillage()
 const seconds=lastVillageTime==null?0:clamp((t-lastVillageTime)/1000,0,.25)
 lastVillageTime=t
 if(document.hidden||reduced()||!seconds)return
 streetTime+=seconds
 if(!walk&&!dlg.open&&!pointers.size){tickPets(seconds);greetNeighbours()}
 for(const a of everyone.values()){
  if(walk||dlg.open||pointers.size||selectedResident(a))continue
  a.clock+=seconds*1000
  if(a.hello){
   a.hello=Math.max(0,a.hello-seconds)
   if(!a.hello)a.activity=a.resume
   continue
  }
  a.elapsed+=seconds
  if(a.elapsed>=a.seconds){
   if(a.leg)arrive(a);else nextStop(a)
  }
  if(a.leg){
   const [x,y,dir]=pointAt(a.leg,a.elapsed*a.speed)
   a.face=-dir;a.x=x;a.y=y
  }else a.cycle=a.elapsed/a.seconds
 }
 for(let k=0;k<3;k++){
  const el=$('#status'+k),person=everyone.get(k)
  if(el&&person&&el.textContent!==person.activity)el.textContent=person.activity
 }
}
function selectedResident(a){
 if(!field)return false
 if(field.kind==='family')return field.id===a.k&&a.k<3
 return (field.kind==='guest'||field.kind==='bond')&&a.guest===field.id
}
function villageList(){
 show(title('people','Кто чем занят?')+'<p class="muted">Выберите жителя, чтобы найти его на карте. Повседневные дела не расходуют ваши силы и запасы.</p>'+
 startNodes.map((_,k)=>{
  let a=present(k)
  return a?row('life:'+k,'hero'+k,a.name,a.activity):row('fam'+k,'hero'+k,family[k][0],k===0?'В городе на СТО':'В школе')
 }).join('')+btn('close','К карте'))
}
function showResident(k){
 const p=present(k)
 if(!p)return villageList()
 dlg.close();if(compact)fold(true)
 plan=false;showMode();focusAt(p.x,p.y,Math.max(12,startZoom()))
 toast(p.name+' · '+p.activity)
}
// Walkers on the rest of the village streets follow real road polylines.
// A short stop at either end is part of their round, not a resource event.
const neighbours=geo.roads.flatMap(([name,width,points],index)=>{
 if(!name||width>9||name.includes('Тарханка'))return []
 const lane=route(points),count=Math.ceil(lane.len/180),span=lane.len/count
 return Array.from({length:count},(_,j)=>{
  const id=index*73+j
  return {name,lane,start:(j+.11)*span,range:span*.78,id,k:11+(id%5),side:(id%2?1:-1)*width*.34}
 })
})
let pedestrianHits=[]
const pastimes=[
 ['give','Передаёт письмо'],['sweep','Подметает дорожку'],['read','Читает на свежем воздухе'],
 ['draw','Рисует родную улицу'],['chat','Приветствует соседей']
]
function walkers(){
 pedestrianHits=[]
 for(const p of neighbours){
  const speed=1.55+(p.id%7)*.25,travel=p.range/speed,hold=5+p.id%6
  const elapsed=(streetTime+p.id*13+state.day*17)%(2*(travel+hold))
  const leg=elapsed%(travel+hold),back=elapsed>=travel+hold,f=Math.min(1,leg/travel)
  const d=p.start+p.range*(back?1-f:f)
  const [x,y,dir]=pointAt(p.lane,d),[xx,yy]=pointAt(p.lane,d+.5)
  if(hyp(x,y)<46)continue
  const [u,v]=project(x-(yy-y)*p.side*2,y+(xx-x)*p.side*2)
  if(u<-60||u>W+60||v<0||v>H+90)continue
  const [mode,label]=pastimes[p.id%pastimes.length]
  const size=Math.max(8,z*(p.k===14?2.35:2.86)),facing=back?dir:-dir
  actorAt(p.k,u,v,size,streetTime*830+p.id*310,reduced()?'idle':leg<travel?'step':mode,facing,clamp((leg-travel)/hold,0,1))
  pedestrianHits.push({u,v,size,k:p.k,name:p.name,activity:leg<travel?'Идёт по своим делам':label})
 }
}
function residentAtPoint(x,y){
 const residents=[...everyone.values()].sort((a,b)=>b.y-a.y)
 for(let a of residents){
  let [u,v]=project(a.x,a.y)
  if(Math.abs(x-u)<Math.max(10,z*a.w*.5)&&y>v-Math.max(18,z*a.w*1.4)&&y<v+4)return a
 }
 return pedestrianHits.find(p=>Math.abs(x-p.u)<Math.max(9,p.size*.5)&&y>p.v-p.size*1.35&&y<p.v+4)
}
function talkTo(p){
 if(p.guest>=0)return meet('p'+p.guest,p.guest)
 if(p.k<3)return familyScreen(p.k)
 if(p.k===9||p.k===10)return spotAction(p.act)
 show(title('hero'+p.k,'Улица '+p.name)+'<p>'+p.activity+'.</p>'+btn('life:list','Кто ещё на прогулке?','green')+btn('close','К карте'))
}
// Short independent loops within the family yard. The old cat naps for longer.
const petPaths=[
 [[9.6,11.8],[13,14],[17,9],[15,5],[8,6],[6,10]],
 [[-3,5],[0,5],[3.5,6],[1,7]],
 [[7,-10],[8.5,-13],[8.6,-6],[8.5,-1],[10,4],[8.4,-4]],
 [[-14.3,3],[-12,4],[-8,5],[-10,5]],
 [[18,6],[22,4],[20,1],[17,4],[14,7]],
 [[-3.9,10.6],[-3.2,9.5],[-2.3,8.8],[-3.4,10.3]]
]
const petsNow=new Map()
function tickPets(dt){
 for(let i=0;i<petPaths.length;i++){
  const k=i+3,points=petPaths[i]
  if(!petsNow.has(k))petsNow.set(k,{x:points[0][0],y:points[0][1],next:1,wait:[1,19,5,3,2,9][i],dir:1,moving:false})
  let pet=petsNow.get(k)
  if(field?.kind==='family'&&field.id===k)continue
  const company=[...everyone.values()].find(a=>a.mode==='pet'&&({dog:3,cat:4,kennel:8})[a.node]===k)
  const target=company?points[0]:points[pet.next]
  if(!company&&pet.wait>0){pet.wait-=dt;pet.moving=false;continue}
  const dx=target[0]-pet.x,dy=target[1]-pet.y,d=hyp(dx,dy)
  if(d<.05){
   pet.moving=false
   if(!company){
    pet.next=(pet.next+1)%points.length
    pet.wait=[1.7,16,4,7,3,6][i]
   }
   continue
  }
  const f=Math.min(1,dt*[3.3,.78,1.7,1.5,1.9,.6][i]/d)
  pet.x+=dx*f;pet.y+=dy*f;pet.moving=true;pet.dir=dx>0?-1:1
 }
}
function livePet(row){
 const pet=petsNow.get(row[2])
 return pet?[pet.x,pet.y,...row.slice(2)]:row
}
function greetNeighbours(){
 for(let a of everyone.values()){
  if(!a.leg||a.hello||a.clock<(a.cooldown||0))continue
  for(let b of everyone.values()){
   if(a===b||!b.leg||b.hello||b.clock<(b.cooldown||0))continue
   if(hyp(a.x-b.x,a.y-b.y)>4.8||Math.abs(a.x-b.x)<2.8||a.face===b.face||a.face*(b.x-a.x)<0)continue
   for(const p of [a,b]){
    p.hello=1.9;p.cooldown=p.clock+30000;p.resume=p.activity;p.activity='Здоровается'
   }
   break
  }
 }
}
