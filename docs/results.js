// Every irreversible use of resources has a readable receipt.
const values=()=>costKeys.map(k=>state[k])
function deltas(before){
 return '<div class="delta">'+before.map((old,i)=>{
  let v=state[costKeys[i]],n=v-old
  return n?'<div>'+icon(resIcons[i],23)+'<span>'+resNames[i]+'</span><strong>'+old+' → '+v+'</strong><b class="'+(n>0?'gain':'loss')+'">'+(n>0?'+':'')+n+'</b></div>':''
 }).join('')+'</div>'
}
function payoff(k,t,desc,old,next='jobs',nextName='Другие дела'){
 let follow=state.won?'Альбом · '+matter()+' из 16 страниц':('Пироги '+state.pies+'/3 · Стол '+state.table+'/1 · Гости '+Math.min(4,state.invited.length)+'/4')
 if(complete()&&!state.won){next='party';nextName='Устроить праздник!'}
 else if(!state.energy){next='rest';nextName='Завершить день'}
 let h=state.won?'Откройте цель главы, чтобы узнать, что ещё нужно семье.':!state.table&&state.wood<5?'Для стола нужно 5 досок. Их можно найти в гараже или разобрать в разделе «Дела».':!state.table?'Досок на стол хватает. Осталось выделить две силы.':state.pies<3?'На пирог нужна одна сила и '+(state.oven?'один продукт.':'два продукта.'):'Пора позвать родных и соседей.'
 if(!state.energy)h='Сил не осталось. Можно отдохнуть в бане или начать новый день.'
 if(complete()&&!state.won)h='Всё готово! Пора открыть калитку.'
 show('<div class="cap good">✓ Готово · День '+state.day+'</div>'+title(k,t)+'<p>'+desc+'</p>'+deltas(old)+'<div class="next"><b>'+follow+'</b><p class="muted">'+h+'</p></div>'+btn(next,nextName,'green')+btn('close','Вернуться на карту'))
}
function review(id){
 let [k,t,c,g,msg,limit,perk]=actions()[id]
 if(limit&&state[id]>=limit||!canPay(c))return doAction(id)
 const what={pies:'На столе появится ещё один пирог.',table:'Во дворе появится праздничный стол.',gather:'Соберём продукты для семейных рецептов.',chop:'Подготовим доски для строительства.',help:'Соседи помогут по хозяйству. Один раз в день.',water:'Сходим к реке за ягодами.',mural:'Поможем украсить школу.',exchange:'Обменяем часть запасов в магазине.',bus:'Проводим гостей от остановки к дому.'}
 show(title(k,t)+'<p>'+(perk||what[id]||'')+'</p><div class="delta">'+costKeys.map((key,i)=>{
  let n=(g[i]||0)-(c[i]||0)
  return n?'<div>'+icon(resIcons[i],23)+'<span>'+resNames[i]+'</span><strong>'+state[key]+' → '+(state[key]+n)+'</strong><b class="'+(n>0?'gain':'loss')+'">'+(n>0?'+':'')+n+'</b></div>':''
 }).join('')+'</div>'+btn('confirm-'+id,'Выполнить','green')+btn('jobs','Выбрать другое дело'))
}
function displayChange(c,g){
 return (c.some(Boolean)?'Тратим '+amounts(c):'Без затрат')+(g.some(Boolean)?' · Получим '+amounts(g,true):'')
}
