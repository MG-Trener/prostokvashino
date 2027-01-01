// Each puzzle has a new seeded layout each morning. No timers or loss of progress.
const gamesList=[['cat0','Четыре лапы','Запомните, где спрятались пары питомцев.'],['sun','Огни во дворе','Зажгите все фонари на Рабочей, 5.'],['food','Корзина Алисы','Наберите точное количество продуктов.']]
let puzzle
function games(){
 show(title('hero2','Игры с Алисой')+'<p>'+(away(2)?'До школы Алиса оставила на столе три головоломки.':'Алиса придумала три головоломки.')+' Решайте без спешки и без затрат сил. За каждую победу положена награда один раз в день.</p>'+gamesList.map(([k,n,s],i)=>row('year:game:'+i,k,n,state.today.includes('game'+i)?'✓ Награда получена. Можно сыграть ещё.':s)).join('')+btn('year:hub','К делам года'))
}
function shuffle(a,r){for(let k=a.length-1;k>0;k--){let j=Math.floor(r()*(k+1));[a[k],a[j]]=[a[j],a[k]]}return a}
function flip(a,j){
 for(let k=0;k<9;k++)if(Math.abs(j%3-k%3)+Math.abs(Math.floor(j/3)-Math.floor(k/3))<=1)a[k]=!a[k]
}
function newPuzzle(i,day){
 let r=rng(90721*day+1739*i),p={i,day,steps:0,selected:[],found:[],values:[],solution:[]}
 if(i===0){
  let pets=['cat0','cat1','cat2','cat3','elsa','rex'].slice(0,day<15?4:6)
  p.values=shuffle(pets.concat(pets),r)
 }else if(i===1){
  p.values=Array(9).fill(true);p.solution=shuffle([0,1,2,3,4,5,6,7,8],r).slice(0,2+day%5)
  p.solution.forEach(j=>flip(p.values,j))
 }else{
  p.values=Array.from({length:9},()=>1+Math.floor(r()*9))
  p.solution=shuffle([0,1,2,3,4,5,6,7,8],r).slice(0,3+day%3)
  p.target=p.solution.reduce((v,i)=>v+p.values[i],0)
 }
 return p
}
function play(i){puzzle=newPuzzle(i,state.day);renderGame()}
function renderGame(){
 let p=puzzle,[k,t]=gamesList[p.i],memory=p.i===0,light=p.i===1
 let text=memory?'Откройте две карточки. Совпавшие пары останутся открытыми.':light?'При нажатии меняется фонарь и его соседи сверху, снизу и по бокам. Зажгите все девять.':'Выберите '+p.solution.length+(p.solution.length===5?' ящиков':' ящика')+' так, чтобы сумма была ровно '+p.target+'. Чтобы убрать ящик, нажмите на него ещё раз.'
 let info=memory?'Пар найдено '+p.found.length/2+' из '+p.values.length/2:light?'Горит '+p.values.filter(Boolean).length+' из 9':'Взято '+p.selected.length+' · Сумма '+p.selected.reduce((s,j)=>s+p.values[j],0)+' / '+p.target
 show(title(k,t)+'<p>'+text+'</p><div class="cap">'+info+' · Ходов '+p.steps+'</div><div class="board '+(memory?'pairs':'')+'">'+p.values.map((v,j)=>{
  let selected=p.selected.includes(j),found=p.found.includes(j),active=light?v:selected||found
  return '<button class="tile '+(active?'on ':'')+(found?'found ':'')+(p.hint===j?'hint':'')+'" aria-label="Клетка '+(j+1)+(light?v?' горит':' погашена':memory?'':' '+v)+'" data-act="year:tile:'+j+'">'+(memory?active?icon(v,39):'?':light?icon(v?'sun':'moon',34):icon('food',24)+' '+v)+'</button>'
 }).join('')+'</div>'+(!memory?btn('year:hint','Подсказка'):'')+btn('year:game:'+p.i,'Начать заново')+btn('year:games','Другие игры','green'))
}
function moveTile(p,j){
 p.hint=-1
 if(p.i===0){
  if(p.found.includes(j))return false
  if(p.selected.length===2)p.selected=[]
  if(p.selected.includes(j))return false
  p.selected.push(j);p.steps++
  if(p.selected.length===2&&p.values[p.selected[0]]===p.values[j]){p.found.push(...p.selected);p.selected=[]}
  return p.found.length===p.values.length
 }
 p.steps++
 if(p.i===1){
  flip(p.values,j);p.solution=p.solution.includes(j)?p.solution.filter(k=>k!==j):[...p.solution,j]
  return p.values.every(Boolean)
 }
 p.selected=p.selected.includes(j)?p.selected.filter(k=>k!==j):[...p.selected,j]
 return p.selected.length===p.solution.length&&p.selected.reduce((v,i)=>v+p.values[i],0)===p.target
}
function tile(j){
 let p=puzzle
 if(!p||p.day!==state.day)return games()
 if(!moveTile(p,j))return renderGame()
 let old=values(),reward=[0,2+2*earned(7,0)+2*earned(13,1),Number(earned(3,1))+2*earned(7,1),2+earned(3,0)+2*earned(13,0)]
 let first=!state.today.includes('game'+p.i)
 if(first){
  state.today.push('game'+p.i);state.stats.play++;change([],reward);write('Игра «'+gamesList[p.i][1]+'» пройдена. Ходов — '+p.steps+'.')
 }
 show(title('sun','Получилось!')+'<p>Ходов за партию — '+p.steps+'.</p>'+(first?deltas(old):'<p>Награда уже получена сегодня.</p>')+btn('year:games','К играм','green')+btn('year:story','Цель главы'))
}
function hint(){
 let p=puzzle
 if(!p)return
 if(p.i===2)p.selected=p.selected.filter(k=>p.solution.includes(k))
 p.hint=p.solution.find(j=>!p.selected.includes(j));renderGame()
}
function yearAction(act){
 const [,a,i,k]=act.split(':')
 const commands={hub:yearHub,story:storyPanel,album,page:memory,choose,games,game:play,tile,hint,beds,plot,feed,sow,mail,letter,travel:headOut,deliver,bonds,friend,evening:returnHome,finale,pets:()=>groupPanel('pets'),farm:()=>groupPanel('farm'),backup:backup,restore:()=>$('#restore').click(),apply:applyBackup}
 commands[a]?.(Number(i),Number(k))
}
