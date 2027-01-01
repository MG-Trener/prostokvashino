// Selecting a job from the notebook never spends resources.
let field=null,receiptTimer
const regions={gather:'garden',harvest:'garden',chop:'garage',lumber:'garage',volunteer:'school',mural:'school',pies:'oven',bus:'bus',water:'water',exchange:'shop'}
function closedReason(id){
 const area=regions[id]
 if(!area)return ''
 if(state.today.includes('work'+area))return {garden:'Урожай на сегодня собран',garage:'Стопка досок закончилась',school:'Школе уже помогли',oven:'Пирог остывает на окне',bus:'Автобус уже ушёл',water:'Корзинка ягод собрана',shop:'Магазин закрылся'}[area]
 return ''
}
function opportunity(){
 const rain=['Ливень','Дождь','Снег','Метель'].includes(weather())
 if(state.evening)return ['mural','Соседи вышли на прогулку. Сейчас афишу увидит больше людей.']
 if(rain)return ['chop','В непогоду в гараже есть помощник. Успеете разобрать лишний ящик.']
 if(state.day%2)return ['gather','Наталья нашла ещё одну корзину. Успейте собрать овощи до вечера.']
 return ['chop','Алексей оставил у гаража обрезки досок. До вечера их можно забрать.']
}
function jobList(list){
 const [special]=opportunity()
 let index={gather:1,chop:2,mural:3}[special]
 if(!state.today.includes('bonus')){
  for(let id of Object.keys(list))if(regions[id]===regions[special])list[id][3][index]+=1
 }
 return list
}
const boosted=id=>!state.today.includes('bonus')&&regions[id]===regions[opportunity()[0]]
function useSite(id){
 if(boosted(id))state.today.push('bonus')
 if(regions[id])state.today.push('work'+regions[id])
}
const sites=()=>({
 garden:[12,5,'Овощи'],garage:[-11,1,'Гараж'],oven:[1,2,'Печь'],school:[school[1],school[2],'Школа'],
 table:[2,8,'Стол'],orchard:[26,6,'Сад'],bench:[20,9,'Скамейка'],shop:[shop[1],shop[2],'Магазин'],
 bus:[stopB[1],stopB[2],'Остановка'],water:[...riverside,'Берег'],help:[-7,12,'Соседи']
})
function aim(kind,id){
 if(kind==='job')return sites()[regions[id]||id]
 if(kind==='guest'||kind==='bond')return [...peopleNow().find(p=>p[2]===id).slice(0,2),villagers[id][0]]
 return [...household()[id].slice(0,2),family[id][0]]
}
function dismissField(){
 field=null;$('#guide').hidden=true;$('#receipt').hidden=true;dirty=true
}
function fieldBar(t,tip){
 let el=$('#guide')
 el.hidden=false
 el.innerHTML='<button data-act="field:focus"><b>'+t+'</b><small>'+tip+'</small></button><button data-act="field:list">Список</button><button data-act="field:cancel" aria-label="Закрыть маршрут">×</button>'
}
function direct(kind,id){
 if(kind==='family'&&away(id))return city(id)
 if(kind==='job'&&closedReason(id))return unavailable(id)
 const [x,y,name]=aim(kind,id)
 dlg.close();dismissField();plan=false;showMode();if(compact||H<560)fold(true)
 destination=-1
 field={kind,id,x,y,name}
 focusAt(x,y,Math.min(15,startZoom()*1.13))
 fieldBar(name+' · '+weather(),'Нажмите на зелёную метку')
}
function jobsMap(){
 dlg.close();dismissField();if(compact||H<560)fold(true)
 goHome();field={kind:'board'}
 const [id]=opportunity(),best=boosted(id)&&!closedReason(id)
 fieldBar(weather()+' · '+homeTime(),best?'★ Бонус за дело · '+aim('job',id)[2]:'Выберите метку на карте')
}
function fieldPins(tag){
 if(!field||trip||plan)return
 if(field.kind==='board'){
  let list=['chop','gather',!state.table&&state.wood>=5?'table':state.pies<3?'pies':'mural']
  let ids=list.filter(id=>!closedReason(id))
  if(!ids.includes('mural')&&boosted('mural')&&!closedReason('mural'))ids.push('mural')
  ids.forEach(id=>{
   let [x,y,n]=aim('job',id)
   if(id==='mural'){x=5;y=16;n='К школе'}
   tag(x,y,icon(actions()[id][0],22)+(boosted(id)?'★ ':'')+n,'landmark jobTarget','field:pick:'+id,id==='pies'?5:22)
  })
  if(ids.length<3)tag(-8,14,icon('people',22)+'Обмен','landmark jobTarget','film:market',0)
  if(ids.length<2)tag(13,4,icon('food',22)+'Грядки','landmark jobTarget','year:beds',0)
  if(ids.length===0)tag(-9,-6,icon('map',22)+'Поручения','landmark jobTarget','year:mail',0)
 }else tag(field.x,field.y,'◆ '+field.name,'landmark jobTarget','field:here',18)
}
function fieldAction(cmd,arg){
 if(cmd==='bond')return direct('bond',Number(arg))
 if(cmd==='cancel'){dismissField();return}
 if(cmd==='list'){dismissField();return openPanel('jobs')}
 if(!field)return
 const {kind,id}=field
 if(cmd==='focus')return kind==='board'?jobsMap():direct(kind,id)
 if(cmd==='pick'&&arg==='mural')return direct('job','mural')
 dismissField()
 if(cmd==='pick')return review(arg)
 if(kind==='bond'){
  if(state.today.includes('friend'+id))return bonds()
  const prize=state.friends[id]===2?[0,4,4,4]:villagers[id][4]
  return show(title('person'+id,villagers[id][0])+'<p>'+tales[id][state.friends[id]%3]+'</p>'+picker('year:friend:'+id)+row('year:friend:'+id,'heart','Сделать вместе',displayChange([1],prize))+btn('close','Вернуться на карту'))
 }
 if(kind==='guest')return meet('p'+id,id)
 if(kind==='family')return familyScreen(id)
 if(kind==='job')return review(id)
}
function unavailable(id){
 show(title(actions()[id][0],closedReason(id))+'<p>Можно вернуться завтра. Сегодня помогут соседи, поручения или обмен запасами.</p>'+btn('year:mail','Посмотреть поручения','green')+btn('film:market','К калитке')+btn('jobs','На карту'))
}
function receipt(k,t,msg,old){
 dlg.close();dismissField()
 const card=$('#receipt')
 card.hidden=false
 let diff=costKeys.map((key,i)=>{let n=state[key]-old[i];return n?icon(resIcons[i],18)+(n>0?'+':'')+n:''}).join(' ')
 $('#toast').hidden=true
 card.innerHTML='<div>'+icon(k,32)+'<b>'+t+'</b><span>'+diff+'</span><button data-act="field:cancel" aria-label="Скрыть результат">×</button></div><small>'+msg+'</small>'
 clearTimeout(receiptTimer);receiptTimer=setTimeout(()=>card.hidden=true,7400)
}
function highlightSite(t){
 if(!field||field.kind==='board'||plan||trip)return
 const [x,y]=project(field.x,field.y)
 ctx.save();ctx.lineWidth=3;ctx.strokeStyle='#ffeb80';ctx.beginPath()
 ctx.ellipse(x,y,3*z,1.3*z,0,0,Math.PI*2);ctx.stroke();ctx.restore()
}
function alternative(id){
 if(!boosted(id))return null
 return {
  gather:['Отнести часть урожая Юле',[0,2,0,2],'Юля взяла корзинку овощей и обещала научить Алису варить варенье.'],
  chop:['Обменяться с соседом',[0,2,2,0],'Сосед забрал две доски для полки. Взамен принёс яблоки из сада.'],
  mural:['Сделать рамку с Михаилом',[0,0,2,2],'Михаил помог повесить афишу и отдал оставшиеся доски семье.']
 }[id]
}
