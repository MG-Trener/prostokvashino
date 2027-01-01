// Local exports contain progress only. Never execute or merge arbitrary input.
let pending=null
function backup(){
 const link=document.createElement('a')
 link.download='Prostokvashino-day-'+state.day+'.json'
 link.href=URL.createObjectURL(new Blob([JSON.stringify({game:'Vinnoe-1',state})],{type:'application/json'}))
 link.click();setTimeout(()=>URL.revokeObjectURL(link.href),3000)
}
const validInt=(v,max=1e7)=>Number.isSafeInteger(v)&&v>=0&&v<=max
const validList=(a,n,cb)=>Array.isArray(a)&&a.length<=n&&a.every(cb)
function checkedSave(data){
 const s=fresh()
 if(!data||!validInt(data.day)||data.day<1)throw Error('day')
 for(let [k,v] of Object.entries(s)){
  let t=data[k]
  if(t===undefined)continue
  if(typeof v==='number'&&!validInt(t))throw Error('number')
  if(typeof v==='boolean'&&typeof t!=='boolean'&&!(k==='won'&&validInt(t)))throw Error('boolean')
  s[k]=t
 }
 const list=(k,n,p)=>{if(!validList(s[k],n,p))throw Error(k)}
 list('log',120,t=>typeof t==='string'&&t.length<=600&&!/[<>]/.test(t))
 list('invited',6,t=>/^p[0-5]$/.test(t)&&typeof t==='string')
 list('used',13,n=>validInt(n,12))
 list('pages',16,p=>p&&validInt(p.day,s.day)&&validInt(p.option,1))
 list('plots',3,p=>p===null||p&&validInt(p.due)&&validInt(p.k,2)&&validInt(p.s,3))
 list('friends',6,v=>validInt(v));list('today',42,t=>typeof t==='string'&&/^[a-z0-9]{1,24}$/.test(t))
 list('letters',3,v=>validInt(v,2))
 if(s.reel>9||s.reel===2||s.gardenStart>s.stats.crop||s.seedWeek>Math.ceil(s.day/7)||s.rideWeek>Math.ceil(s.day/7))throw Error('film')
 if(s.plots.length!==3||s.friends.length!==6||new Set(s.invited).size!==s.invited.length||s.pies>3||s.energy>6||[s.oven,s.orchard,s.table,s.bench].some(v=>v>1))throw Error('length')
 s.stats=Object.fromEntries(Object.keys(yearData().stats).map(k=>{if(!validInt(s.stats?.[k]))throw Error('stat');return [k,s.stats[k]]}))
 if(typeof data.playerName==='string'&&data.playerName.length<=24&&!/[<>]/.test(data.playerName))s.playerName=data.playerName
 checkYard(s)
 return s
}
async function loadBackup(input){
 let file=input.files[0];if(!file)return
 input.value='';pending=null
 try{
  if(file.size>1e6)throw Error()
  let d=JSON.parse(await file.text());if(d.game!=='Vinnoe-1')throw Error()
  pending=checkedSave(d.state)
  show(title('book','Вернуть сохранение?')+'<p>День '+pending.day+', страниц в альбоме — '+pending.pages.length+'. Текущий прогресс игрока будет заменён.</p>'+btn('year:apply','Загрузить эту игру','green')+btn('close','Отмена'))
 }catch{show(title('book','Файл не подходит')+'<p>Нужен файл JSON, сохранённый в этой игре. Текущая партия не изменилась.</p>'+btn('settings','Назад'))}
}
function applyBackup(){
 if(!pending)return
 state=pending;pending=null;destination=-1;puzzle=null;resetSpots();write('Открыли семейный дневник из файла.');dlg.close();goHome()
}
