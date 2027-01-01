// Lead the hens through the side yard. They follow the dog's actual tracks.
let flock=null
const coopDoor=[7.3,-15]
function flockFocus(){
 z=Math.min((W-24)/34,(H-123)/30,24)
 x0=7;y0=-2.5+24/z/aspect();frameChange()
}
function startFlock(){
 dlg.close();dismissField();plan=false;showMode();$('#toast').hidden=true
 const r=rng(state.day*248634+139),total=Math.min(5,3+Math.floor(state.day/4))
 const hens=[[-4+r()*7,7+r()*4],[14+r()*6,7+r()*4],[14+r()*6,-9+r()*6],[10,-12],[10,4]].slice(0,total)
 flock={dog:[5,9],track:[[5,9]],hens:hens.map(p=>({base:p,p})),path:[],team:[],t:0,last:0,keys:new Set(),facing:1}
 document.body.classList.toggle('herding',true);flockFocus();flockHint()
}
function flockHint(){
 const {team,hens}=flock
 $('#flockBar').innerHTML='<div>'+icon('elsa',38)+'<span>Эльза · '+team.length+' из '+hens.length+
 (fed(9)?' · Тренировка':'')+'<small>'+(team.length===hens.length?'Теперь ведите всех к стрелке у курятника!':'Ведите Эльзу к курам в кружках. Тяните по двору или нажимайте стрелки.')+'</small></span></div><button data-act="flock:exit">Выйти</button>'
}
function stopFlock(home=true){
 if(!flock)return
 flock=null;document.body.classList.toggle('herding',false);if(home)goHome()
}
function finishFlock(){
 const count=flock.hens.length;stopFlock()
 if(fed(9))return toast('Вся стайка на месте! За новыми яйцами приходите завтра.')
 const old=values(),gain=familyBonus(9,[0,3,0,1])
 change([],gain);state.used.push(9)
 const msg='Эльза привела кур в курятник. Нашли кладку у калитки! До завтра яйца собраны.'
 write(msg);receipt('elsa','Куры дома · '+count+'/'+count,msg,old)
}
function targetDog(x,y){
 if(!flock)return
 const [u,v]=flock.dog
 x=clamp(x,-6,21);y=clamp(y,-16,12)
 if(x<7&&y<5){if(x<0&&y>-3)y=5;else x=7}
 const corner=(u<7&&y<5)||(v<5&&x<7)
 flock.path=corner?[[7.5,5.5],[x,y]]:[[x,y]]
}
function tickFlock(t){
 const f=flock
 if(!f)return
 const dt=f.last?clamp((t-f.last)/1000,0,.1):0
 f.last=t;f.t+=dt
 let [x,y]=f.dog
 const k=f.keys,dx=Number(k.has('ArrowRight'))-Number(k.has('ArrowLeft')),dy=Number(k.has('ArrowDown'))-Number(k.has('ArrowUp'))
 if(dx||dy)targetDog(x+dx*1.4,y+dy*1.4)
 if(f.path.length){
  const [a,b]=f.path[0],d=hyp(a-x,b-y),s=Math.min(1,dt*10/(d||1))
  f.dog=[x+(a-x)*s,y+(b-y)*s]
  if(Math.abs(a-x)>.15)f.facing=a>x?-1:1
  if(d<.1||s===1)f.path.shift()
  if(metres(f.track[0],f.dog)>.24){f.track.unshift(f.dog);if(f.track.length>65)f.track.pop()}
 }
 for(const [i,h] of f.hens.entries()){
  if(!f.team.includes(h)){
   const [a,b]=h.base
   h.p=reduced()?h.base:[a+Math.sin(f.t*1.7+i)*.92,b+Math.cos(f.t*1.36+i)*.68]
   if(metres(f.dog,h.p)<2.7){f.team.push(h);flockHint()}
  }else{
   const target=f.track[Math.min(f.track.length-1,(f.team.indexOf(h)+1)*6)]
   h.p=h.p.map((v,j)=>v+(target[j]-v)*Math.min(1,10*dt))
  }
 }
 if(f.team.length===f.hens.length&&metres(f.dog,coopDoor)<2.5)finishFlock()
}
function drawFlock(){
 const f=flock
 if(!f)return
 const pulse=reduced()?0:Math.sin(f.t*5)
 function halo(p,active){
  const [u,v]=project(...p)
  ctx.fillStyle=active?'#fefa8580':'#fffac93b';ctx.strokeStyle=active?'#fff686':'#fff3c3'
  ctx.lineWidth=2;ctx.beginPath();ctx.ellipse(u,v-z*.64,z*(1.54+.12*pulse),z*1.44,0,0,7);ctx.fill();ctx.stroke()
 }
 function animal(id,p,w,dir,bob){
  const [u,v]=project(...p),a=art[id],size=w*z
  ctx.save();ctx.translate(u,v);ctx.scale(dir,1)
  ctx.fillStyle='#34232455';ctx.beginPath();ctx.ellipse(0,0,size*.45,size*.13,0,0,7);ctx.fill()
  const h=size*a.height/a.width
  ctx.drawImage(a,-size/2,-h-(reduced()?0:bob)*z,size,h);ctx.restore()
 }
 ctx.save()
 const ready=f.hens.length===f.team.length
 halo(coopDoor,ready)
 const [a,b]=project(...coopDoor)
 ctx.fillStyle=ready?'#ffdf36':'#fff4cb';ctx.strokeStyle=ink;ctx.lineWidth=4;ctx.font='1000 18px Nunito';ctx.textAlign='center'
 const goal=ready?'Сюда! ↓':'Курятник'
 ctx.strokeText(goal,a,b-2.7*z);ctx.fillText(goal,a,b-2.7*z)
 if(f.path.length){
  ctx.setLineDash([5,8]);line(ctx,[f.dog,...f.path].map(p=>project(...p)),'#fff7c7',4);ctx.setLineDash([])
 }
 for(const h of f.hens){if(!f.team.includes(h))halo(h.p,true);animal('hen',h.p,2.2,h.p[0]>f.dog[0]?1:-1,.17*Math.abs(pulse))}
 animal('elsa',f.dog,4,f.facing,f.path.length?.28*Math.abs(Math.sin(f.t*14)):0)
 ctx.restore()
}
function steerDog(e){
 const [x,y]=world(e.clientX,e.clientY)
 targetDog(x,y+1)
}
document.addEventListener('keyup',e=>flock?.keys.delete(e.key))
addEventListener('blur',()=>flock?.keys.clear())
