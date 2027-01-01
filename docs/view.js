const $=s=>document.querySelector(s), cv=$('#map'),ctx=cv.getContext('2d')
const home=geo.buildings.find(b=>b[3]=='home'), school=geo.buildings.find(b=>b[3]=='school'), shop=geo.buildings.find(b=>b[3]=='shop'),stopB=geo.buildings.find(b=>b[3]=='stop')
const familyID=home[0],road=geo.roads.find(r=>r[0]=='Рабочая'&&r[1]==6)[2]
let x0=0,y0=0,z=10,W,H,plan=false,dirty=true,compact=false,views=[],hover=null
const clamp=(a,b,c)=>Math.max(b,Math.min(c,a)), hyp=Math.hypot
const aspect=()=>plan?1:.78
function project(x,y){return [(x-x0)*z+W/2,(y-y0)*z*aspect()+H/2]}
function world(x,y){return [(x-W/2)/z+x0,(y-H/2)/z/aspect()+y0]}
function frameChange(){dirty=true;x0=clamp(x0,-1770,1080);y0=clamp(y0,-1750,1510)}
function resize(){
 W=cv.width=innerWidth;H=cv.height=innerHeight;compact=W<800
 ctx.imageSmoothingEnabled=false;frameChange();if(yard&&!walk){yardFocus();renderCells()}
 if(flock)flockFocus()
}
const startZoom=()=>Math.min(16,Math.max(6,Math.min(W/(compact?59:102),H/62)))
function focusAt(x,y,zoom=startZoom()){
 z=zoom;x0=x-(compact||$('#quest').hidden?0:Math.min(112,W*.082))/z;y0=y-(compact?20:6)/z/aspect();frameChange()
}
function goHome(){plan=false;focusAt(0,0);showMode()}
function overview(){plan=true;z=Math.min((W-60)/2780,(H-175)/2970);x0=-410;y0=-267;showMode();frameChange()}
function showMode(){
 document.body.classList.toggle('plan',plan)
 $('#mode').setAttribute('aria-pressed',plan)
 $('#mode').title=plan?'Вернуться к игре':'План села'
 $('#planNote').hidden=!plan
}
function zoom(m,x=W/2,y=H/2){
 let [a,b]=world(x,y)
 z=clamp(z*m,Math.min((W-50)/2780,(H-170)/2970),22)
 let [c,d]=world(x,y);x0+=a-c;y0+=b-d;frameChange()
}
function line(g,arr,col,w,fill=false){
 if(arr.length<2)return
 g.beginPath();g.moveTo(...arr[0]);for(let i=1;i<arr.length;i++)g.lineTo(...arr[i])
 if(fill){g.fillStyle=col;g.fill()}else{g.strokeStyle=col;g.lineWidth=w;g.stroke()}
}
function runs(arr,step,cb){
 for(let i=1;i<arr.length;i++){
  let [x,y]=arr[i-1],[a,b]=arr[i],len=hyp(a-x,b-y),n=Math.ceil(len/step)
  for(let j=0;j<n;j++)cb(x+(a-x)*j/n,y+(b-y)*j/n,j,i)
 }
}
const bg=document.createElement('canvas'),g=bg.getContext('2d'), mini=$('#mini')
function atlas(c,flowers=[]){
 const t=c.getContext('2d');t.setTransform(.081,0,0,.061,147,115)
 t.fillStyle='#bbd878';t.fillRect(-2000,-2000,4000,4000)
 for(let a of geo.woods)line(t,a,'#6fa458',0,true)
 for(let a of geo.water)line(t,a,'#579fb7',0,true)
 for(let [n,a] of geo.rivers)line(t,a,'#4399b5',24)
 for(let [n,w,a] of geo.roads)line(t,a,'#fff2bb',20)
 for(let [i,x,y] of geo.buildings){t.fillStyle=i%2?'#b96836':'#744c33';t.fillRect(x-7,y-7,17,18)}
 for(let id of flowers){const [,x,y]=flowerHouse(id);t.fillStyle='#f83680';t.fillRect(x-28,y-36,56,72)}
}
atlas(mini)
const decor=[
 [-44,-53],[-37,-53],[-19,-47],[-8,-45],[-35,-40],[-45,-37],[-55,-39],[-66,-28],[-56,-14],[-50,-13],[-62,-6],[-55,3],[-62,14],[-49,19],[-55,21],[-51,27],[-40,27],[-34,36],[-27,36],[-20,43],[-18,49],[-29,50],[-40,53],[-11,38],[-8,51],[-12,61],[23,59],[39,58],[49,56],[58,53],[66,60],
 [-13,-12],[-12,-20],[-5,-26],[8,-32],[15,-35],[19,-30],[25,-25],[44,-9],[43,-4],[41,1],[35,4],[22,16],[16,20],[13,25],[19,20],[3,21],[-26,8],[-38,14],[-23,29],[-41,-14],[10,-60],[24,-49],[20,-56],[27,-56],[31,-44],[42,-34],[48,-36],[51,-27],[44,-29],[56,-23],[60,-14],[65,-18],[52,17],[58,21],[50,27],[37,30],[28,38],[24,34],[32,35],[61,32],[70,38],[2,44],[-72,27],[-66,36]
]
const guests=[[-23.5,-6,0],[-17,2,1],[3.3,12,2],[60.5,49.1,3],[5,29,4],[60.7,-2.2,5]]
const peopleNow=()=>guests.map(p=>residentPosition(p,guestKeys[p[2]]))
const animals=[[6,-16],[21,-11],[9,12],[24,31],[-31,-17],[-33,-15],[10,-17]]
const names={home:'Рабочая, 5',house:'Соседский двор',big:'Большое здание',shed:'Постройка',school:'Школа',shop:'Магазин',stop:'Остановка'}
function drawMap(){
 let d=plan?1:z>7||trip?2:1
 bg.width=Math.ceil(W/d);bg.height=Math.ceil(H/d);g.imageSmoothingEnabled=false
 const U=z/d,V=U*aspect(), A=bg.width/2-x0*U,C=bg.height/2-y0*V
 const [x1,y1]=world(-130,-140),[x2,y2]=world(W+130,H+200)
 const inView=(x,y,m=0)=>x>x1-m&&x<x2+m&&y>y1-m&&y<y2+m
 const intersects=(a,m)=>a.some(p=>inView(...p,m))
 function set(){g.setTransform(U,0,0,V,A,C);g.lineCap='round';g.lineJoin='round'}
 const rect=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)}
 const oval=(x,y,w,h,c)=>{g.fillStyle=c;g.beginPath();g.ellipse(x,y,w,h,0,0,7);g.fill()}
 const stroke=(a,c,w)=>line(g,a,c,w)
 const area=(a,c)=>line(g,a,c,0,true)
 const trees=[],objects=[]
 function obj(x,y,k,w,h){objects.push({x,y,k,w,h})}
 function stamp(x,y,k,w,h){
  g.resetTransform();g.drawImage(art[k],Math.round(x*U+A-w*U/2),Math.round(y*V+C-h*U),Math.max(1,Math.round(w*U)),Math.max(1,Math.round(h*U)));set()
 }
 function tree(x,y,i){
  if(!inView(x,y))return
  let r=rng(i*1231+7631),pine=r()<.22,w=(pine?4:5)+r()*3.6
  trees.push([x,y,w]);obj(x,y,pine?'pine'+i%3:'tree'+i%16,w,w*(pine?1.6:1.29))
 }
 set()
 rect(x1,y1,x2-x1,y2-y1,plan?'#eee8c7':'#a8d75a')
 for(let a of geo.woods)area(a,plan?'#b9d19b':'#73b749')
 if(plan){g.setLineDash([9,8]);stroke(geo.edge,'#a88259',2/U);g.setLineDash([])}
 let lots=geo.lots.filter(([i,a])=>intersects(a,90)), buildings=geo.buildings.filter(([i,x,y])=>inView(x,y,60))
 for(let [i,a] of lots)area(a,plan?'#cedba3':i===familyID?'#bddf61':['#b4da5b','#98cf55','#b5d652','#a4d857'][i%4])
 let grass=rng(808)
 if(!plan&&z>2.55&&!trip){
  for(let tx=Math.floor(x1/32);tx<=Math.ceil(x2/32);tx++)for(let ty=Math.floor(y1/32);ty<=Math.ceil(y2/32);ty++){
   let r=rng(Math.imul(tx,163923)+ty*993127+110)
   for(let i=0;i<48;i++){
    let x=(tx+r())*32,y=(ty+r())*32, color=pick(['#cbdf565e','#80bf4955','#edeb714d','#63ac4a41'],r)
    for(let j=0;j<6;j++)oval(x+r()*5,y+r()*3,1+r()*2.2,.8+r(),color)
   }
   for(let j=0;j<380;j++){
    let x=(tx+r())*32,y=(ty+r())*32
    rect(x,y,.2+r()*.43,.12+r()*.17,r()<.66?'#79b83e99':'#edec7fc9')
    if(j%6==0){rect(x-.19,y-.18,.17,.25,'#75ad36');rect(x+.16,y-.29,.18,.35,'#7db43a');rect(x+.39,y-.15,.18,.2,'#94c249')}
    if(j%19==1)flowers(x,y,r,3)
   }
  }
 }
 function flowers(x,y,r,n){
  let c=pick(['#ffcd24','#fffcea','#fff5a6','#ff8257','#fffce3'],r)
  for(let i=0;i<n;i++){let a=x+(r()-.5)*n*.48,b=y+r()*1.2;rect(a,b,.2,.54,'#529435');rect(a-.19,b+.18,.55,.19,'#63a238');rect(a-.1,b-.16,.35,.33,c);rect(a,b-.23,.16,.23,'#fff5b6')}
 }
 for(let a of geo.water)area(a,'#5ebcc9')
 for(let [name,a] of geo.rivers){
  let w=name=='Ульба'?62:10
  stroke(a,'#69a95a',w+4);stroke(a,'#eacf87',w+2);stroke(a,'#3d99ba',w);stroke(a,'#66c9d4',w*.78)
  if(!plan&&z>2)runs(a,1,(x,y)=>{if(inView(x,y))rect(x+grass()*6-3,y,grass()*2+.6,.2,'#9ae2da')})
 }
 for(let [n,w,a] of geo.roads){
  if(!plan&&z>2&&w>3)stroke(a,'#97c04e',w+2.4)
 }
 for(let [n,w,a] of geo.roads)stroke(a,plan?'#be9864':'#b29250',plan?Math.max(2.5/U,w+1):w+1)
 for(let [n,w,a] of geo.roads)stroke(a,plan?'#fffdf0':'#efc47a',plan?Math.max(1.65/U,w+.45):w+.45)
 for(let [n,w,a,bridge] of geo.roads){
  if(bridge){stroke(a,'#784834',w+2);stroke(a,'#df9c5c',w)}
  if(!plan&&z>2.6){
   let r=rng(776)
   runs(a,.65,(x,y,j,i)=>{
    if(!inView(x,y))return
    let [u,v]=a[i],ang=Math.atan2(v-y,u-x),dx=Math.sin(ang),dy=-Math.cos(ang)
    for(let s of [-1,1]){
     let b=w/2+r()*.45
     oval(x+s*dx*b,y+s*dy*b,.45+r()*.5,.45+r()*.6,r()>.24?'#d8ad62':'#b6c153')
     oval(x+dx*s*w*.22,y+dy*s*w*.22,.48+r()*.36,.53+r()*.25,'#ffdc9170')
    }
    for(let k=0;k<4;k++){let f=(r()-.5)*w;rect(x+dx*f,y+dy*f,.18+r()*.4,.15+r()*.12,pick(['#d8a55c','#ffdf97','#f8d288'],r))}
   })
  }
 }
 if(plan){
  if(z>.8)for(let [i,a] of lots){g.setLineDash([2,1.8]);stroke(a,'#919760',.9/U);g.setLineDash([])}
  for(let a of geo.fences)stroke(a,'#795437',1.6/U)
 }
 function fence(arr){
  stroke(arr,'#55753266',.72)
  for(let k of [.44,1]){
   let p=arr.map(([x,y])=>[x,y-k]);stroke(p,'#88522d',.3);stroke(p.map(([x,y])=>[x,y-.14]),'#e8ad63',.2)
  }
  runs(arr,1.8,(x,y)=>{rect(x-.2,y-1.58,.4,1.7,'#80512e');rect(x-.14,y-1.62,.25,1.36,'#c68246');rect(x-.19,y-1.66,.38,.25,'#ffe69a')})
 }
 function garden(x,y,l=8,w=6){
  rect(x-.3,y-.4,l+.6,w+.8,'#818f38');rect(x,y,l,w,'#91502d')
  for(let j=.5;j<w;j+=1.4){
   rect(x+.2,y+j-.28,l-.4,.9,'#bb6a3c')
   for(let i=.7;i<l-.2;i+=1){
    oval(x+i,y+j,.46,.49,'#40672b');oval(x+i-.06,y+j-.18,.38,.37,'#5ca32c')
    rect(x+i-.24,y+j-.56,.27,.4,'#b5db49');rect(x+i+.12,y+j-.44,.24,.32,'#a2ce32')
    if(j>2&&j<5)rect(x+i-.05,y+j-.14,.31,.29,'#fa6227')
   }
  }
 }
 if(!plan&&z>1.6){
  for(let [i,a] of lots){
   if(i===familyID)continue
   if(z>3.2)fence(a);else stroke(a,'#9ca346',.5)
  }
  for(let a of geo.fences)fence(a)
  let a=geo.lots[0][1]
  if(inView(8,46))obj(14,44,'ural',5,3.8)
  if(inView(-59,-104))obj(-63,-105,'bike',4.7,3.5)
  if(matter()>4&&inView(-221,-263))obj(-221,-263,'bench',5,3)
  yardLandscape(rect,oval,stroke,obj,inView)
  if(inView(0,0,65)){
   fence([[-5,10.2],...a.slice(3),...a.slice(0,3),[-8.7,5.6]])
   if(matter()>0)for(let n=0;n<9;n++)flowers(23+n*1.1,3,grass,8)

   if(matter()>11)obj(36,-5,'food',4,4)
   if(matter()>14)for(let n=0;n<13;n++)obj(-6+n,-4,'sun',.9,.9)

   rect(23,-14,12,12,'#d49654')
   for(let i=0;i<140;i++)rect(23+grass()*11.5,-14+grass()*11,.42,.26,grass()>.55?'#ffc875':'#ba7549')
   fence([[23,-2],[23,-14],[35,-14],[35,-2],[23,-2]])
   obj(26,-9,'pig',3.3,2.5);obj(31,-8,'pig',3.7,2.8);obj(32,-4,'pig',3,2.3)
   obj(-1,11,'kennel',4.1,3.4)
   for(let [x,y,k,w] of household()){
    if(k<9)continue
    let id=k===12&&!state.evening?'emptyGarage':k==9?'barn':k==10?'boar':family[k][3]
    obj(x,y,id,w,w*art[id].height/art[id].width)
   }

   stroke([[0,2],[0,5],[-9,11]],'#deaa5e',2.6);stroke([[0,2],[0,5],[-9,11]],'#f9d388',2)
   stroke([[-11,-3],[-10,2],[-3,7]],'#edd184',1.5)
   for(let i=0;i<7;i++){let x=-5+i*1.55;flowers(x,3,grass,6)}
   for(let [x,y] of [[4,7],[6,9],[8,10],[6,-6],[-8,-4],[-9,0],[-5,-6],[3,-13],[14,15],[17,12],[28,2],[-21,15]])flowers(x,y,grass,14)
   if(state.table)obj(2,7,'table',5,3.7)
   if(state.oven)obj(3,4,'pie',2.5,2.3)
   if(state.orchard){tree(36,-1,8);tree(31,4,4);tree(26,7,4)}
   if(state.bench)obj(20,8,'bench',4,2.6)


  }
  decor.forEach(([x,y],i)=>tree(x,y,i+1))
  geo.trees.forEach(([x,y],i)=>tree(x,y,i))
 }
 views=[]
 for(let b of buildings){
  let [i,x,y,k,a,p]=b
  if(plan||z<=1.65){
   area(a,plan?'#a2694a':'#b66334');if(z>1)stroke(a,'#67472f',.65/U)
   if(z<.65)rect(x-1/U,y-1/U,2/U,2/U,'#a75d32')
   views.push({b,x,y,w:Math.max(7,10*z),h:Math.max(7,10*z)});continue
  }
  let w=k=='home'?15:k=='shed'?7:k=='big'||k=='school'?20:10+(i%3)
  let id=k=='home'?'house0':k=='shed'||k=='stop'?'shed':k=='school'?'house1':k=='shop'?'house3':'house'+(1+i%6)
  if(k=='home'){x=0;y=0}
  if(i===981511859)continue
  if(k=='stop')w=5
  if(i!=familyID&&hyp(x-p[0],y-p[1])<18)stroke([[x,y],p],'#e6c273',1.25)
  if(k=='house'&&hyp(x,y)>80&&z>3){
   let a=Math.atan2(y-p[1],x-p[0])
   if(i%2)garden(x+12*Math.cos(a)-3,y+12*Math.sin(a)-2,6,4)
   tree(x+7*Math.sin(a),y-7*Math.cos(a),i)
  }
  let h=w*.88
  obj(x,y+w*.27,id,w,h)
  views.push({b,x,y:y+w*.27-h*.5/aspect(),w:w*z,h:h*z})
 }
 if(!plan&&z>1.6){
  for(let [x,y,w] of trees){oval(x+w*.14,y,w*.55,w*.33,'#34642d55');oval(x+w*.36,y-.8,w*.6,w*.44,'#39713944')}
  // Keep landmarks legible even when roadside trees overlap their foundations.
  objects.sort((a,b)=>a.y-b.y)
  for(let {x,y,k,w,h} of objects){
   if(k.startsWith('house')||k==='shed'){rect(x-w*.43+.4,y-w*.54,w*.97,w*.57,'#334b2a55');rect(x-w*.43,y-.8,w*.87,1,'#4a672d88')}
   else if(!k.startsWith('tree')&&!k.startsWith('pine'))oval(x,y,w*.45,w*.16,'#34522666')
   stamp(x,y,k,w,h)
  }
  for(let id of state.flowers){const [,x,y]=flowerHouse(id);if(inView(x,y))stamp(x,y+4,'flowers',8,3.8)}
  for(const [i,[,img,[x,y]]] of villageWorks.entries())if(built(i)&&inView(x,y))stamp(x,y,img,10,7.5)
 }
 if(!plan)seasonColors()
 drawLabels()
 dirty=false
}

function drawLabels(){
 if(walk||yard||flock){$('#pins').innerHTML='';return}
 let labels=[],busy=[]
 const el=$('#pins')
 function tag(x,y,text,type,action,offset=0){
  let [u,v]=project(x,y);v-=offset
  if(trip)return
  if(u<-100||v<-20||u>W+100||v>H+100)return
  let w=text.replace(/<[^>]+>/g,'').length*7+22
  if(!['home','surprise','talk task','landmark jobTarget','landmark movie'].includes(type)&&busy.some(([a,b,c])=>Math.abs(a-u)<(w+c)/2&&Math.abs(b-v)<45))return
  busy.push([u,v,w])
  labels.push('<button '+(type==='surprise'?'aria-label="Встреча '+incidents[spots[Number(action.split(':')[2])].k][1]+'" ':'')+'class="pin '+type+'" style="left:'+Math.round(u)+'px;top:'+Math.round(v)+'px" data-act="'+action+'">'+text+'</button>')
 }
 worldPins(tag)
 tag(0,0,icon('heart',22)+'Рабочая, 5','home','place'+familyID,plan||z<1.65?8:10.8*z)
 for(let b of [school,shop,stopB])tag(b[1],b[2],names[b[3]],'landmark','place'+b[0],plan?6:z*(b===school?14:8))
 if(!plan&&z>=4){
  pinBoxes=busy.map(([x,y,w])=>[x,y-16,w/2+9,21])
 }
 if(z<.8){
  tag(-986,-720,'Винное','town','center')
  tag(-315,-393,'Бобровка','river','river')
 }
 if(plan||z<4.8){
  const seen=new Set()
  for(let [n,w,a] of geo.roads){
   if(!n||w>=9||seen.has(n)||z<.14)continue
   let k=Math.floor(a.length/2),[x,y]=a[k]
   if(Math.abs(x-x0)*z<W/2&&Math.abs(y-y0)*z<H/2)seen.add(n)
   tag(x,y,'ул. '+n,'street','road'+geo.roads.findIndex(r=>r[2]===a))
  }
 }
 el.innerHTML=labels.join('')
 $('#minipoint').style.cssText='left:'+clamp((147+x0*.081)/240*100,3,97)+'%;top:'+clamp((115+y0*.061)/212*100,4,96)+'%'
}
let pointers=new Map(),moved=false,start,dist
cv.onpointerdown=e=>{
 if(walk||yard)return
 if(flock){cv.setPointerCapture(e.pointerId);steerDog(e);return}
 cv.setPointerCapture(e.pointerId);pointers.set(e.pointerId,[e.clientX,e.clientY]);start=[e.clientX,e.clientY];moved=pointers.size>1;dist=null
}
function hit(x,y){
 let res,score=Infinity
 for(let b of views){
  let [a,c]=project(b.x,b.y),dx=Math.abs(x-a),dy=Math.abs(y-c)
  if(dx<Math.max(8,b.w*.49)&&dy<Math.max(9,b.h*.48)&&dx+dy<score){res=b.b;score=dx+dy}
 }
 return res
}
cv.onpointermove=e=>{
 if(flock){if(cv.hasPointerCapture(e.pointerId))steerDog(e);return}
 let x=e.clientX,y=e.clientY,p=pointers.get(e.pointerId)
 if(!p){cv.style.cursor=hit(x,y)||!plan&&residentAtPoint(x,y)?'pointer':'grab';return}
 pointers.set(e.pointerId,[x,y])
 if(pointers.size===2){let [[a,b],[c,d]]=[...pointers.values()],l=hyp(a-c,b-d);if(dist)zoom(l/dist,(a+c)/2,(b+d)/2);dist=l;return}
 if(hyp(start[0]-x,start[1]-y)>4)moved=true
 if(moved){cv.style.cursor='grabbing';x0-=(x-p[0])/z;y0-=(y-p[1])/z/aspect();frameChange()}
}
cv.onpointercancel=e=>pointers.delete(e.pointerId)
cv.onpointerup=e=>{
 if(walk||yard||flock)return
 pointers.delete(e.pointerId);cv.style.cursor='grab'
 if(moved)return
 if(trip)return endTrip()
 let x=e.clientX,y=e.clientY,[u,v]=world(x,y)
 if(field&&field.kind!=='board'&&hyp(u-field.x,v-field.y)<4)return fieldAction('here')
 if(field)dismissField()
 if(!plan&&z>1.6){
  const person=residentAtPoint(x,y);if(person)return talkTo(person)
  for(let [mx,my,k] of trafficTargets)if(hyp(mx-x,my-y)<Math.max(10,z*1.4))return spotAction('spot:animal:'+k)
  for(let [a,b,k,w] of household()){
   if(away(k))continue
   let h=w*(k<3?1.35:k==10?.71:.94)/aspect()
   if(Math.abs(u-a)<Math.max(w*.47,1.4)&&v>b-h&&v<b+.4)return familyScreen(k)
  }
  if(hyp(u-14,v-42)<2.8)return spotAction('spot:stepan')
  if(hyp(u+63,v+107)<2.8)return outings('ride')
  if(hyp(u+1,v-9.7)<2.5)return familyScreen(8)
  if(u>22&&u<36&&v>-15&&v<-1)return familyScreen(10)
  if(u>10&&u<23&&v>-21&&v<4)return openYard()
  if(hyp(u-12,v-4)<2.1&&!closedReason('gather'))return review('gather')
  if(hyp(u+12,v-4)<3&&!closedReason('chop'))return review('chop')

  for(let [a,b] of animals)if(!(fed(9)&&hyp(a,b)<25)&&hyp(u-a,v-b+1)<1.6)return familyScreen(9)

 }
 let b=hit(x,y)
 if(b)return place(b)
 if(plan||z<=2.5){plan=false;showMode();focusAt(u,v,Math.max(5,startZoom()*.7))}
}
cv.onwheel=e=>{e.preventDefault();if(walk||yard||flock)return;zoom(Math.exp(clamp(-e.deltaY*.002,-.48,.48)),e.clientX,e.clientY)}
document.addEventListener('keydown',e=>{
 if(welcomeScreen.open)return
 if(walk){if(e.key==='Escape'||e.key==='Enter'||e.key===' '){e.preventDefault();endScene()}return}
 if($('#panel').open)return
 if(flock){
  if(e.key==='Escape')stopFlock()
  else if(e.key.startsWith('Arrow')){e.preventDefault();flock.keys.add(e.key)}
  return
 }
 if(yard){if(e.key==='Escape')exitYard();return}
 if(e.key==='Escape')return dismissField()
 if(e.key==='Enter'&&field&&field.kind!=='board'&&e.target===document.body)return fieldAction('here')
 let dir={ArrowUp:[0,-1],ArrowDown:[0,1],ArrowLeft:[-1,0],ArrowRight:[1,0]}[e.key]
 if(dir){e.preventDefault();x0+=dir[0]*65/z;y0+=dir[1]*65/z;frameChange()}
 else if(e.key=='+'||e.key=='=')zoom(1.4)
 else if(e.key=='-')zoom(.72)
 else if(e.key=='Home')goHome()
})
let lastFrame=0
function paint(t){
 requestAnimationFrame(paint)
 if(welcomeScreen.open){if(dirty){drawMap();ctx.drawImage(bg,0,0,W,H)}return}
 if(!dirty&&t-lastFrame<(walk?30:trip?45:40))return
 tickVillage(t);tickFlock(t)
 if(walk)tickScene(t);else ambient(t)
 lastFrame=t
 if(dirty)drawMap()
 ctx.drawImage(bg,0,0,W,H)
 if(!matchMedia('(prefers-reduced-motion: reduce)').matches||trip)drawMoving(t)
 yardMotion(t);drawLife(t);drawFlock();updateNames();speechBubble();evening(t);highlightSite(t)
 if(plan||trip||z<2||matchMedia('(prefers-reduced-motion: reduce)').matches)return
 let [a,b]=project(3.6,-12.5)
 if(a>-60&&a<W+40&&b>-80&&b<H+90){
  for(let i=0;i<5;i++){
   let f=((t/3200+i*.2)%1),q=z*(.4+f*.92)
   ctx.fillStyle='rgba(255,255,236,'+(.68-f*.65)+')';ctx.fillRect(Math.round(a+z*f*2+Math.sin(7*f)*z*.48),Math.round(b-z*5*f),q,q)
  }
 }
 for(let i=0;i<(season()===3?83:19);i++){
  let x=(i*137.61+t*.011)%(W+90)-40,y=(i*73.3+16*Math.sin(t/730+i)+(season()===3?t*.035:0))%H
  ctx.fillStyle=season()===3?'#ffffffcb':i%3?'#fffddaab':'#ffe562cd';ctx.fillRect(x,y,3,3)
  if(i%4===0)ctx.fillRect(x+4,y+Math.sin(t/65)*3,3,3)
 }
 if(state.won===state.day&&hyp(x0,y0)<85)for(let i=0;i<35;i++){
  ctx.fillStyle=['#f56a33','#ffe479','#fc83a3','#34a3c1'][i%4];ctx.fillRect((i*197+Math.sin(t/220+i)*23+W)%W,(t/13+113*i)%H,6,8)
 }
}
addEventListener('resize',resize)


function seasonColors(){
 let s=season()
 if(s<2)return
 let im=g.getImageData(0,0,bg.width,bg.height),a=im.data
 for(let i=0;i<a.length;i+=4){
  let r=a[i],b=a[i+2],green=a[i+1]
  if(green>r*1.045&&green>b*1.11){
   if(s===2){a[i]=green*1.11;a[i+1]=green*.77;a[i+2]=b*.68}
   else{a[i]=100+green*.62;a[i+1]=125+green*.54;a[i+2]=151+green*.47}
  }else if(s===3&&r>190&&r>green&&green>145&&b<160){a[i]=194;a[i+1]=205;a[i+2]=211}
 }
 g.putImageData(im,0,0)
}
