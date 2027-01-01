let key='vinnoe.family.v1'
const fresh=()=>({...yearData(),...reelData(),...yardData(),evening:false,used:[],day:1,energy:5,food:2,wood:2,heart:0,pies:0,table:0,invited:[],won:false,orchard:0,bench:0,oven:0,log:['День 1. Алексей, Наталья и Алиса решили устроить праздник на Рабочей, 5. Даже куры вызвались помочь.']})
let cloud=null
let state=fresh(),saveOK=true
const dlg=$('#panel'),body=$('#body'),costKeys=['energy','food','wood','heart']
const maxEnergy=()=>5+state.bench
const complete=()=>state.pies>=3&&state.table&&state.invited.length>=4
const resIcons=['bolt','food','wood','heart'],resNames=['Силы','Продукты','Доски','Дружба']
const svg=(k,w=22)=>'<svg width="'+w+'" height="'+w+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+({
 gear:'<path d="m10 2 4 0 .7 2.6 2.1 1.2 2.6-.6 2 3.5-1.9 2v2.6l1.9 2-2 3.5-2.6-.6-2.1 1.2L14 22h-4l-.7-2.6-2.1-1.2-2.6.6-2-3.5 1.9-2v-2.6l-1.9-2 2-3.5 2.6.6 2.1-1.2Z"/><circle cx="12" cy="12" r="3.3"/>',
 pin:'<path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.7"/>',
 expand:'<path d="M4 9V4h5m6 0h5v5M4 15v5h5m6 0h5v-5"/>',
 fold:'<path d="M5 12h14"/>'
})[k]+'</svg>'
const btn=(a,t,c='')=>'<button class="btn full '+c+'" data-act="'+a+'">'+t+'</button>'
const row=(a,k,t,sub='',disabled=false)=>'<button class="row" data-act="'+a+'" '+(disabled?'disabled':'')+'>'+icon(k,35)+'<span>'+t+(sub?'<small>'+sub+'</small>':'')+'</span><em>›</em></button>'
const title=(k,t)=>'<h2>'+icon(k,38)+t+'</h2>'
function amounts(ar,plus=false){
 return ar.map((v,i)=>!v?'':icon(resIcons[i],18)+' '+(plus&&v>0?'+':'')+v).join(' ')
}
function show(content){body.innerHTML=content;if(!dlg.open)dlg.showModal();dlg.scrollTop=0}
function toast(t){let a=$('#toast');a.textContent=t;a.hidden=false;clearTimeout(toast.id);toast.id=setTimeout(()=>a.hidden=true,2800)}
function write(log){
 state.log.unshift('День '+state.day+'. '+log);state.log.length=Math.min(120,state.log.length)
 if(cloud)cloud.save()
 else try{localStorage.setItem(key,JSON.stringify(state));saveOK=true}catch{saveOK=false}
 update()
}
function update(){
 syncVillage()
 atlas(mini,state.flowers);
 $('#bar').innerHTML='<button id="brand" class="panel flex" data-act="home">'+icon('house0',53)+'<div><b>Простоквашино</b><small>'+svg('pin',14)+'Винное · '+timeOfYear()+'</small></div></button>'+
 '<div class="panel" id="stock">'+costKeys.map((k,i)=>'<button data-act="stock" title="'+resNames[i]+'">'+icon(resIcons[i],29)+state[k]+(i===0?'<span>/'+maxEnergy()+'</span>':'')+'</button>').join('')+'</div>'+
 '<div class="flex"><div class="flex panel" id="time">'+icon('sun',37)+'<div>День '+state.day+'<small>'+(weekday()+' · '+homeTime())+'</small></div><button aria-label="Завершить день" class="btn blue" title="Завершить день" data-act="rest">'+icon('moon',21)+'Завершить день</button></div><button aria-label="Настройки" title="Настройки" class="square panel" data-act="settings">'+svg('gear',25)+'</button></div>'
 let goals=[['pie','Испечь пироги',state.pies,3,'do-pies'],['table','Собрать стол',state.table,1,'do-table'],['people','Позвать гостей',state.invited.length,4,'people']]
 $('#mission').innerHTML='<div class="cap">'+(state.won?'Праздник удался!':'Алексей · Наталья · Алиса')+'</div><h2>Праздник во дворе</h2>'+goals.map(([k,t,v,m,a])=>'<button class="check '+(v>=m?'done':'')+'" data-act="'+a+'">'+icon(k,27)+t+'<b>'+(v>=m?'✓':v+'/'+m)+'</b></button>').join('')+
 nextIdea()
 yearHUD();$('#mission').insertAdjacentHTML('beforeend','<button class="yearLink townLink" data-act="village:list">Винное · '+state.projects.length+'/4 построек · ★ '+state.stars+'</button>');reelHUD();roster();dirty=true
}
function fold(value){$('#quest').hidden=value;$('#showQuest').hidden=!value}
function init(){
 resize();resetSpots();fold(compact||H<520)
 $('#banner').innerHTML=icon('welcome',300)+'<button id="fold" title="Скрыть цель" data-act="fold">'+svg('fold',17)+'</button>'
 $('#showQuest').innerHTML=icon('list',25)+'<span>Цель</span>'
 $('#nav').innerHTML=[['family','family','Семья'],['jobs','list','Дела'],['build','hammer','Мастерская'],['people','people','Гости'],['year:hub','sun','Сезоны'],['diary','book','Дневник']].map(([a,k,t])=>'<button data-act="'+a+'">'+icon(k,38)+t+'</button>').join('')
 $('#controls').innerHTML='<button title="К дому" data-act="locate" class="square panel">'+icon('house0',33)+'</button><button id="mode" title="План села" data-act="mode" class="square panel">'+icon('map',33)+'</button><div class="panel group"><button title="Приблизить" data-act="in">+</button><button title="Отдалить" data-act="out">−</button></div>'
 $('#overview>div').insertAdjacentHTML('beforeend',svg('expand',24))
 update();goHome();requestAnimationFrame(paint)
 document.fonts.ready.then(()=>dirty=true)
}
const villagers=[
 ['Михаил','муж Юли','Мы с Юлей уже собираемся к вам. Алексей просил захватить молоток. Или всё-таки весь сарай?','Помочь разобрать доски',[0,0,2,1]],
 ['Юля','сестра Натальи','Наташа, я сварила варенье для праздника! Ложка в нём стоит. И вторая тоже!','Собрать ягоды вместе',[0,2,0,1]],
 ['Бабушка Лена','бабушка Алисы','Алиса, давай испечём пирожки. Только сначала пересчитаем котов, чтобы знать, сколько пирожков прятать!','Замесить тесто вместе',[0,2,0,2]],
 ['Серик','пасечник','Пчёлы просили передать, что тоже придут. Для них отдельную ложечку мёда!','Разлить мёд по банкам',[0,2,0,1]],
 ['Лёва','сосед-умелец','У меня есть доски с историей. Раньше они были забором, потом плотом. Теперь хотят стать столом.','Привезти доски',[0,0,2,1]],
 ['Соня','капитан дворовой команды','Мы уже придумали эстафету. Пока выигрывает курица. Она не знает, где финиш.','Разметить дорожки',[0,0,0,2]]
]
const actions=()=>jobList({
 harvest:['food','Заполнить погреб',[3],[0,9],'Дома собрали запасы и подписали все банки, даже пустые.'],
 lumber:['wood','День в мастерской',[3],[0,0,9+3*Number(earned(9,0))],'В гараже теперь аккуратные стопки досок. Рэкс лично пересчитал каждую.'],
 volunteer:['people','Помочь всей улице',[3],[0,0,0,9],'Соседи вместе расчистили дорожки, поправили заборы и выпили целый самовар чая.'],
 gather:['food','Забрать овощи',[1],[0,3,0,0],'Забрали корзину свежих овощей у огорода. Огурец в форме утки оставили на выставку.'],
 chop:['wood','Разобрать доски',[1],[0,0,3+Number(earned(9,0)),0],'Нашли сухие доски в сарае у дома. Паук переехал на соседнюю полку.'],
 pies:['pie','Испечь пирог',[1,state.oven?1:2],[0,0,0,1],'Пирог на подоконнике! Дежурить у окна вызвалась самая голодная курица.',3],
 table:['table','Собрать стол',[2,0,5],[0,0,0,2],'Во дворе появился большой стол. На проверку прочности пришли все куры.',1],
 orchard:['tree4','Посадить яблони',[1,1,3],[],'У дома вырос сад! Каждое утро в корзине будет на одно яблоко больше.',1,'+1 продукт каждое утро'],
 bench:['hammer','Сделать скамейку',[1,0,4],[],'Теперь на крыльце можно отдохнуть. С завтрашнего дня прибавится одна сила.',1,'+1 сила со следующего утра'],
 oven:['pie','Улучшить печь',[1,0,3],[],'Печь держит тепло! Теперь на пирог нужен всего один продукт.',1,'На пирог уходит 1 продукт'],
 exchange:['wood','Сменять продукты на доски',[0,3],[0,0,3],'В магазине обменяли продукты из дома на три доски.'],
 mural:['book','Нарисовать афишу',[1],[0,0,0,3],'В школе нарисовали афишу с домом на Рабочей, 5. Петух позировал целый час.'],
 bus:['people','Встретить гостей',[1],[0,2,0,2],'От остановки проводили гостей к дому. Они привезли яблоки.'],
 water:['food','Прогулка к Бобровке',[1],[0,2,0,1],'Вернулись с берега с земляникой и идеей для игры в кораблики.'],
 help:['people','Попросить помощи',[0,0,0,3],[1],'Соседи взяли на себя уборку во дворе. Появилась одна свободная сила.']
})
const canPay=cost=>cost.every((v,i)=>state[costKeys[i]]>=v)
const missing=cost=>cost.map((v,i)=>v>state[costKeys[i]]?icon(resIcons[i],18)+' '+(v-state[costKeys[i]]):'').filter(Boolean).join(' · ')
function change(cost,gain){
 costKeys.forEach((k,i)=>state[k]+=(gain[i]||0)-(cost[i]||0))
 if(state.energy<=1)state.evening=true
}
function item(id){
 let [k,t,c,g,,limit,benefit]=actions()[id],done=limit&&state[id]>=limit
 return row('do-'+id,k,t,done?'Готово':closedReason(id)||((boosted(id)?'★ ':'')+amounts(c)+' → '+(benefit||((id=='pies'||id=='table')?icon(k,20)+' +1 ':'' )+amounts(g,true))),done||!!closedReason(id))
}
function doAction(id,share=false){
 if(closedReason(id))return unavailable(id)
 let [k,t,c,g,msg,limit]=actions()[id]
 if(share){
  const opt=alternative(id)
  if(!opt)return
  ;[t,g,msg]=opt
 }
 if(id==='help'&&state.today.includes('help'))return show(title('people','Соседи уже помогли')+btn('rest','Новый день'))
 if(limit&&state[id]>=limit)return show(title(k,'Уже готово')+'<p>Это дело уже выполнено. Можно заняться остальными приготовлениями.</p>'+btn('home','К дому'))
 if(id=='help'&&state.energy>=maxEnergy())return show(title(k,'Силы на месте')+'<p>Приберегите помощь на потом.</p>'+btn('jobs','К делам'))
 if(!canPay(c))return shortage(c)
 let old=values();useSite(id);if(id==='help')state.today.push('help');change(c,g);if(limit)state[id]++
 write(msg);payoff(k,t,msg,old)
}
function shortage(c){
 show(title('list','Немного не хватает')+'<div class="cost">Нужно '+amounts(c)+'</div><p>Ещё нужно '+missing(c)+'.</p>'+
 (c[0]>state.energy?btn('rest','Завершить день','blue')+(state.heart>=3?item('help'):''):'')+
 (c[1]>state.food?item('gather'):'')+(c[2]>state.wood?item('chop'):'')+(c[3]>state.heart?item('mural')+btn('pets','Заглянуть к питомцам'):'')+btn('film:market','Обмен у калитки')+btn('jobs','На карту'))
}
function meet(id,k){
 let [n,role,text,task,gain]=villagers[k],done=state.invited.includes(id)
 show(title('person'+k,n)+currentTask(guestKeys[k])+'<div class="cap">'+role+'</div><p>«'+(done?'Увидимся на Рабочей, 5! Я уже запомнил'+([1,2,5].includes(k)?'а':'')+' дорогу.':text)+'»</p>'+
 (done?btn('people','Другие гости'):('<p class="muted">Помогите и пригласите в гости на Рабочую, 5.</p>'+picker('invite'+k)+row('invite'+k,'heart',task,displayChange([1],gain))))+btn('visit'+k,'Показать на карте','green'))
}
function invite(k){
 if(state.invited.includes('p'+k))return
 if(!state.energy)return shortage([1])
 let old=values();change([1],villagers[k][4]);state.invited.push('p'+k);if(!state.today.includes('friend'+k)){state.friends[k]++;state.today.push('friend'+k)}
 write(villagers[k][0]+' теперь в списке гостей на Рабочей, 5.');payoff('person'+k,'Приглашение принято!',state.log[0],old,'people','Позвать ещё гостей')
}
function place(b){
 if(b===home)return openPanel('home')
 if(b===fellow)return outings('ride')
 if(b===stepan)return spotAction('spot:stepan')
 if(destination>=0&&requestInfo(destination).b===b)return letter(destination)
 if(b[0]==981511859&&!plan)return openPanel('build')
 let [id,x,y,k,,,addr]=b,head=names[k]
 let role={school:'mural',shop:'exchange',stop:'bus',big:'chop',shed:'chop'}[k]
 let who=id%villagers.length
 show(title(k=='shop'?'food':k=='shed'?'shed':'house'+(1+id%5),addr||head)+
 '<p class="muted">'+(plan?'Контур из OpenStreetMap. ':'')+Math.round(hyp(x,y))+' м по прямой от Рабочей, 5</p>'+
 (role?item(role):'<p>'+villagers[who][0]+' '+(state.invited.includes('p'+who)?'уже в списке гостей.':'заходит сюда по пути к вашему дому.')+'</p>'+row('meet'+who,'person'+who,'Поговорить',villagers[who][1]))+
 flowersRow(id)+btn('goto'+id,'Рассмотреть вблизи','green')+btn('locate','Назад к дому'))
}
const events=[
 ['elsa','Эльза встречает гостей','Юля и Михаил уже на подходе. Эльза встречает их у калитки с одной тапочкой. Где вторая?',['Попросить Эльзу поискать',[0,0,0,2]],['Позвать всех на чай',[0,2]]],
 ['hen','Куриный патруль','Алиса заметила, что куры выстроились у крыльца в шеренгу. Похоже, требуют работу.',['Отправить искать жуков',[0,2]],['Назначить почётной охраной',[0,0,0,2]]],
 ['cat0','Тайна старого Мура','Бабушка Лена принесла корзину. Мур улёгся на крышку и делает вид, что она всегда была его кроватью.',['Заманить Мура на подушку',[0,3]],['Смастерить коту лежанку',[0,0,2]]],
 ['person0','Находка в гараже','Рэкс залаял у гаража. Алексей нашёл там старый ящик. Что заберём?',['Планки от ящика',[0,0,3]],['Банки компота',[0,3]]],
 ['person1','Оркестр у калитки','Соседи принесли ложки и кастрюли. Все ждут первого взмаха половником.',['Сыграть для всей улицы',[0,0,0,3]],['Перекусить и поработать',[0,1,1]]],
 ['tree4','Яблочный дождь','Ветер растряс яблоню у дома. Яблоки так и скачут по дорожке!',['Собрать для пирогов',[0,3]],['Поделиться с соседями',[0,0,0,3]]],
 ['person4','Большой обмен','Лёва принёс к воротам две коробки. Выбирайте любую!',['Взять доски',[0,0,3]],['Взять угощение',[0,3]]],
 ['sun','Длинный день','Солнце заглянуло в окна раньше обычного. Даже петух ещё спит.',['Встать пораньше',[0,0,2]],['Устроить общий завтрак',[0,0,0,2]]]
]
function rest(){
 let [k,t,desc,...choices]=tomorrow()
 show(title('moon','Завершить день '+state.day+'?')+'<p class="muted">Утром силы восстановятся до '+maxEnergy()+'. Запасы останутся.'+(state.orchard?' Сад даст 1 продукт.':'')+'</p>'+
 '<div class="cap">Завтра у дома</div><h3 class="flex">'+icon(k,32)+t+'</h3><p>'+desc+'</p>'+choices.map(([t,a],i)=>row('sleep'+i,'sun',t,'Начать новый день '+amounts(a,true))).join('')+btn('close','Пока остаться'))
}
function sleep(i){
 let old=values(),[t,g]=tomorrow()[3+i];state.energy=maxEnergy();state.day++;state.used=[];nextMorning();resetSpots();state.food+=state.orchard;change([],g)
 write(t+'. Начался новый день.');goHome()
 if(state.day>=112&&matter()===16&&!state.firstYear)return finale()
 show(title('sun','День '+state.day+' · '+weekday())+'<div class="cap">'+timeOfYear()+' · '+weather()+'</div><p>'+t+'. Алексей уехал на СТО в Усть-Каменогорск. '+(schoolDay()?'Алиса поехала в городскую школу.':'Алиса сегодня дома.')+'</p>'+deltas(old)+(state.plots.some(p=>p&&p.due<=state.day)?row('year:beds','food','Урожай созрел!'):'')+'<div class="direction">★ '+opportunity()[1]+'</div>'+btn('jobs','Что есть на карте?','green')+btn('close','К дому'))
}
function party(){
 if(!complete())return openPanel('home')
 show(icon('welcome',400).replace('<img','<img class="scene"')+title('heart',state.won?'Тёплый вечер':'Пора накрывать на стол!')+'<p>На Рабочей, 5 пахнет пирогами. Алексей и Наталья накрыли стол, Алиса усадила гостей. Эльза и Рэкс первыми услышали шаги у ворот, а Мур уже спит на лучшем месте.</p><p>Сегодня с семьёй за столом — '+state.invited.map(p=>villagers[Number(p.slice(1))][0]).join(', ')+'.</p>'+
 (state.won?'<p class="cap">Праздник состоялся · День '+state.won+'</p>'+btn('year:story','Начать главу «'+(chapters[matter()]?.[0]||'Семейный финал')+'»','green')+btn('close','Продолжить прогулку'):btn('finish','Открыть калитку!','green')))
}
function localProfile(){
 const name=typeof welcomeScreen==='undefined'?'Игрок':welcomeScreen.name
 return row('profile:local','people','Игрок · '+name,'Сменить игрока на этом устройстве')
}
function openPanel(p){
 const content={
  home:()=>title('house0','Рабочая, 5')+'<div class="cap">Семейный дом · село Винное</div><p>Наталья, Алексей и Алиса зовут гостей! Испеките три пирога, соберите стол и пригласите четверых родных и соседей. Спешить некуда.</p>'+row('family','family','Семья и питомцы','Помочь по хозяйству')+(complete()?btn('party',state.won?'Вспомнить праздник':'Устроить праздник!','green'):'')+row('year:hub','sun','Четыре сезона','Путь к семейному альбому')+item('pies')+item('table')+row('people','people','Позвать гостей',Math.min(4,state.invited.length)+' из 4')+btn('locate','Показать дом','green'),
  shift:()=>title('hammer','Большое дело')+'<p>Семья посвящает полдня одному занятию. Это удобно для крупных проектов.</p>'+['harvest','lumber','volunteer'].map(item).join('')+btn('field:list','Все дела'),
  jobs:()=>title('list','Дела у дома')+'<p class="muted">Выберите место, затем нажмите зелёную метку на карте. В огороде, гараже и школе можно поработать один раз за день. На одно место выбирайте обычное или большое дело.</p>'+(state.won?row('shift','hammer','Большое дело','Сделать за раз работу на три силы'):'')+row('film:market','people','Обмен у калитки','Без затрат сил · Осталось '+swapsLeft())+row('year:hub','sun','Занятия на сегодня','Главы, огород, поручения и игры')+(state.won?['gather','chop','mural','help']:['gather','chop','pies','table','mural','help']).map(item).join('')+item('water')+item('bus')+row('farm','barn','Хозяйство','Собрать яйца или отдохнуть')+row('people','people','Пригласить гостей','Помочь и позвать в гости')+btn('rest','Завершить день','blue'),
  build:()=>title('hammer','Мастерская')+projectRow()+row('yard:open','hive','Разметить огород','Посевы, полив и постройки')+'<p>Улучшения останутся во дворе на Рабочей, 5. Для праздника хватит одного стола.</p>'+['table','bench','orchard','oven','chop'].map(item).join(''),
  people:()=>title('people','Родные и соседи')+'<p class="muted">Выберите гостя и найдите зелёную метку. Ждём всех на Рабочей, 5! Приглашено '+state.invited.length+' из 6.</p>'+row('year:bonds','heart','Укрепить дружбу')+row('spot:ride','ural','Алексей и Степан','Вечерние мотопрогулки')+villagers.map(([n,r,,task,g],i)=>row('meet'+i,'person'+i,n,state.invited.includes('p'+i)?'✓ В списке гостей':r+' · '+amounts(g,true))).join(''),
  diary:()=>title('book','Семейный дневник')+(cloud?cloud.row():localProfile())+row('year:album','book','Альбом семьи',matter()+' из 16 страниц')+row('year:backup','list','Сохранить игру в файл')+row('year:restore','book','Загрузить из файла')+(cloud?'':'<p class="muted">'+(saveOK?'Игра сохраняется в этом браузере автоматически.':'Браузер не разрешил сохранить игру. Прогресс доступен до закрытия страницы.')+'</p>')+state.log.map(t=>'<p class="log">'+t+'</p>').join(''),
  stock:()=>title('food','Запасы дома')+['Возвращаются каждое утро. Нужны для работы.','Собирайте урожай и пеките пироги.','Ищите в сарае. Из них можно делать мебель.','Помогайте жителям. Три сердца можно обменять на одну силу.'].map((t,i)=>row(['rest','jobs','build','people'][i],resIcons[i],resNames[i]+' · '+state[costKeys[i]],t)).join('')+item('help'),
  settings:()=>title('book','Об игре')+(cloud?cloud.row():localProfile())+'<p>«Простоквашино» — семейное название Винного. Семья и питомцы взяты из жизни. Диалоги, события и остальные соседи придуманы для игры.</p><p>Нажмите «Мой огород», выберите семена и клетку. Кнопка «Полив» позволяет протянуть шланг от капли к посевам. Пустите воду до конца дня. Звёзды за урожай нужны для построек в селе. Нажимайте на реплики жителей, чтобы услышать просьбы.</p><p>В «Делах» выбирайте зелёные метки. Звёздочка отмечает бонус дня. В списке можно наметить маршрут. Маршрут отменяется по × или Esc. После подтверждения герой пойдёт к месту работы. Чтобы сразу увидеть результат, нажмите «Пропустить» или Esc. Нажимайте на дома, жителей и грядки. Перетаскивайте карту и меняйте масштаб колёсиком, кнопками или двумя пальцами.</p><p class="muted">Дороги и 708 контуров построек — © OpenStreetMap contributors, ODbL. Адрес сверен по 2ГИС. Дворы, внешний вид построек, зелень и игровые роли условны. План показывает исходные контуры.</p>'+row('atlas','map','План Винного')+row('here','map','Показать контуры здесь')+row('places','house1','Места в селе')+row('diary','book','Сохранения и дневник')+btn('reset','Начать заново'),
  places:()=>title('map','Места в селе')+row('locate','house0','Рабочая, 5')+row('center','map','Центр Винного')+row('goto'+school[0],'book','Школа')+row('goto'+shop[0],'food','Магазин')+row('goto'+stopB[0],'people','Остановка')+row('spot:beach','car','Семейная поездка к реке')+row('river','tree1','Берег Бобровки')+item('water'),
  reset:()=>title('book','Начать заново?')+'<p>Дневник, запасы и все улучшения будут удалены.'+(cloud?' Это касается только текущего игрока на всех его устройствах. Отменить сброс нельзя.':'')+'</p>'+btn('close','Продолжить игру','green')+btn('restart','Сбросить прогресс')
 }
 if(content[p])show(content[p]())
}
document.addEventListener('click',e=>{
 if(e.target===dlg){let a=dlg.getBoundingClientRect();if(e.clientX<a.left||e.clientX>a.right||e.clientY<a.top||e.clientY>a.bottom)dlg.close();return}
 let act=e.target.closest('[data-act]')?.dataset.act
 if(!act)return
 if(walk){if(act==='skip')endScene();return}
 if(flock)return stopFlock()
 if(yard&&!act.startsWith('yard:'))exitYard()
 if(act.startsWith('life:')){dismissField();return act==='life:list'?villageList():showResident(Number(act.split(':')[1]))}
 if(act.startsWith('portrait:'))return locatePerson(Number(act.split(':')[1]))
 if(act.startsWith('film:'))$('#toast').hidden=true
 if(act.startsWith('field:'))return fieldAction(...act.split(':').slice(1))
 if(!['in','out','fold','unfold'].includes(act))dismissField()
 if(act==='profile:local')return location.reload()
 if(cloud&&act.startsWith('profile:'))return cloud.action(act.slice(8))
 if(trip&&act!=='spot:end')return endTrip()
 if(!beginScene(act)){if(reduced()){const scene=sceneFor(act);if(scene)lastHelper=scene.actor.k}executeAction(act)}
})
function executeAction(act){
 const [group,cmd,arg,extra]=act.split(':')
 if(group==='flock')return startFlock()
 if(group==='talk')return talkAction(cmd)
 if(group==='yard')return yardAction(cmd,arg,extra)
 if(group==='village')return villageAction(cmd,Number(arg))
 if(act.startsWith('film:'))return filmAction(act)
 if(act==='jobs')return jobsMap()
 if(act.startsWith('year:'))return yearAction(act)
 if(act.startsWith('spot:'))return spotAction(act)
 if(act.startsWith('share-'))return doAction(act.slice(6),true)
 if(act.startsWith('confirm-'))return doAction(act.slice(8))
 if(['family','pets','farm'].includes(act))return groupPanel(act)
 if(act.startsWith('fam'))return dlg.open?direct('family',Number(act.slice(3))):familyScreen(Number(act.slice(3)))
 if(act.startsWith('care'))return care(Number(act.slice(4)))
 if(act.startsWith('find')){let k=Number(act.slice(4));if(away(k))return city(k);let [x,y]=household()[k];travel(x,y,Math.min(19,startZoom()*1.5));return}
 if(act.startsWith('meet')){let k=Number(act.slice(4));return dlg.open?direct('guest',k):meet('p'+k,k)}
 if(act.startsWith('invite'))return invite(Number(act.slice(6)))
 if(act.startsWith('sleep'))return sleep(Number(act.slice(5)))
 if(act.startsWith('do-'))return direct('job',act.slice(3))
 if(act.startsWith('place')&&act!='places')return place(geo.buildings.find(b=>b[0]==Number(act.slice(5))))
 if(act=='party')return party()
 if(act=='rest')return rest()
 if(act=='finish'&&complete()&&!state.won){state.evening=true;state.won=state.day;write('Праздник состоялся! Последнюю крошку торжественно вручили курице.');dlg.close();goHome();party();return}
 function travel(x,y,s){dlg.close();plan=false;showMode();if(compact)fold(true);focusAt(x,y,s)}
 if(act.startsWith('goto')){let b=geo.buildings.find(b=>b[0]==Number(act.slice(4)));return travel(b[1],b[2],Math.min(9,startZoom()))}
 if(act.startsWith('visit'))return travel(...peopleNow()[Number(act.slice(5))].slice(0,2))
 if(act.startsWith('road')){let a=geo.roads[Number(act.slice(4))][2];return travel(...a[Math.floor(a.length/2)],4)}
 switch(act){
 case 'restart':if(cloud)return cloud.reset();pending=null;puzzle=null;state=fresh();resetSpots();destination=-1;try{localStorage.removeItem(key)}catch{}update();dlg.close();goHome();break
 case 'close':dlg.close();break
 case 'in':zoom(1.5);break
 case 'out':zoom(1/1.5);break
 case 'fold':fold(true);break
 case 'unfold':if(H<540)state.won?storyPanel():openPanel('home');else fold(false);break
 case 'locate':dlg.close();if(compact)fold(true);goHome();break
 case 'center':travel(-478,-325,2.6);break
 case 'river':travel(-226,-273,6);openPanel('places');break
 case 'here':dlg.close();plan=true;showMode();frameChange();break
 case 'mode':if(plan){travel(x0,y0,z<1.5?3:z);break}
 case 'atlas':dlg.close();overview();break
 case 'home':goHome();openPanel('home');break
 default:openPanel(act)
 }
}
$('#restore').addEventListener('change',e=>loadBackup(e.target))
init()
