// The downloadable version is local-only. Only the published game talks to Neon.
if(location.origin==='https://mg-trener.github.io' && location.pathname.startsWith('/prostokvashino/')){
 cloud=playerStore()
 cloud.start()
}

function playerStore(){
 const url='https://br-fancy-silence-bhjpbbss-saves.compute.c-10.eu-central-1.aws.neon.tech/save'
 const slot='prostokvashino.profile.v1'
 const valid=t=>typeof t==='string'&&/^[\w-]{43}$/.test(t)
 function create(){
  const bytes=crypto.getRandomValues(new Uint8Array(32))
  return {token:btoa(String.fromCharCode(...bytes)).replaceAll('+','-').replaceAll('/','_').slice(0,43),
    revision:null,progress:null,job:null,dirty:false}
 }
 let player, last=null, running=null, retry, delay=3000, status='', warning=false, switching=false
 const unsaved=()=>player.job||player.dirty
 function setStatus(text,warn=false){
  status=text;warning=warn
  const el=$('#cloudStatus')
  if(el){el.textContent=text;el.classList.toggle('warn',warn)}
 }
 function ready(){
  if(!saveOK)return setStatus('Браузер не запоминает профиль. Сохраните код!',true)
  setStatus(player.revision?(player.progress?'Сохранено в облаке':'Прогресс удалён'):'Автосохранение с первого хода')
 }
 function persist(){
  try{
   const value=JSON.stringify(player)
   localStorage.setItem(slot,value);last=value;saveOK=true
  }catch{saveOK=false}
 }
 function apply(){
  endScene(false);dismissField();order=null;paddock=null
  state=player.progress?checkedSave(structuredClone(player.progress)):fresh()
  pending=null;puzzle=null;destination=-1;resetSpots();$('#trip').hidden=true
  dlg.close();body.innerHTML='';update();goHome()
 }
 // Never let a background tab write its old session over a newer local profile.
 function changed(){
  let raw
  try{raw=localStorage.getItem(slot)}catch{return false}
  if(raw===last)return false
  try{
   const p=raw?JSON.parse(raw):create()
   if(!valid(p.token))throw Error()
   if(p.progress)checkedSave(p.progress)
   last=raw;player=p;apply()
   if(unsaved())setStatus('Сохраняем…')
   else ready()
   return true
  }catch{return false}
 }
 async function call(token,job){
  const method=job?(job.progress?'PUT':'DELETE'):'GET'
  const headers={Authorization:'Bearer '+token}
  const body=job?JSON.stringify(job):undefined
  if(job)headers['Content-Type']='application/json'
  const res=await fetch(url,{method,headers,body,cache:'no-store',credentials:'omit',redirect:'error',
   keepalive:!!job&&new Blob([body]).size<60000,signal:AbortSignal.timeout(20000)})
  if(res.status===409&&job)return null
  if(!res.ok)throw Error(String(res.status))
  const data=await res.json()
  if(typeof data.revision!=='string'||(job&&job.next!==data.revision))throw Error()
  if(!job&&data.progress!==null)data.progress=checkedSave(data.progress)
  return data
 }
 async function pull(p,conflict){
  const before=p.revision, remote=await call(p.token)
  if(changed()||p!==player||p.revision!==before||(!conflict&&unsaved()))return
  if(remote.revision===before&&!conflict)return
  Object.assign(p,remote,{job:null,dirty:false})
  persist();apply()
  toast(conflict?'Партия изменилась на другом устройстве. Открыли облачную версию.':
   remote.progress?'Продолжаем с другого устройства':'На другом устройстве начали заново')
 }
 async function sync(p,refresh){
  if(refresh&&!unsaved()&&p.revision){
   setStatus('Проверяем сохранение…')
   await pull(p,false)
  }
  while(player===p&&unsaved()){
   if(changed())return
   if(!p.job){
    // Freeze the sent revision until acknowledged. Further moves remain queued.
    p.job={revision:p.revision,next:crypto.randomUUID(),progress:p.progress}
    p.dirty=false;persist()
   }
   const job=p.job
   setStatus(job.progress?'Сохраняем…':'Удаляем прогресс…')
   const result=await call(p.token,job)
   if(changed()||p!==player)return
   if(!result){await pull(p,true);break}
   p.revision=result.revision;p.job=null;persist()
   if(!job.progress)toast('Прежняя партия удалена')
  }
  if(player===p){ready();delay=3000}
 }
 function run(refresh=false){
  clearTimeout(retry)
  if(running)return running
  const p=player
  running=sync(p,refresh).catch(()=>{
   if(p!==player)return
   const deleting=p.job&&!p.job.progress
   setStatus(deleting?'Удаление ждёт связи с облаком':saveOK?'Копия на устройстве · ждём связи':'Нет связи. Сохраните игру в файл!',true)
   if(deleting)toast('Облако недоступно. Повторим удаление при подключении.')
   retry=setTimeout(()=>run(true),delay);delay=Math.min(60000,delay*2)
  }).finally(()=>{
   running=null
   if((p!==player||!warning)&&unsaved())run()
  })
  return running
 }
 function save(){
  if(changed()){toast('Изменения в другой вкладке. Повторите ход.');return}
  player.progress=structuredClone(state);player.dirty=true;persist();run()
 }
 async function reset(){
  if(changed())return
  if(unsaved()||running){
   show(title('book','Проверяем сохранение…'))
   const p=player
   await run()
   if(p!==player||!dlg.open||changed())return
   if(unsaved())return show(title('book','Сброс пока недоступен')+'<p>Сначала нужно закончить сохранение. Проверьте связь с интернетом и повторите сброс.</p>'+btn('reset','Повторить'))
  }
  player.progress=null
  if(player.revision)player.job={revision:player.revision,next:crypto.randomUUID()}
  persist();apply()
  if(player.job)run()
  else {ready();toast('Начали заново')}
 }
 function rowUI(){
  return row('profile:open','people','Профиль игрока','<span id="cloudStatus" class="'+(warning?'warn':'')+'">'+status+'</span>')
 }
 function profile(){
  show(title('people','Профиль игрока')+'<p>День '+state.day+' · <span id="cloudStatus" class="'+(warning?'warn':'')+'" role="status">'+status+'</span></p>'+
   '<p>На этом устройстве игра откроется сама. Для входа на другом устройстве сохраните личный код. У кого есть код, тот может продолжить или удалить вашу партию.</p>'+
   btn('profile:code','Мой код','green')+btn('profile:switch','Сменить игрока')+
   btn('profile:sync','Проверить сохранение')+btn('reset','Начать заново')+btn('close','Вернуться в игру'))
 }
 function showCode(){
  show(title('book','Личный код')+(player.revision?'':'<p>Для входа по коду сделайте первый ход и дождитесь сохранения в облаке.</p>')+'<p>Храните код в надёжном месте. Без него вернуть профиль после очистки браузера не получится.</p>'+
   '<input id="myCode" class="playerCode" aria-label="Личный код" readonly><p id="cloudMsg" role="status"></p>'+
   btn('profile:copy','Скопировать код','green')+btn('profile:open','Скрыть код'))
  $('#myCode').value=player.token
 }
 function choose(){
  if(unsaved()){run();return show(title('book','Дождитесь сохранения')+'<p>Для смены игрока нужна связь с облаком.</p>'+btn('profile:open','К профилю'))}
  show(title('people','Сменить игрока')+(player.revision?
   '<p>Сначала сохраните свой код. На этом устройстве останется только новый профиль. Для возврата к прежней партии понадобится её код.</p>'+btn('profile:code','Мой код'):'')+
   '<p>Чтобы продолжить свою игру, введите код.</p><input id="enterCode" class="playerCode" type="password" autocomplete="off" spellcheck="false" maxlength="64" aria-label="Код игрока" placeholder="Личный код"><p id="cloudMsg" role="status"></p>'+
   btn('profile:login','Войти по коду','green')+btn('profile:new','Создать другой профиль')+btn('profile:open','Отмена'))
 }
 async function action(act){
  if(changed()||switching)return
  if(act==='open')profile()
  if(act==='code')showCode()
  if(act==='copy'){
   const field=$('#myCode'), msg=$('#cloudMsg')
   try{await navigator.clipboard.writeText(field.value);msg.textContent='Код скопирован'}
   catch{field.select();msg.textContent='Скопируйте выделенный текст'}
  }
  if(act==='switch')choose()
  if(act==='sync')await run(true)
  if(act==='new')show(title('people','Новый игрок?')+'<p>Начнётся отдельная игра с первого дня. Прежнюю партию можно открыть по её коду.</p>'+btn('profile:create','Создать профиль','green')+btn('profile:switch','Назад'))
  if(act==='create'||act==='login'){
   if(unsaved())return choose()
   const p=create(), prev=player
   if(act==='login'){
    const msg=$('#cloudMsg')
    p.token=$('#enterCode').value.trim()
    if(!valid(p.token)){msg.textContent='Проверьте код. В нём 43 символа.';return}
    switching=true;msg.textContent='Ищем сохранение…'
    try{Object.assign(p,await call(p.token))}
    catch(e){msg.textContent=e.message==='404'?'Профиль не найден. Сначала сделайте ход на первом устройстве.':'Не удалось открыть профиль. Попробуйте ещё раз.';return}
    finally{switching=false}
    if(!dlg.open||msg!==$('#cloudMsg')||prev!==player||changed()||unsaved())return
   }
   player=p;persist();apply();ready();toast('Профиль открыт · день '+state.day)
  }
 }
 function start(){
  player=create()
  if(!changed()){persist();ready()}
  addEventListener('storage',e=>{
   if((e.key===slot||e.key===null)&&changed()&&unsaved())retry=setTimeout(()=>run(),2000)
  })
  addEventListener('online',()=>run(true))
  addEventListener('pageshow',e=>{if(e.persisted){changed();run(true)}})
  document.addEventListener('visibilitychange',()=>{if(!document.hidden){changed();run(true)}})
  run(true)
 }
 return {start,save,reset,row:rowUI,action}
}
