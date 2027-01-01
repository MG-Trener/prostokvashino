// The same three family plots are used by the garden, chapters and school story.
const yardData=()=>({hives:[],scare:[],hose:[],stars:0,projects:[],flowers:[],favours:[],request:null})
let yard=null
const tiles=Array.from({length:12},(_,i)=>[12.5+4*(i%3),-17.5+5.7*Math.floor(i/3)])
const touching=(a,b)=>Math.abs(a%3-b%3)+Math.abs(Math.floor(a/3)-Math.floor(b/3))===1
const sameLine=(a,b)=>a%3===b%3||Math.floor(a/3)===Math.floor(b/3)
const pumpFor=day=>[3,9,0,6][Math.floor((day-1)/7)%4]
const built=i=>state.projects.includes(i)
const hoseLimit=()=>built(0)?7:4
const watered=()=>state.today.includes('watered')
const cropAt=i=>state.plots.find(p=>p&&p.cell===i)
const pieceAt=i=>state.hives.includes(i)?'hive':state.scare.includes(i)?'scare':''
const vacant=i=>!pieceAt(i)&&!cropAt(i)
const freeCell=()=>tiles.findIndex((_,i)=>vacant(i))
const bonusFood=i=>Number(state.scare.some(n=>sameLine(n,i)))
const bonusLove=i=>Number(state.hives.some(n=>touching(n,i)))
const starsFor=p=>Number(!!p.wet)+(built(2)&&p.k===2?1:0)
function checkYard(s){
 for(const [key,max,limit] of [['hives',2,11],['scare',1,11],['hose',7,11],['projects',4,3],['favours',6,5]]){
  const a=s[key]
  if(!validList(a,max,i=>validInt(i,limit))||new Set(a).size!==a.length)throw Error(key)
 }
 if(!validList(s.flowers,geo.buildings.length,id=>flowerHouse(id))||new Set(s.flowers).size!==s.flowers.length)throw Error('flowers')
 const occupied=new Set([...s.hives,...s.scare])
 if(occupied.size!==s.hives.length+s.scare.length)throw Error('building')
 s.plots=s.plots.map((p,i)=>{
  if(!p)return null
  const cell=p.cell===undefined?[4,1,10][i]:p.cell
  if(!validInt(cell,11)||occupied.has(cell)||p.wet!==undefined&&typeof p.wet!=='boolean')throw Error('plot')
  occupied.add(cell);return {cell,s:p.s,k:p.k,due:p.due,wet:!!p.wet}
 })
 if(s.hose.length>(s.projects.includes(0)?7:4)||s.hose.some((v,i)=>i?!touching(s.hose[i-1],v):v!==pumpFor(s.day)))throw Error('hose')
 const r=s.request
 if(r!==null){
  if(!r||!validInt(r.a,10)||!validInt(r.b,10)||r.a===r.b||!validInt(r.i,requests.length-1)||s.today.includes('talkdone'))throw Error('request')
  s.request={a:r.a,b:r.b,i:r.i}
 }
}
const villageWorks=[
 ['Насос у реки','pier',[-225,-264],2,[1,3,5,2],'Новый насос подаёт воду на 7 клеток вместо 4.','Михаил нашёл старый насос. Ему нужна прочная пристань, чтобы половодье не унесло его до лета.'],
 ['Ярмарка','stall',[shop[1]+10,shop[2]+8],3,[1,8,4,3],'Соседи привозят по одной доске каждое утро.','Юля предлагает открыть лавку у магазина. За варенье жители готовы делиться стройматериалами.'],
 ['Школьная теплица','glass',[school[1]+13,school[2]+9],4,[1,6,7,5],'Последняя культура в каждом сезоне даёт ещё одну звезду.','Алиса хочет устроить выставку самых больших плодов. В теплице ей помогут отбирать семена.'],
 ['Сцена на Рабочей','stage',[19,36],7,[2,12,10,9],'По вечерам у сцены собираются музыканты. Семья получает 1 сердце утром.','Степан предлагает привезти на «Урале» декорации. Эльза уже выучила выход на поклон.']
]
const projectRow=()=>row('village:list','stage','Преображение Винного',state.projects.length+' из 4 · ★ '+state.stars+' за урожай')
function villageAction(cmd,i){
 if(cmd==='flowers'){
  const b=flowerHouse(i)
  if(!b||state.flowers.includes(i)||state.stars<1||state.food<2)return
  const old=values();state.flowers.push(i);state.stars--;change([0,2],[])
  const msg='Во дворах Винного уже '+state.flowers.length+' цветников. На мини-карте они отмечены розовым.'
  write(msg);dlg.close();plan=false;showMode();fold(true);focusAt(b[1],b[2],14)
  return receipt('flowers','Цветник · −1 ★',msg,old)
 }
 if(cmd==='list')return show(title('stage','Преображение Винного')+'<p>★ '+state.stars+' в запасе. Проведите воду к посевам. Каждая политая грядка даст звезду при сборе. Выбирайте, куда вложить урожай и доски.</p>'+
  villageWorks.map(([name,img,,stars,c,perk],j)=>row('village:go:'+j,img,name,(built(j)?'✓ Построено':'★ '+stars+' · '+amounts(c))+'<br>'+perk)).join('')+row('atlas','flowers','Цветущие улицы · '+state.flowers.length,'Выберите на карте соседский дом. За 1 ★ и 2 продукта можно разбить цветник у крыльца.')+btn('yard:open','В огород','green'))
 const [name,img,to,stars,c,perk,story]=villageWorks[i]
 if(cmd==='go'){
  dlg.close();fold(true);plan=false;showMode();focusAt(...to,13);dirty=true;return
 }
 if(cmd==='make'&&!built(i)&&state.stars>=stars&&canPay(c)){
  const old=values();change(c,[]);state.stars-=stars;state.projects.push(i)
  write('Новая постройка в селе — '+name+'. '+perk)
  return receipt(img,name,'−'+stars+' ★ · '+perk,old)
 }
 const ok=canPay(c)&&state.stars>=stars
 show(title(img,name)+'<p>'+story+'</p><div class="fact">'+perk+'</div>'+
  (built(i)?'<p>✓ Уже построено</p>':'<p>Нужно ★ '+stars+' и '+amounts(c)+'</p>'+(ok?picker('village:make:'+i,0)+btn('village:make:'+i,'Построить','green'):'<p>Не хватает '+(stars>state.stars?'★ '+(stars-state.stars)+' ':'')+missing(c)+'</p>'+btn('yard:open','В огород','green')))+btn('village:list','Все проекты'))
}
function yardPins(tag){
 if(plan||trip||field||yard)return
 if(z>=4.5){
  if(!fed(9))tag(12,18,icon('elsa',22)+'Собрать кур','landmark flockPin','flock:start')
  const n=state.plots.filter(p=>p&&p.due<=state.day).length
  tag(16.5,-8,n?'Собрать · '+n:'Мой огород','landmark farmPin','yard:open')
 }
 for(const [i,[name,img,[x,y],stars]] of villageWorks.entries()){
  if(z<1.7||i===3&&hyp(x0,y0)<14&&!built(i))continue
  tag(x,y,built(i)?'✓ '+name:'⚒ '+name+' · '+stars+' ★','landmark','village:site:'+i,built(i)?8*z:0)
 }
}
const yardCosts={hive:[1,0,3],scare:[1,0,2],move:[0,0,1]}
const yardParts={hive:'Улей',scare:'Пугало'}
function yardFocus(){
 if(H<=620&&W>520){
  const side=Math.max(W*.45,W-430)-8
  z=Math.max(7,Math.min((side-12)/16,(H-18)/18.6,30))
  x0=15.6+(W-side)/2/z;y0=-8.95;frameChange();return
 }
 const top=H<=620?12:compact?116:90,bottom=compact&&W>=365?212:242
 z=Math.max(8,Math.min((W-66)/15,(H-top-bottom)/18.6,31))
 x0=15.6;y0=-8.95+(bottom-top)/2/z/aspect();frameChange()
}
function openYard(){
 dlg.close();dismissField();plan=false;showMode();$('#toast').hidden=true
 yard={tool:'0',line:[],from:null,pick:-1}
 document.body.classList.toggle('gardening',true)
 yardFocus();renderYard()
}
function exitYard(home=true){
 if(!yard)return
 drawingHose=null;yard=null;document.body.classList.toggle('gardening',false)
 $('#yard').innerHTML='';$('#cells').innerHTML=''
 if(home)goHome()
}
function yardHint(msg){
 const tool=yard.tool,p=state.plots.filter(Boolean).length
 if(msg)return msg
 if(tool==='hose')return watered()?'Полив завершён. Утром бочка снова наполнится.':'От капли тяните шланг по клеткам вверх, вниз или вбок. Воды хватит на один полив в день.'
 if(tool==='move')return yard.from===null?'Выберите улей или пугало. Перенос стоит 1 доску.':'Куда перенести? Нажмите на пустую клетку.'
 if(tool==='hive')return 'Улей даёт +1 сердце при сборе с четырёх соседних клеток. До двух ульев.'
 if(tool==='scare')return 'Пугало даёт +1 продукт в своём ряду и столбце. Одно на огород.'
 if(state.plots.some(p=>p&&p.due<=state.day))return 'Урожай созрел! Нажмите на спелые овощи, чтобы собрать их.'
 if(p===3)return 'Три грядки заняты. Полейте всходы или соберите спелые овощи.'
 const [name,d,f,h]=crops[season()][+tool]
 return name+' · Сбор в день '+(state.day+grow(d))+' · '+amounts([0,f,0,h],true)+'<br>Выберите место для посева. Полив даёт ★ при сборе.'
}
function renderYard(msg=''){
 if(!yard)return
 if(away(yard.pick))yard.pick=-1
 const t=yard.tool,wet=t==='hose',count=state.plots.filter(Boolean).length
 const list=crops[season()].map(([n],i)=>[String(i),n,'veg'+season()+i,seedCost()])
 list.push(['hose','Полив','drop',[]],['hive','Улей','hive',yardCosts.hive],['scare','Пугало','scare',yardCosts.scare],['move','Перенос','hammer',yardCosts.move])
 const actor=cast().find(a=>a.k===yard.pick)
 $('#yard').innerHTML='<div class="gardenHead"><button data-act="yard:exit">‹ Во двор</button><b>Грядки '+count+'/3</b><button data-act="village:list">★ '+state.stars+' · Село ›</button></div>'+
 '<div class="instructions">'+yardHint(msg)+'</div>'+
 '<div class="tools">'+list.map(([id,n,k,c])=>'<button data-act="yard:tool:'+id+'" aria-pressed="'+(t===id)+'">'+icon(k,28)+'<b>'+n+'</b><small>'+(id==='hose'?watered()?'✓':yard.line.length+'/'+hoseLimit():amounts(c))+'</small></button>').join('')+'</div>'+
 '<div class="gardenFoot">'+(wet&&!watered()?'<button data-act="yard:clear">Стереть</button><button class="flow" data-act="yard:run">Пустить воду · '+yard.line.length+'/'+hoseLimit()+'</button>':'<button data-act="yard:who">'+(actor?actor.name:'Автовыбор')+' ↻</button><button data-act="jobs">Добыть запасы</button>')+'<button data-act="rest">Новый день ›</button></div>'
 renderCells();dirty=true
}
function renderCells(){
 if(!yard)return
 const hose=yard.tool==='hose'
 $('#cells').innerHTML=tiles.map(([x,y],i)=>{
  const [u,v]=project(x,y),p=cropAt(i),part=pieceAt(i),n=yard.line.indexOf(i)
  const name=p?crops[p.s][p.k][0]:yardParts[part]||'Земля'
  const tip=hose&&n>=0?String(n+1):hose&&i===pumpFor(state.day)?'💧':p?(p.wet?'★ ':'')+(p.due<=state.day?'Сбор':'День '+p.due):part?'':bonusFood(i)||bonusLove(i)?(bonusFood(i)?' +1🥕':'')+(bonusLove(i)?' +1♥':''):'＋'
  const hi=yard.from===i||hose&&!watered()&&(yard.line.length?touching(yard.line.at(-1),i)&&n<0:i===pumpFor(state.day))
  return '<button class="'+(hi?'next ':n>=0?'linked ':'')+(p?'crop':'')+'" aria-label="'+name+' '+(i+1)+' '+tip+'" style="left:'+u+'px;top:'+v+'px;width:'+4*z+'px;height:'+5.7*z*aspect()+'px" data-cell="'+i+'">'+(tip?'<span>'+tip+'</span>':'')+'</button>'
 }).join('')
 if(hose&&!watered()){
  const [x,y]=project(9,tiles[pumpFor(state.day)][1])
  board.insertAdjacentHTML('beforeend','<button aria-label="Начало шланга" class="tapSource" data-source="'+pumpFor(state.day)+'" style="left:'+x+'px;top:'+y+'px;width:'+3*z+'px;height:'+4*z+'px"></button>')
 }
}
function extendHose(i){
 const a=yard.line
 if(watered()||i===a.at(-1))return
 if(a.includes(i))a.splice(a.indexOf(i)+1)
 else if(!a.length?i!==pumpFor(state.day):!touching(a.at(-1),i))return renderYard('Начните с капли и ведите по клеткам вверх, вниз или вбок.')
 else if(a.length>=hoseLimit())return renderYard('Шланг закончился. Вернитесь на предыдущую клетку или пускайте воду.')
 else a.push(i)
 renderYard()
}
function irrigate(){
 if(watered())return
 const hit=state.plots.filter(p=>p&&p.due>state.day&&!p.wet&&yard.line.includes(p.cell))
 if(!hit.length)return renderYard('Доведите шланг до новых всходов. Сначала нужно что-нибудь посадить.')
 state.hose=yard.line.slice();state.today.push('watered')
 for(const p of hit){p.wet=true;p.due=Math.max(state.day+1,p.due-1)}
 write('Провели воду к грядкам — '+hit.length+'. При сборе каждая даст звезду.')
 yard.tool='0';yard.line=[]
 renderYard('Полито грядок — '+hit.length+'. До сбора на день меньше, минимум до завтра. Бочка наполнится утром.')
}
function cellAction(i){
 if(!yard||walk||!tiles[i])return
 const t=yard.tool,p=cropAt(i)
 if(t==='hose')return extendHose(i)
 if(t==='move'&&pieceAt(i)){yard.from=i;return renderYard()}
 if(p){
  if(p.due<=state.day)return sendYard('yard:pick:'+i)
  return renderYard(crops[p.s][p.k][0]+' · Сбор в день '+p.due+(p.wet?' · Полито ★':watered()?' · Следующий полив завтра.':' · Проведите воду для звезды.'))
 }
 if(!vacant(i))return renderYard(yardParts[pieceAt(i)]+' · Чтобы изменить место, выберите «Перенос».')
 if(t==='move'&&yard.from===null)return renderYard()
 if(t==='hive'&&state.hives.length>=2||t==='scare'&&state.scare.length)return renderYard('Достигнут предел. Можно перенести постройку.')
 if(!yardCosts[t]&&!state.plots.includes(null))return renderYard('Все три грядки заняты. Сначала соберите урожай.')
 const cost=yardCosts[t]||seedCost()
 if(!canPay(cost))return renderYard('Не хватает '+missing(cost)+'. Загляните в «Добыть запасы» или начните новый день.')
 sendYard('yard:'+(yardCosts[t]?'build':'sow')+':'+i+':'+t)
}
function sendYard(act){if(!beginScene(act))executeAction(act)}
function yardAction(cmd,v,t){
 if(cmd==='open')return openYard()
 if(cmd==='water'){openYard();return yardAction('tool','hose')}
 if(!yard)return
 const i=Number(v)
 if(cmd==='exit')return exitYard()
 if(cmd==='who'){
  const ids=cast().filter(a=>a.k!==2||!yardCosts[yard.tool]).map(a=>a.k).concat(-1);yard.pick=ids[(ids.indexOf(yard.pick)+1)%ids.length];return renderYard()
 }
 if(cmd==='tool'||cmd==='clear'){
  yard.from=null;yard.line=[];if(v)yard.tool=v
  if(yardCosts[v]&&yard.pick===2)yard.pick=-1
  return renderYard()
 }
 if(cmd==='run')return irrigate()
 if(!tiles[i])return
 if(cmd==='pick'&&cropAt(i)?.due<=state.day)return plot(state.plots.indexOf(cropAt(i)))
 if(!vacant(i))return
 if(cmd==='sow'&&state.plots.includes(null)&&crops[season()][+t])return sow(state.plots.indexOf(null),+t,i)
 if(cmd==='build'&&yardCosts[t]&&canPay(yardCosts[t])){
  if(t==='hive'&&state.hives.length<2)state.hives.push(i)
  else if(t==='scare'&&!state.scare.length)state.scare.push(i)
  else if(t==='move'&&pieceAt(yard.from)){
   const a=state.hives.includes(yard.from)?state.hives:state.scare
   a[a.indexOf(yard.from)]=i;yard.from=null
  }else return
  change(yardCosts[t],[]);write(t==='move'?'Перенесли постройку.':yardParts[t]+' теперь в огороде.')
  yard.tool='0';renderYard('Бонусы показаны на клетках. Они действуют в момент сбора.')
 }
}
// Capture the whole board, so a stroke survives redraws of individual cells.
const board=$('#cells')
let drawingHose=null
board.onpointerdown=e=>{
 if(!yard||walk||yard.tool!=='hose'||drawingHose!==null||watered())return
 const cell=e.target.closest('[data-cell],[data-source]');if(!cell)return
 drawingHose=e.pointerId;board.setPointerCapture(e.pointerId);extendHose(Number(cell.dataset.cell??cell.dataset.source))
}
board.onpointermove=e=>{
 if(!yard||walk||drawingHose!==e.pointerId)return
 const el=document.elementFromPoint(e.clientX,e.clientY)?.closest('[data-cell]')
 if(el)extendHose(+el.dataset.cell)
}
board.onlostpointercapture=board.onpointerup=board.onpointercancel=()=>{drawingHose=null}
board.onclick=e=>{
 const cell=e.target.closest('[data-cell]')
 if(yard&&e.detail===0&&e.target.closest('[data-source]'))return extendHose(pumpFor(state.day))
 if(yard&&cell&&(yard.tool!=='hose'||e.detail===0))cellAction(+cell.dataset.cell)
}
function flowerHouse(id){
 return geo.buildings.find(b=>b[0]===id&&b[3]==='house'&&b!==stepan&&b!==fellow&&b[0]!==981511859)
}
function flowersRow(id){
 if(!flowerHouse(id))return ''
 const done=state.flowers.includes(id)
 return row('village:flowers:'+id,'flowers',done?'Цветник у крыльца':'Разбить цветник',done?'Уже цветёт':'1 ★ и 2 продукта · В запасе ★ '+state.stars,done||state.stars<1||state.food<2)
}
function nextIdea(){
 if(complete())return btn('party',state.won?'Вспомнить праздник':'Начать праздник!','green')
 if(state.plots.some(p=>p&&p.due<=state.day))return btn('yard:open','Собрать урожай','green')
 if(!watered()&&state.plots.some(p=>p&&!p.wet))return btn('yard:water','Провести воду','green')
 if(!fed(9)&&state.food<3)return btn('flock:start','Собрать кур с Эльзой')
 if(!state.energy)return btn('rest','Отдохнуть')
 if(!state.stats.crop&&!state.plots.some(Boolean)&&canPay(seedCost()))return btn('yard:open','Посадить овощи','green')
 return btn('jobs','Выбрать дело')
}
