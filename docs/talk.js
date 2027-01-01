// An invitation can be carried by anyone at home except the recipient.
let lastHelper=-1,conversation=null,rumour=null,quietUntil=3,chatCount=0
function crew(act,k){
 const recipient=/^(?:invite|year:friend:)(\d+)$/.exec(act)
 const guest=recipient?guestKeys[+recipient[1]]:-1
 const solo=/^care[012]$/.test(act)
 const heavy=/^(confirm-(chop|table|bench|oven|lumber)|care(8|10|11|12)|film:light|yard:build|village:make)/.test(act.replace('share-','confirm-'))
 const social=recipient||/^(year:deliver|spot:take|film:take|talk:work)/.test(act)
 const shift=(state.day-1+(recipient?+recipient[1]:Number(act.split(':')[2])||0))%6
 const group=social?[2,3,5,4,0,1]:heavy?[0,5,3,1,4]:[1,4,3,2,0,5]
 const order=[...(!social?[k]:[]),...group.slice(shift),...group.slice(0,shift)]
 const list=cast().filter(a=>a.k!==guest&&(!solo||a.k===k)&&(!heavy||a.k!==2))
 const rank=a=>order.indexOf(a.k)+(a.k===lastHelper&&!solo?8:0)
 return list.sort((a,b)=>rank(a)-rank(b))
}
function helperFor(act,k){
 const list=crew(act,k),sel=$('#helper')
 const pick=dlg.open&&sel?.dataset?.task===act.replace('share-','confirm-')?Number(sel.value):-1
 return list.find(a=>a.k===pick)||list[0]
}
function picker(act,k=2){
 const list=crew(act,k)
 if(list.length<2)return ''
 return '<label class="crew">Кто пойдёт<select id="helper" data-task="'+act+'">'+list.map(a=>'<option value="'+a.k+'">'+a.name+'</option>').join('')+'</select></label>'
}
// Static stories. Only validated indices are stored, never HTML from a save.
const requests=[
 ['Рэкс опять опрокинул миску!','Сделаем подставку у будки?','Миска для Рэкса','rex',[-4,10],'hammer',[1,0,1],[0,0,0,4],'Рэкс попил и радостно звякнул цепью.'],
 ['Гуси дежурят у калитки.','Они ждут письмо?','Гнездо для почты','nest',[-8,9],'give',[1],[0,0,2,1],'Письма забрали, а гусям оставили перья.'],
 ['У «Урала» колесо спустило.','Какое из трёх на этот раз?','Насос для Степана','ural',[11,43],'hammer',[1],[0,0,3,1],'Степан накачал все три колеса и поделился досками.'],
 ['Мур уснул на семенах.','Выманим его клубком!','Спасти семена','cat0',[8,4],'pet',[1],[0,3,0,1],'Мур унёс клубок под крыльцо. Семена спасены.'],
 ['Куры разбежались по двору.','Позовём их на завтрак?','Куриная перекличка','hen',[7,-14],'give',[1,1],[0,4,0,1],'Яйца собраны. В строю оказались ещё два гуся.'],
 ['Здесь нужен указатель на речку.','Нарисуем на нём рыбку!','Дорога к Бобровке','map',[-11,10],'draw',[1],[0,0,1,2],'Теперь даже гуси знают дорогу к реке.']
]
const chatter=[
 ['Чей хвост торчит из сапога?','Мур примеряет обновки.'],
 ['Какой сегодня прогноз?','Судя по Эльзе, прогулка!'],
 ['Слышишь, мотор затарахтел?','Это Кузьма замурлыкал.'],
 ['У Лёвы опять скрипит забор.','Зато теперь есть дверной звонок!']
]
function resetTalk(){
 conversation=rumour=null;quietUntil=3;chatCount=0;lastHelper=-1
 $('#speech').hidden=true
}
const pendingTalk=()=>state.request||rumour
function freshRequest(seed){
 const all=requests.map((_,i)=>i),left=all.filter(i=>!state.favours.includes(i))
 return left.length?left[seed%left.length]:seed%all.length
}
function greetNeighbours(){
 if(conversation&&!present(conversation.a)?.hello)conversation=null
 if(conversation||streetTime<quietUntil||field||trip||plan||flock||yard||z<4)return
 const visible=p=>{
  const [u,v]=project(p.x,p.y)
  return !p.hello&&p.clock>=(p.cooldown||0)&&u>42&&u<W-42&&v>Math.min(235,H*.4)&&v<H-100
 }
 const near=[...everyone.values()].filter(visible)
 for(const a of near)for(const b of near){
  if(a.k>=b.k||(!a.leg&&!b.leg)||hyp(a.x-b.x,a.y-b.y)>5.4||Math.abs(a.x-b.x)<2.2)continue
  const task=!pendingTalk()&&!state.today.includes('talkdone')&&chatCount%2===0
  const i=task?freshRequest(state.day-1+state.surprise+a.k+b.k):(state.day+chatCount)%chatter.length
  conversation={a:a.k,b:b.k,i,task}
  if(task){rumour={a:a.k,b:b.k,i};dirty=true}
  chatCount++;quietUntil=streetTime+15
  for(const p of [a,b]){
   p.hello=7.4;p.cooldown=p.clock+26000;p.resume=p.activity;p.activity='Беседует'
   p.face=p.x<(p===a?b:a).x?1:-1
  }
  return
 }
}
function speechBubble(){
 const el=$('#speech'),c=conversation
 if(!c||walk||dlg.open||plan||trip||field||flock||yard||z<4){el.hidden=true;return}
 const first=present(c.a),n=first?.hello>3.7?0:1,p=present(n?c.b:c.a)
 if(!p||!first?.hello){el.hidden=true;return}
 const [x,y]=project(p.x,p.y),cx=clamp(x,104,W-104)
 const bottom=y-z*p.w*1.32-25
 if(x<10||x>W-10||bottom<(H<430?103:165)||bottom>H-115){el.hidden=true;return}
 const text=(c.task?requests:chatter)[c.i][n]
 const key=p.name+text
 if(el.title!==key){
  el.title=key
  el.innerHTML='<b>'+p.name+(c.task?' · Откликнуться ›':'')+'</b>'+text
 }
 el.hidden=false
 el.style.cssText='left:'+cx+'px;top:'+bottom+'px;--tail:'+clamp(x-cx,-77,77)+'px'
}
function talkRow(){
 const r=pendingTalk()
 if(r)return row('talk:open',requests[r.i][3],requests[r.i][2],state.request?'Просьба принята · Показать место':'Из разговора соседей')
 if(reduced()&&!state.today.includes('talkdone'))return row('talk:listen','people','Подслушать разговор у ворот')
 return ''
}
function talkAction(cmd){
 if(cmd==='listen'&&reduced()&&!pendingTalk()&&!state.today.includes('talkdone'))rumour={i:state.day%requests.length,a:3,b:5}
 let r=cmd==='bubble'&&conversation&&!conversation.task?conversation:pendingTalk()
 if(!r)return
 const a=newResident(r.a).name,b=newResident(r.b).name,small=r.task===false
 const [one,two,t,k,to,job,c,g,result]=(small?chatter:requests)[r.i]
 const lines='<p><b>'+a+'</b> — '+one+'</p><p><b>'+b+'</b> — '+two+'</p>'
 if(small)return show(title('people','Разговор во дворе')+lines+btn('close','Продолжить'))
 if(cmd==='ignore'){
  if(conversation?.task)conversation=null
  if(state.request){state.request=null;write('Оставили просьбу другим соседям.')}
  rumour=null;dirty=true;dlg.close();return
 }
 if(cmd==='accept'&&!state.request){state.request=r;rumour=null;write('Обещали помочь. «'+t+'».')}
 if(cmd==='go'||cmd==='accept'){
  dlg.close();plan=false;showMode();fold(true);focusAt(...to,14);dirty=true;return
 }
 if(cmd==='work'&&state.request&&!state.today.includes('talkdone')){
  if(!canPay(c))return shortage(c)
  const old=values();change(c,g);if(!state.favours.includes(r.i))state.favours.push(r.i);state.today.push('talkdone');state.request=null
  if(conversation?.task)conversation=null
  write(result);return receipt(k,t,result,old)
 }
 const site=cmd==='site'&&state.request
 show(title(k,t)+lines+'<div class="direction">'+displayChange(c,g)+'</div>'+
  (site?picker('talk:work')+btn('talk:work','Помочь','green'):state.request?btn('talk:go','Показать место','green'):btn('talk:accept','Взяться и найти на карте','green'))+
  btn('close','Решить позже')+btn('talk:ignore','Оставить соседям'))
}
