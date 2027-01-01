// Untimed map games. A puzzle can be retried without losing resources.
let paddock,order
function course(week){
 const flip=v=>(week%2)?14-v:v
 const pattern=[[[4,10],[1,8]],[[0,14],[6,3]],[[0,4],[2,11]],[[10,14],[2,8]]][week%4]
 return {week,cell:flip(5),finish:flip(9),flags:pattern[0].map(flip),blocked:pattern[1].map(flip)}
}
function raceStart(){
 if(state.reel<3||state.day<8)return reelPanel()
 paddock=course(calendarWeek());track()
}
function track(){
 const {cell,flags,blocked,finish}=paddock
 let reward=state.rideWeek!==calendarWeek()
 let html=''
 for(let i=0;i<15;i++){
  let k=i===cell?'horse':blocked.includes(i)?'tree4':flags.includes(i)?'ribbon':i===finish?'barn':''
  let possible=adjacent(cell,i)&&!blocked.includes(i)
  html+='<button aria-label="'+({horse:'Звёздочка',tree4:'Дерево',ribbon:'Лента',barn:'Финиш'}[k]||'Трава')+' '+(i+1)+'" data-act="film:move:'+i+'" '+(possible?'':'disabled')+'>'+(k?icon(k,42):possible?'·':'')+'</button>'
 }
 show(title('horse','Звёздочка в манеже')+'<p>Проведите жеребёнка по светлым клеткам. Соберите две ленты и зайдите в конюшню. Время не ограничено.</p><div class="paddock">'+html+'</div>'+
 '<div class="cost">Ленты '+(2-flags.length)+'/2 · '+(reward?'Приз '+amounts([0,0,3,2],true):'Приз недели уже получен')+'</div>'+fact(1)+btn('film:open','К проектору'))
}
const adjacent=(a,b)=>Math.abs(a%5-b%5)+Math.abs(Math.floor(a/5)-Math.floor(b/5))===1
function ride(i){
 let p=paddock
 if(!p||p.week!==calendarWeek()||!Number.isInteger(i)||i<0||i>14||!adjacent(p.cell,i)||p.blocked.includes(i))return
 p.cell=i;p.flags=p.flags.filter(v=>v!==i)
 if(i!==p.finish||p.flags.length)return track()
 paddock=null
 if(step()===3)return advance('ride')
 const old=values()
 if(state.rideWeek!==calendarWeek()){state.rideWeek=calendarWeek();change([],[0,0,3,2]);write('Звёздочка собрала обе ленты. Получили приз недели.')}
 show(title('ribbon','Две ленты и финиш!')+deltas(old)+'<p>Новый приз и маршрут в понедельник.</p>'+btn('film:open','К проектору','green'))
}
const bakeCost=()=>[1,state.oven?3:4]
function bakeStart(){order=[];pancakes()}
function pancakes(error=false){
 const who=['Степан','Юля','Бабушка Лена'],foods=['Варенье','Мёд','Яблоки']
 show(title('pie','Три заказа')+'<p>Юля просила яблоки. Степан не любит варенье. Каждому нужна разная начинка.</p>'+
 who.map((n,i)=>'<div class="direction">'+n+' · '+(foods[order[i]]||(i===order.length?'Что добавим?':'…'))+'</div>').join('')+
 (error?'<p>Похоже, перепутали заказы. Продукты на месте, попробуйте ещё раз!</p>':'')+
 foods.map((n,i)=>order.includes(i)?'':btn('film:bake:'+i,n)).join('')+
 '<div class="cost">За все три блина '+amounts(bakeCost())+'</div><p class="muted">Спишется только за верный ответ.</p>'+btn('film:open','К проектору'))
}
function fillPancake(i){
 if(step()!==6||!order||![0,1,2].includes(i)||order.includes(i))return
 order.push(i)
 if(order.length<3)return pancakes()
 if(order.join('')!=='120'){order=[];return pancakes(true)}
 order=null;advance('bake')
}
// One exchange per day, two once both streets have lights.
const allowance=()=>state.reel>=6?2:1
const swaps=()=>state.today.filter(t=>t.startsWith('swap')).length
const swapsLeft=()=>allowance()-swaps()
const offers=[[1,2],[1,3],[2,1],[2,3],[3,1],[3,2]]
function offer(i){
 const [from,to]=offers[i],c=[0,0,0,0],g=c.slice()
 c[from]=4;g[to]=3
 return {c,g,from,to}
}
function market(){
 let need=state.won?chapters[matter()]?.[5]:[0,(3-state.pies)*(state.oven?1:2),state.table?0:5,0]
 let recommended=need&&offers.findIndex(([a,b])=>state[costKeys[a]]>=need[a]+4&&state[costKeys[b]]<need[b])
 let list=offers.map((pair,i)=>{
  let {c,g,to}=offer(i)
  return row('film:trade:'+i,resIcons[to],(i===recommended?'★ ':'')+resNames[to]+' +3',amounts(c)+' → '+amounts(g,true),!swapsLeft()||!canPay(c))
 })
 show(title('people','Обмен у калитки')+'<p>Соседи меняют четыре запаса на три других. Силы не тратятся. Сегодня осталось обменов — '+swapsLeft()+'.</p>'+
 '<div class="cost">У вас '+amounts([0,state.food,state.wood,state.heart])+'</div>'+
 (need?'<p class="muted">'+(state.won?'Для главы':'На стол и пироги')+' ещё нужно '+(missing([0,...need.slice(1)])||'только время и силы')+'.</p>':'')+list.join('')+btn('jobs','К делам'))
}
function trade(i){
 if(!offers[i]||swapsLeft()<1)return market()
 const {c,g}=offer(i)
 if(!canPay(c))return market()
 const old=values()
 state.today.push('swap'+swaps());change(c,g);write('Обменялись запасами с соседями у калитки.')
 show(title('people','Обмен состоялся')+deltas(old)+btn('film:market','К калитке')+btn(state.won?'year:story':'jobs','К цели','green'))
}
