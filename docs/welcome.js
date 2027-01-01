// Runs before the deferred game scripts. Report completed stages, not a timer.
const welcomeScreen=(()=>{
 const el=id=>document.getElementById(id)
 const nameField=el('playerName'),start=el('enterGame'),code=el('enterCode')
 const online=location.origin==='https://mg-trener.github.io'&&location.pathname.startsWith('/prostokvashino/')
 const base=online?'prostokvashino.profile.v1':'vinnoe.family.v1'
 const namesKey=base+'.players',cookie='pv_player'
 const cookiePath=location.pathname.slice(0,location.pathname.lastIndexOf('/')+1)
 let failed=false,loaded=0,launching=false,active='',byCode=false
 const same=(a,b)=>a.toLocaleLowerCase('ru')===b.toLocaleLowerCase('ru')
 const clean=s=>typeof s==='string'?s.normalize('NFC').trim().replace(/\s+/gu,' '):''
 const valid=s=>s.length<=24&&/^[\p{L}\p{N}][\p{L}\p{M}\p{N} ._’'-]*$/u.test(s)
 function progress(n,label){
  el('progressBar').value=n
  el('pct').textContent=n+'%'
  el('loadingText').textContent=label
 }
 function fail(){
  if(el('welcome').hidden)return
  failed=true;el('loadingText').textContent='Не удалось загрузить игру'
  el('retryLoad').hidden=false;el('startForm').hidden=true
 }
 el('retryLoad').onclick=()=>location.reload()
 window.addEventListener('error',e=>{
  if(e.target?.matches?.('script[defer]')||e instanceof ErrorEvent)fail()
 },true)
 document.addEventListener('load',e=>{
  if(failed||!e.target.matches?.('script[defer]'))return
  loaded++
  if(loaded===2)el('cover').src=art.welcome.toDataURL()
  const n=Math.round(88*loaded/document.querySelectorAll('script[defer]').length)
  progress(n,n<24?'Рисуем Винное…':n<58?'Готовим задания…':'Знакомимся с жителями…')
 },true)
 function read(k){
  try{return JSON.parse(localStorage.getItem(k))}catch{return null}
 }
 function players(){
  const list=read(namesKey)
  return Array.isArray(list)?list.filter(p=>p&&typeof p.name==='string'&&valid(p.name)&&typeof p.id==='string'&&/^(?:|[a-f0-9]{32})$/.test(p.id)):[]
 }
 const slot=p=>base+(p.id?'.'+p.id:'')
 const game=p=>{const v=read(slot(p));return online?v?.progress:v}
 const lookup=n=>players().find(p=>same(p.name,n))
 function lastName(){
  try{
   const v=document.cookie.split('; ').find(c=>c.startsWith(cookie+'='))
   const n=decodeURIComponent(v?.slice(cookie.length+1)||'')
   if(valid(n))return n
  }catch{}
  return read(namesKey+'.last')||''
 }
 function remember(p,list){
  active=p.name
  try{
   localStorage.setItem(namesKey,JSON.stringify(list))
   localStorage.setItem(namesKey+'.last',JSON.stringify(p.name))
  }catch{saveOK=false}
  try{
   if(location.protocol!=='file:')document.cookie=cookie+'='+encodeURIComponent(p.name)+'; Path='+cookiePath+'; Max-Age=15552000; SameSite=Lax'+(location.protocol==='https:'?'; Secure':'')
  }catch{}
 }
 function describe(){
  const n=clean(nameField.value),p=lookup(n)
  const old=!players().length&&game({id:''})?.day
  const d=p?game(p)?.day:old
  el('playerHint').textContent=byCode?'Понадобится личный код из дневника на другом устройстве.':
   old?'Нашли прежнюю партию. Введите имя, чтобы её сохранить.':
   p?'С возвращением, '+p.name+'!':players().length?'Новое имя создаст отдельную партию.':'Можно использовать ник. Мы запомним его в этом браузере.'
  start.textContent=byCode?'Войти по коду':d?'Продолжить · День '+d:p?'Играть':'Начать игру'
  el('startError').textContent=''
  nameField.setCustomValidity('')
 }
 function chips(){
  el('savedNames').replaceChildren()
  const saved=players()
  for(const p of saved){
   const b=document.createElement('button')
   b.type='button';b.textContent=p.name
   b.onclick=()=>{nameField.value=p.name;describe();start.focus()}
   el('savedNames').appendChild(b)
  }
  if(saved.length){
   const add=document.createElement('button')
   add.type='button';add.textContent='＋ Другой игрок'
   add.onclick=()=>{nameField.value='';describe();nameField.focus()}
   el('savedNames').appendChild(add)
  }
 }
 function toggleCode(){
  byCode=!byCode;el('nameGroup').hidden=byCode;el('codeGroup').hidden=!byCode
  el('switchMode').textContent=byCode?'Вернуться к выбору имени':'У меня есть личный код'
  nameField.required=!byCode;code.required=byCode
  describe();(byCode?code:nameField).focus()
 }
 el('switchMode').onclick=toggleCode
 nameField.oninput=code.oninput=describe
 const freshId=()=>Array.from(crypto.getRandomValues(new Uint8Array(16)),b=>b.toString(16).padStart(2,'0')).join('')
 async function select(){
  const list=players(),n=clean(nameField.value)
  if(!byCode){
   if(!valid(n))throw Error('Введите имя или ник до 24 символов. Начните с буквы или цифры.')
   const found=lookup(n)
   const p=found||{name:n,id:list.length?freshId():''}
   if(!found)list.push(p)
   return {p,list}
  }
  const token=code.value.trim()
  if(!/^[\w-]{43}$/.test(token))throw Error('Проверьте личный код. В нём 43 символа.')
  const existing=list.find(p=>read(slot(p))?.token===token)
  if(existing)return {p:existing,list}
  const remote=await playerStore(base).retrieve(token)
  if(!list.length&&game({id:''})&&read(base)?.token!==token)list.push({name:'Игрок 1',id:''})
  const fromSave=clean(remote.progress?.playerName)
  const stem=valid(fromSave)?fromSave:'Игрок'
  let alias=stem
  for(let i=2;list.some(p=>same(p.name,alias));i++)alias=stem.slice(0,19)+' '+i
  const p={name:alias,id:freshId()}
  try{localStorage.setItem(slot(p),JSON.stringify({token,...remote,job:null,dirty:false}))}
  catch{throw Error('Включите хранение данных сайта, чтобы войти по коду.')}
  list.push(p)
  return {p,list}
 }
 el('startForm').onsubmit=async e=>{
  e.preventDefault()
  if(launching||failed)return
  launching=true;start.disabled=true;el('switchMode').disabled=true;start.textContent='Открываем дневник…'
  try{
   const {p,list}=await select()
   const current=game(p)
   if(current)state=checkedSave(current)
   else state=fresh()
   remember(p,list);code.value=''
   if(online){
    cloud=playerStore(slot(p))
    await Promise.race([cloud.start(),new Promise(done=>setTimeout(done,3500))])
   }else key=slot(p)
   resetSpots();update();goHome()
   el('welcome').hidden=true;el('playArea').inert=false
   if(!saveOK)toast('Сохранение в браузере недоступно. Проверьте настройки сайта.')
  }catch(err){
   launching=false;start.disabled=false;el('switchMode').disabled=false
   describe();el('startError').textContent=/^[А-ЯЁ]/.test(err.message)?err.message:'Не удалось открыть партию. Проверьте соединение и попробуйте ещё раз.'
  }
 }
 document.addEventListener('DOMContentLoaded',async()=>{
  if(failed)return
  progress(93,'Открываем семейный дневник…')
  await Promise.race([document.fonts.ready,new Promise(done=>setTimeout(done,1300))])
  if(failed)return
  if(!el('cover').src)el('cover').src=art.welcome.toDataURL()
  // Reuse the local map as a soft backdrop, with no network round trip.
  if(dirty)drawMap()
  if(bg.width>300)el('welcome').style.setProperty('--landscape','url('+bg.toDataURL()+')')
  const stored=lastName()
  if(typeof stored==='string'&&valid(stored))nameField.value=stored
  chips();describe()
  el('switchMode').hidden=!online;el('startForm').hidden=false
  progress(100,'Деревня готова')
  el('welcome').classList.add('loaded')
 })
 return {get name(){return active},get open(){return !el('welcome').hidden}}
})()
