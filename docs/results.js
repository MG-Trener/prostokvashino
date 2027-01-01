// Every irreversible use of resources has a readable receipt.
const values=()=>costKeys.map(k=>state[k])
function deltas(before){
 return '<div class="delta">'+before.map((old,i)=>{
  let v=state[costKeys[i]],n=v-old
  return n?'<div>'+icon(resIcons[i],23)+'<span>'+resNames[i]+'</span><strong>'+old+' → '+v+'</strong><b class="'+(n>0?'gain':'loss')+'">'+(n>0?'+':'')+n+'</b></div>':''
 }).join('')+'</div>'
}
function payoff(k,t,desc,old){receipt(k,t,desc,old)}
function review(id){
 if(closedReason(id))return unavailable(id)
 let [k,t,c,g,msg,limit,perk]=actions()[id]
 if(limit&&state[id]>=limit||!canPay(c))return doAction(id)
 const what={pies:'На столе появится ещё один пирог.',table:'Во дворе появится праздничный стол.',gather:'Соберём продукты для семейных рецептов.',chop:'Подготовим доски для строительства.',help:'Соседи помогут по хозяйству. Один раз в день.',water:'Сходим к реке за ягодами.',mural:'Поможем украсить школу.',exchange:'Обменяем часть запасов в магазине.',bus:'Проводим гостей от остановки к дому.'}
 const performer=sceneFor('confirm-'+id)?.actor
 const who=performer?'<div class="performer">'+icon('hero'+performer.k,24)+'<b>'+performer.name+'</b> · '+aim('job',id)[2]+'</div>':''
 show(title(k,t)+who+(boosted(id)?'<div class="direction">★ '+opportunity()[1]+' Бонус уже учтён.</div>':'')+'<p>'+(perk||what[id]||'')+'</p><div class="delta">'+costKeys.map((key,i)=>{
  let n=(g[i]||0)-(c[i]||0)
  return n?'<div>'+icon(resIcons[i],23)+'<span>'+resNames[i]+'</span><strong>'+state[key]+' → '+(state[key]+n)+'</strong><b class="'+(n>0?'gain':'loss')+'">'+(n>0?'+':'')+n+'</b></div>':''
 }).join('')+'</div>'+btn('confirm-'+id,t,'green')+(alternative(id)?row('share-'+id,'people',alternative(id)[0],displayChange(c,alternative(id)[1])):'')+btn('jobs','На карту'))
}
function displayChange(c,g){
 return (c.some(Boolean)?'Тратим '+amounts(c):'Без затрат')+(g.some(Boolean)?' · Получим '+amounts(g,true):'')
}
