// Roaming animals, optional encounters and family outings
for(const [kind,tone,skin] of [['cow','#fcf0ce','#492f30'],['horse','#be713a','#532e28'],['ram','#fff6db','#625046']]){
 sprite(kind,42,32,(R,L,E,B)=>{
  const horse=kind==='horse',ram=kind==='ram'
  for(let x of [11,16,27,31]){R(x,19,4,12,ink);R(x+1,19,2,9,tone)}
  E(23,17,15,9,ink);E(23,17,14,8,tone)
  if(horse){L(16,14,10,3,skin,7);L(13,15,9,4,tone,6);E(37,20,3,9,skin);R(18,9,10,4,ink);R(19,9,8,3,'#448199')}
  else if(ram){for(let x=12;x<=35;x+=6){E(x,12,5,5,'#e6d6b6');E(x,11,4,4,white);E(x-1,20,4,4,white)}}
  else{E(27,13,6,4,skin);E(17,19,5,5,skin);E(31,21,3,3,skin);L(36,15,40,23,ink,2);R(19,24,6,3,'#ef9384')}
  let y=horse?9:14
  E(9,y,8,7,ink);E(9,y,7,6,ram?skin:tone);R(5,y-1,2,2,ink);R(5,y-2,2,1,white)
  E(5,y+5,5,3,ink);E(5,y+5,4,2,horse||ram?'#8b563e':'#e18c70');R(3,y+4,1,1,ink)
  if(ram){E(13,11,6,6,ink);E(13,11,5,5,'#d09a59');E(13,11,3,3,'#815334');E(13,11,1,1,'#f0c578')}
  else{R(6,y-8,3,4,skin);R(13,y-8,3,4,skin)}
 })
}
sprite('goose',25,26,(R,L,E,B)=>{
 R(11,19,2,6,'#ac5a29');R(16,19,2,6,'#ac5a29');E(14,16,10,6,ink);E(14,16,9,5,white)
 B(4,5,6,12,white);E(6,5,5,4,ink);E(6,5,4,3,white);R(5,4,2,2,ink);R(0,6,5,2,'#f89720');E(15,15,6,3,'#d8cdb1');R(6,14,3,4,white)
})
for(let u=0;u<2;u++)sprite(u?'ural':'bike',48,36,(R,L,E,B,D)=>{
 for(let x of [9,37]){E(x,26,8,8,dark);E(x,26,5,5,'#afbac2');E(x,26,2,2,ink)}
 L(9,25,17,10,'#565463',3);L(7,10,18,10,dark,2)
 D(u?'person4':'hero0',14,0,16,22);B(14,17,22,7,u?'#416b44':'#cf4732')
 E(10,16,3,3,'#ffe785');if(u){B(17,22,20,9,'#46794d');E(25,29,6,6,ink);E(25,29,3,3,'#c1bfc1')}
})
sprite('car',46,26,(R,L,E,B)=>{
 B(10,2,26,15,'#347cac');B(2,11,42,11,'#378abb');R(13,5,20,7,'#a6d4e1');R(23,5,2,7,ink);R(3,14,5,3,'#ffd367')
 for(let x of [11,35]){E(x,21,5,5,dark);E(x,21,2,2,'#b1ad9c')}
})
sprite('emptyGarage',54,47,(R,L,E,B,D)=>{D('garage',0,0);B(6,19,43,27,'#607786');for(let y=20;y<45;y+=3)R(7,y,41,1,'#9fb7b8');R(22,37,9,2,ink);R(10,46,34,1,'#704a2c')})
const stepan=geo.buildings.find(b=>b[0]===981511884)
const fellow=geo.buildings.find(b=>b[0]===981511900)
const incidents=[
 ['goose','Гусиный переход','Гуси встали поперёк дороги. Алиса считает их, а последний гусёнок всё время возвращается в начало.','Подождать всю семью',[0,0,0,2]],
 ['horse','Соседские лошади','На лугу показались лошади. Алиса просит остановиться и зарисовать их в альбом.','Сделать набросок',[0,0,0,2]],
 ['cow','Колокольчик','На тропинке лежит колокольчик. Неподалёку мычит его хозяйка.','Вернуть пастуху',[0,2]],
 ['ram','Бараний парад','Бараны идут за самым кудрявым. Только он повернул к чужой калитке.','Позвать пастуха',[0,2]],
 ['cat3','Кот в посылке','В посылке у остановки кто-то мяукает. Кузьма собрался ехать в город!','Забрать домой',[0,0,0,2]],
 ['person4','Свободная доска','Лёва меняет забор. Для гаража осталась пара хороших досок.','Забрать в гараж',[0,0,2]],
 ['pie','Фирменный пирог','Юля устроила на улице слепую дегустацию. Подсказка пахнет яблоками.','Угадать начинку',[0,2]],
 ['elsa','Мяч в траве','Эльза нашла на прогулке потерянный школьный мяч.','Вернуть ребятам',[0,0,0,2]],
 ['hero2','Мелки на асфальте','Дети рисуют огромную карту Винного. Не хватает одного важного дома!','Нарисовать Рабочую, 5',[0,0,0,2]],
 ['wood','Подарок с берега','На берегу остались сухие дощечки от старого ящика.','Собрать для мастерской',[0,0,2]],
 ['food','Необычный обмен','В магазине раздают семена в обмен на смешную историю про кур.','Рассказать про патруль',[0,2]],
 ['hen','Беглая курица','Курица Натальи снова ушла гулять одна. Увидела Алексея и сама побежала домой.','Проводить до ворот',[0,1,0,1]]
]
let spots=[],nextSpot=0,trip=null,trafficTargets=[]
const riverside=[-226,-272]
function resetSpots(){
 resetVillage()
 trip=null;spots=[];nextSpot=performance.now()+28000
 for(let i=0;i<Math.min(5,2+state.today.filter(s=>s.startsWith('spot')).length);i++)addSpot(false)
}
function addSpot(announce){
 let i=spots.length;if(i>=5)return
 const k=(state.day*5+i*7+7+(i>1?state.surprise:0))%incidents.length
 const nearby=[[-30,16],[30,26],[-58,-49],[35,-35]]
 let [x,y]=i===0?nearby[state.day%4]:k===9?riverside:k===8?[school[1],school[2]]:k===10?[shop[1],shop[2]]:k===4?[stopB[1],stopB[2]]:named[(state.day*5+i*7)%named.length].slice(1,3)
 if(spots.some(s=>hyp(s.x-x,s.y-y)<25)){
  let b=named.find(b=>spots.every(s=>hyp(s.x-b[1],s.y-b[2])>35))
  if(b){x=b[1];y=b[2]}
 }
 spots.push({x,y,k,i});dirty=true
 if(announce&&walking()&&!yard&&!flock)toast('В селе что-то происходит! '+incidents[k][1]+' · На карте')
}
const visitSlot=()=>state.evening?'walkpm':'walkam'
const walking=()=>!state.today.includes(visitSlot())
const activeSpots=()=>walking()?spots.filter(p=>!state.today.includes('spot'+p.i)):[]
function spotList(){
 show(title('map','Что в селе?')+talkRow()+row('flock:start','elsa','Собрать кур с Эльзой',fed(9)?'Тренировка':'Проведите кур к курятнику')+projectRow()+'<p>На прогулке можно выбрать одну встречу днём и ещё одну вечером. Пропускать их можно без потерь.</p>'+row('life:list','people','Кто чем занят?','Найти родных и соседей на карте')+row('film:open','camera','Кино во дворе',frames()+' из 4 кадров')+activeSpots().map(({i,x,y,k})=>row('spot:go:'+i,incidents[k][0],incidents[k][1],Math.round(hyp(x,y))+' м от дома · '+amounts(incidents[spots[i].k][4],true))).join('')+
 (!activeSpots().length?'<p class="muted">'+(walking()?'Пока тихо. Загляните позже!':state.evening?'Обе прогулки завершены. До завтра!':'Дневная прогулка завершена. Следующая — вечером.')+'</p>'+(!walking()&&!state.evening?btn('year:evening','Дождаться вечера'):''):'')+
 row('spot:stepan','ural','Дом Степана','47 м от семейного дома')+row('spot:ride','ural','Мотопрогулка','Два Алексея и Степан')+row('spot:beach','car','Семьёй на речку','Пикник и прогулка')+row('places','house1','Места в селе')+btn('atlas','План Винного'))
}
function outings(a){
 let ride=a==='ride'
 show(title(ride?'ural':'car',ride?'Встреча у гаража':'Выезд к реке')+
 '<p>'+(ride?'Сосед Алексей живёт примерно в 120 метрах выше по Рабочей. После смены на СТО Алексей встречается с тёзкой, а Степан подъезжает на трёхколёсном «Урале». Взрослые надевают шлемы и выбирают маршрут.':'Наталья собирает корзину, Алиса зовёт Эльзу. Алексей забирает семью от гаража. Куда поедем?')+'</p>'+
 (ride?'<p class="muted">Из рассказов взрослых известно, что сосед Алексей ещё и делает самогон. Для общих посиделок он приносит морс.</p>':'')+
 (state.today.includes('trip')?'<p>Сегодня уже ездили. Завтра можно снова!</p>':!state.evening?btn('spot:wait:'+a,'Дождаться возвращения Алексея','green'):(ride?
 row('spot:start:0','bike','Круг по селу',amounts([1])+' → '+amounts([0,0,2,2],true))+row('spot:start:1','ural','За село, к полям',amounts([2])+' → '+amounts([0,0,4,3],true)):
 row('spot:start:2','car',season()===1?'Купание с родителями':'На прогулку с термосом',amounts([1])+' → '+amounts([0,0,0,3],true))+row('spot:start:3','food','Семейный шашлык',amounts([1,3])+' → '+amounts([0,0,0,6],true))))+btn('spot:list','На карте'))
}
function beginTrip(i){
 let costs=[[1],[2],[1],[1,3]],gain=[[0,0,2,2],[0,0,4,3],[0,0,0,3],[0,0,0,6]]
 if(!state.evening||state.today.includes('trip'))return
 if(!canPay(costs[i]))return shortage(costs[i])
 let t=['Алексей, сосед Алексей и Степан проехали по Рабочей. Лёва передал доски для двора.','За селом Степан остановил «Урал» у поля. Обратно в коляске везли доски для гаража.',season()===1?'Алиса купалась вместе с родителями. Эльза отряхнулась, и второй раз искупались все.':'Семья пила чай у Бобровки. Эльза принесла палку размером с мост.','Алексей приготовил шашлык, Наталья нарезала овощи. С берега увезли все вещи и весь мусор.'][i]
 let old=values();change(costs[i],gain[i]);state.today.push('trip');write(t)
 let path=road.slice().reverse(),idx=path.findIndex(p=>p[0]===-15.5)
 path=path.slice(Math.max(0,idx))
 if(i===0)path.push(...geo.roads.find(a=>a[0]==='Рабочая'&&a[1]>6)[2].slice(1),...road.slice().reverse().slice(0,idx+1))
 else{
  let north=geo.roads.find(a=>a[2].some(p=>p[0]===-70.3)&&!a[0])[2].slice()
  if(north[0][0]!==-70.3)north.reverse()
  if(i===1)path.push(...north.slice(1))
  else{let cut=north.findIndex(p=>p[1]<-270);path.push(...north.slice(1,cut+1),riverside)}
 }
 trip={start:performance.now(),route:route(path),i,t,g:gain[i],old};dlg.close();plan=false;showMode();fold(true);$('#trip').hidden=false
}
function endTrip(){
 if(!trip)return
 let {i,t,g,old}=trip;trip=null;$('#trip').hidden=true;fold(compact||H<520);goHome()
 show(title(i<2?'ural':'car','Снова на Рабочей, 5')+'<p>'+t+'</p>'+deltas(old)+btn('close','Вернуться во двор','green'))
}
function spotAction(act){
 let [,a,n]=act.split(':'),i=Number(n),s=spots[i]
 if(a==='list')return spotList()
 if(a==='stepan')return show(title('ural','Дом Степана')+'<p class="muted">47 м по прямой от Рабочей, 5</p><p>«Оба Алексея уже готовы? Тогда и я выкачу свой трёхколёсный „Урал“!»</p>'+row('spot:ride','bike','Встретиться для поездки','По селу или за его пределы')+btn('goto'+stepan[0],'Рассмотреть дом','green')+btn('locate','К семейному дому'))

 if(a==='ride'||a==='beach')return outings(a)
 if(a==='wait'){returnHome();return outings(n)}
 if(a==='start')return beginTrip(i)
 if(a==='end')return endTrip()
 if(a==='animal')return show(title(incidents[i][0],['Гуси на прогулке','Лошади','Коровы','Бараны'][i])+'<p>'+['Гуси идут строго гуськом. Почти.','Лошади неспешно проходят мимо дворов.','Слышно, как позванивают колокольчики.','Самый кудрявый баран опять впереди.'][i]+'</p>'+btn('spot:list','Что в селе?'))
 if(!walking()||!s||state.today.includes('spot'+i))return spotList()
 let [id,t,d,b,g]=incidents[s.k]
 if(a==='go'){destination=-1;dlg.close();plan=false;showMode();focusAt(s.x,s.y,Math.min(10,startZoom()));return}
 if(a==='open')return show(title(id,t)+'<p>'+d+'</p>'+picker('spot:take:'+i)+row('spot:take:'+i,id,b,amounts(g,true)+' · '+(state.evening?'Вечерняя':'Дневная')+' прогулка')+btn('close','Пройти мимо'))
 if(a==='take'){let old=values();state.today.push('spot'+i,visitSlot());change([],g);write(t+' · '+b+'.');payoff(id,t,b+'. Встреча записана в семейном дневнике.',old,'spot:list','Встречи в селе')}
}
function route(a){
 let lens=[0]
 for(let j=1;j<a.length;j++)lens.push(lens[j-1]+hyp(a[j][0]-a[j-1][0],a[j][1]-a[j-1][1]))
 return {a,lens,len:lens.at(-1)}
}
function pointAt({a,lens,len},s){
 let f=clamp(s,0,len),j=1
 while(j<lens.length-1&&lens[j]<f)j++
 let t=(f-lens[j-1])/(lens[j]-lens[j-1]||1),[x,y]=a[j-1],[u,v]=a[j]
 return [x+(u-x)*t,y+(v-y)*t,u<x?1:-1]
}
const traffic=geo.roads.map(r=>route(r[2])).filter(p=>p.len>140).flatMap((line,i)=>{
 let list=[]
 for(let s=0;s<line.len;s+=210)list.push({line,start:s+(i*39+54)%130,k:(i+list.length)%5})
 return list
})
traffic.push({line:route(road),start:139,k:0},{line:route(road),start:30,k:2})
function drawMoving(t){
 if(plan||z<1.2)return
 trafficTargets=[]
 function moving(key,x,y,w,dir,bob){
  let [u,v]=project(x,y);if(u<-80||u>W+80||v<-50||v>H+90)return
  let a=art[key],h=w*z*a.height/a.width
  ctx.save();ctx.translate(Math.round(u),Math.round(v));ctx.scale(dir,1);ctx.fillStyle='#48342545';ctx.beginPath();ctx.ellipse(0,0,w*z*.42,h*.13,0,0,7);ctx.fill();ctx.drawImage(a,Math.round(-w*z/2),Math.round(-h+bob),Math.round(w*z),Math.round(h));ctx.restore()
  return [u,v-h/2]
 }
 if(trip){
  let f=clamp((t-trip.start)/10000,0,1),s=trip.route.len*f
  for(let j=0;j<(trip.i<2?3:1);j++){let [x,y,d]=pointAt(trip.route,s-7*j);moving(trip.i>=2?'car':j===2?'ural':'bike',x,y,6,d,0)}
  if(f>=1)endTrip()
  return
 }
 for(let {line,start,k} of traffic){
  let s=(start+t*(k==4?.006:.0008))%(line.len*2),rev=s>line.len
  for(let j=0;j<(k===0?4:k===4?1:2);j++){
   let q=(s+j*(k===0?2.6:5.1))%(line.len*2)
   let [x,y,dir]=pointAt(line,q>line.len?line.len*2-q:q)
   let a=moving(['goose','horse','cow','ram','car'][k],x,y,[2.1,4.6,4.3,3.3,5][k],rev?-dir:dir,k===4?0:1.3*Math.sin(t/135+j*4))
   if(a&&k<4)trafficTargets.push([...a,k])
  }
 }
}
function ambient(t){
 if(trip){
  if(dlg.open){trip=null;$('#trip').hidden=true;return}
  let [x,y]=pointAt(trip.route,trip.route.len*clamp((t-trip.start)/10000,0,1))
  x0=x;y0=y;z=trip.i===1?2.45:4;dirty=true;return
 }
 if(t>=nextSpot&&spots.length<5&&!dlg.open&&!document.hidden){addSpot(true);nextSpot=t+34000}
}
function worldPins(tag){
 $('#cinema').hidden=!!trip
 if(trip)return
 fieldPins(tag);reelPin(tag);yardPins(tag)
 if(state.request&&!field&&!plan){
  const [,,t,k,[x,y]]=requests[state.request.i]
  tag(x,y,icon(k,22)+t,'landmark jobTarget','talk:site',26)
 }
 if(destination>=0){let {b}=requestInfo(destination);tag(b[1],b[2],'Поручение','talk task','year:letter:'+destination,12)}
 if(z>1.1)tag(stepan[1],stepan[2],icon('ural',24)+'Дом Степана','landmark','spot:stepan',plan?8:z*7.6)
 if(z>.5)tag(fellow[1],fellow[2],icon('bike',26)+'Дом соседа Алексея','landmark','spot:ride',plan?10:z*8)
 let open=activeSpots()
 for(let s of open)tag(s.x,s.y,icon(incidents[s.k][0],24),'surprise','spot:open:'+s.i,10)
 $('#mapEvents').innerHTML=icon('map',25)+'На карте <b>'+(pendingTalk()?'!':open.length)+'</b>'
}
