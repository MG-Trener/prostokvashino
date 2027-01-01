// Articulated pixel characters. Feet stay planted on the contact frame.
function actorAt(k,x,y,size,time,mode='idle',facing=1,progress=0){
 const g=ctx,base=art['hero'+k],unit=size/30
 const idle=mode==='idle',walking=mode==='step',work=!idle&&!walking
 const swing=walking?Math.sin(time*.019):0,cycle=progress*3%1
 const reach=work?Math.pow(Math.sin(cycle*Math.PI),2):0
 const down=['pick','pet','water'].includes(mode)
 const dip=down?reach*7:reach*2
 const bob=walking?-Math.round(Math.abs(swing)*3):idle?Math.round(Math.sin(time*.003+k)*.7):0
 g.save();g.translate(Math.round(x),Math.round(y));g.scale(unit*facing,unit)
 const box=(a,b,w,h,c)=>{g.fillStyle=c;g.fillRect(Math.round(a),Math.round(b),Math.round(w),Math.round(h))}
 const stick=(a,b,c,d,w,color)=>{
  let l=Math.max(1,Math.ceil(Math.hypot(c-a,d-b)))
  for(let i=0;i<=l;i++)box(a+(c-a)*i/l-w/2,b+(d-b)*i/l-w/2,w,w,color)
 }
 const artAt=(key,x,y,w)=>g.drawImage(art[key],Math.round(x),Math.round(y),w,w*art[key].height/art[key].width)
 const limb=(x,y,u,v,w,color)=>{stick(x,y,u,v,w+2,ink);stick(x,y,u,v,w,color)}
 g.fillStyle='#39243250';g.beginPath();g.ellipse(0,0,14,3.4,0,0,7);g.fill()
 for(let side of [-1,1]){
  let toe=side*(4+6*swing),lift=walking?Math.max(0,Math.cos(time*.019)*side*5):0
  limb(side*4,-10+bob+dip*.5,toe,-4-lift,4,'#385684')
  box(toe-3,-4-lift,8,4,ink);box(toe+1,-4-lift,3,1,'#805654')
 }
 let bx=Math.round((down?reach*4:0)+swing),by=Math.round(-40+bob+dip)
 g.drawImage(base,5,22,20,12,bx-10,by+22,20,12)
 function arm(side,wristX,wristY){
  limb(bx+side*8,by+24,wristX,wristY,4,'#ffb681')
  stick(bx+side*8,by+24,(bx+side*8+wristX)/2,(by+24+wristY)/2,5,heroColors[k])
 }
 arm(1,work?bx+16+reach*3:11+5*swing,work?by+28+reach*3:by+31)
 g.drawImage(base,0,0,30,23,bx-15+(walking?2:0),by,30,23)
 if(idle&&time>0&&(time+805*k)%4400<130&&k!==4){
  for(let a of [-6,4]){box(bx+a,by+14,3,3,'#ffce99');box(bx+a,by+16,3,1,ink)}
 }
 let handX=work?bx+10+reach*6:-11-5*swing,handY=work?-15+reach*(down?11:6):by+31
 if(mode==='hammer')handY=-22+reach*14
 if(mode==='chat'||mode==='give'||mode==='draw')handY=-12-reach*9
 arm(-1,handX,handY)
 if(work){
  if(mode==='sweep'){
   const end=17+reach*14
   limb(9,-23,end,-4,2,'#ac703d')
   for(let j=0;j<6;j++)stick(end,-6,end-6+j*2,0,2,j%2?'#f6c34f':'#b67a30')
   if(cycle>.32)for(let j=0;j<3;j++)box(end+5+(cycle*9+j*3),-3-Math.sin(cycle*3+j)*3,2,2,'#efd187')
  }else if(mode==='read'){
   box(5,-20,20,12,ink);box(6,-19,18,9,'#fff1ac');box(14,-19,2,10,'#c58544')
   for(let j=0;j<3;j++)box(8,-17+j*2,5,1,'#bb7947')
   box(15+reach*6,-19,2,10,white)
  }else if(mode==='knit'){
   box(9,-13,13,10,ink);box(10,-12,11,8,'#e94354');box(10,-8,11,2,'#ffd582')
   stick(10,-10,21-reach*5,-26,2,'#fff1ad');stick(19,-11,7+reach*5,-25,2,'#d0eefa')
   stick(18,-6,27,-2,1,'#c62e49');box(26,-6,7,6,'#e64961')
  }else if(mode==='hammer'){
   for(let i=0;i<2;i++){box(18,-5-5*i,22,6,ink);box(19,-4-5*i,20,4,'#da8644');box(20,-4-5*i,17,1,'#ffcd6f')}
   const hx=handX+3+9*reach,hy=handY-13+11*reach
   limb(handX,handY,hx,hy,2,'#b86734')
   box(hx-5,hy-4,11,7,ink);box(hx-4,hy-3,9,4,'#a4bac2');box(hx-4,hy-3,9,1,'#f0ffff')
   if(cycle>.49&&cycle<.85)for(let j=0;j<5;j++){
    const r=(cycle-.49)*40
    box(hx+Math.cos(j*2)*r,hy-5-r*(.5+j%3*.35),2,3,'#ffdf54')
   }
  }else if(mode==='pick'){
   artAt('food',20,-15,18)
   for(let j=0;j<3;j++)if(j<Math.floor(progress*3))box(22+j*5,-14-j%2*3,4,4,'#e24a21')
   const f=cycle<.5?reach:1-reach
   const fx=cycle<.5?19+reach*5:24+6*f,fy=cycle<.5?handY:-4-12*f-7*Math.sin(f*Math.PI)
   box(fx,fy-3,6,6,ink);box(fx+1,fy-2,4,4,'#ff6731');box(fx+2,fy-5,3,3,'#569631')
  }else if(mode==='water'){
   box(16,-19,11,10,ink);box(17,-18,9,8,'#58b6cc');stick(23,-12,31,-16,3,'#3187a7')
   for(let j=0;j<6;j++){let f=(j/6+progress*5)%1;box(30+f*6,-16+f*f*16,2,3,'#a6f6ff')}
   artAt('tree4',32,-(6+progress*12),6+progress*12)
  }else if(mode==='cook'||mode==='steam'){
   box(16,-12,22,13,ink);box(17,-11,20,10,'#ad5236');box(21,-9,12,8,'#512936')
   box(22,-5,10,4,'#ff812e');box(24,-4-reach*3,5,5,'#ffdc6d')
   if(mode==='cook')artAt('pie',17,-22,21)
   for(let j=0;j<3;j++){let f=(progress*3+j/3)%1;box(25+Math.sin(f*9)*3,-21-f*14,3,3,'#fff9dcbb')}
  }else if(mode==='draw'){
   box(28,-24,3,24,ink);box(17,-30,25,21,ink);box(18,-29,23,19,'#ffe5a8')
   if(progress>.25)artAt('heart',22,-27,14)
   limb(handX,handY,26,handY-3,1,'#ee6a38')
  }else if(mode==='give'){
   box(15+reach*6,-23,15,11,ink);box(16+reach*6,-22,13,9,'#fff5c8')
   stick(16+reach*6,-22,22+reach*6,-17,1,'#b06337');stick(22+reach*6,-17,28+reach*6,-22,1,'#b06337')
  }
  if(['give','pet','chat'].includes(mode))artAt('heart',18+Math.sin(progress*11)*3,-26-progress*20,11+progress*4)
 }
 g.restore()
}
function drawLife(t){
 if(plan||z<1.65&&!walk)return
 const still=reduced()
 if(still)t=0
 if(z>1.65){
  walkers()
  for(const p of [...everyone.values()].sort((a,b)=>a.y-b.y)){
   if(p.k===walk?.actor.k)continue
   const [u,v]=project(p.x,p.y)
   if(u<-95||u>W+95||v<0||v>H+110)continue
   actorAt(p.k,u,v,z*p.w,still?0:p.clock,still?'idle':p.hello?'chat':p.mode,p.face,p.hello?1-p.hello/7.4:p.cycle)
  }
  for(const [x,y,k,w] of household().slice(3,9)){
   const [u,v]=project(x,y)
   if(u<-60||u>W+60||v<0||v>H+80)continue
   const pet=art[family[k][3]],phase=t*.0012+k*7
   const w1=z*w,h=w1*pet.height/pet.width
   const owner=petsNow.get(k),moving=!still&&owner?.moving&&!walk&&!dlg.open
   if(flock&&k===3)continue
   if(k===8){
    for(let j=0;j<=8;j++){
     const [a,b]=project(-1+(x+1)*j/8,10+(y-10)*j/8+.32*Math.sin(j*.4))
     ctx.fillStyle=j%2?'#f3d493':'#5d5447';ctx.fillRect(a,b,Math.max(1,z*.21),Math.max(1,z*.16))
    }
   }
   const hop=moving?Math.abs(Math.sin(phase*8))*z*.18:0
   ctx.save();ctx.translate(Math.round(u),Math.round(v));ctx.scale(owner?.dir||1,1)
   ctx.fillStyle='#37203344';ctx.beginPath();ctx.ellipse(0,0,w1*.45,w1*.14,0,0,7);ctx.fill()
   ctx.drawImage(pet,-w1*.5,-h-hop,w1,h)
   if(!still&&!moving&&k===4&&Math.sin(phase*.7)>.22){
    ctx.font='900 12px Nunito';ctx.fillStyle='#503a44';ctx.fillText('z',w1*.18,-h+Math.sin(phase*3)*3)
   }
   ctx.restore()
  }
  for(let [i,[x,y]] of animals.entries()){
   if(flock||fed(9)&&hyp(x,y)<25)continue
   let f=t*.001+i*3,[u,v]=project(x+(still?0:Math.sin(f)*1.2),y+(still?0:Math.sin(f*.74)*.6))
   if(u<-40||u>W+40||v<-40||v>H+60)continue
   ctx.save();ctx.translate(u,v);ctx.scale(Math.cos(f)>0?1:-1,1)
   if(!still&&Math.sin(f*2)>.8)ctx.rotate(-.33)
   ctx.drawImage(art.hen,-z*.87,-z*1.75,z*1.75,z*1.75);ctx.restore()
  }
 }
 if(!walk)return
 const a=walk,[x,y]=project(...a.p),g=ctx
 if(!a.working){
  let trail=a.path.a.map(p=>project(...p))
  g.save();g.lineJoin='round';g.lineCap='round'
  line(g,trail,'#60411d99',6);g.setLineDash([3,10]);g.lineDashOffset=-a.time/50
  line(g,trail,'#ffec86',4);g.restore()
  const [u,v]=trail.at(-1)
  g.strokeStyle='#fff1a0';g.lineWidth=3;g.beginPath();g.ellipse(u,v,Math.max(12,z*1.65),Math.max(6,z*.6),0,0,7);g.stroke()
 }
 const size=clamp(z*a.actor.w,32,74)
 actorAt(a.actor.k,x,y,size,a.time,a.working?a.job:'step',a.working?a.face:a.direction,a.cycle)
 const label=$('#walker')
 label.style.transform='translate('+Math.round(x)+'px,'+Math.round(y-size*1.43-9)+'px) translate(-50%,-100%)'
}

// Keep the same DOM buttons as the map moves so taps and keyboard focus survive.
let pinBoxes=[]
const tagsById=new Map()
function updateNames(){
 const root=$('#names')
 if(walk||trip||plan||z<4){root.hidden=true;return}
 root.hidden=false
 const shown=new Set(),people=[...everyone.values()].sort((a,b)=>a.k-b.k),pets=household().slice(3,9)
 const bodies=people.map(p=>[p.x,p.y,p.w,p.w*1.33])
  .concat(pets.map(([x,y,k,w])=>[x,y,w,w*.86]))
  .map(([x,y,w,h])=>{let [u,v]=project(x,y);return [u,v-z*h*.47,z*w*.41,z*h*.45]})
 const boxes=pinBoxes.slice()
 function put(x,y,w,text,act,style,preferBelow,tip){
  const pet=style==='pet',half=(text.length*(compact?6.6:7.9)+(compact?13:21))/2
  const [u,v]=project(x,y),h=pet?10:compact?11:13
  if(u<-4||u>W+4||v<0||v>H+z*w*1.4)return
  const top=v-w*z*1.35-6-h,base=v+h+6
  const button=tagsById.get(act)
  if(button&&!button.hidden)preferBelow=button.classList.contains('below')
  const opts=preferBelow?[base,top]:[top,base]
  if(!pet)opts.push(base+2*h+3,top-2*h-3)
  for(let cy of opts)for(let dx of [0,half*.58,-half*.58]){
   let cx=clamp(u+dx,half+4,W-half-4)
   if(cy<h||cy>H-h)continue
   const collides=([a,b,r,s])=>Math.abs(cx-a)<half+r+2&&Math.abs(cy-b)<h+s+2
   if(boxes.some(collides)||bodies.some(collides))continue
   boxes.push([cx,cy,half,h])
   let el=button
   if(!el){
    el=document.createElement('button');el.dataset.act=act;el.className='pin nameTag '+style
    root.appendChild(el);tagsById.set(act,el)
   }
   shown.add(act)
   const transform='translate3d('+Math.round(cx)+'px,'+Math.round(cy)+'px,0)'
   if(el.style.transform!==transform)el.style.transform=transform
   const arrow=Math.round(u-cx)+'px'
   if(el.style.getPropertyValue('--tip')!==arrow)el.style.setProperty('--tip',arrow)
   if(el.title!==tip)el.title=tip
   if(el.textContent!==text)el.textContent=text
   if(el.hidden)el.hidden=false
   el.classList.toggle('below',cy>=base)
   return
  }
 }
 for(let p of people){
  const met=p.k<3?fed(p.k):p.guest>=0&&state.invited.includes('p'+p.guest)
  put(p.x,p.y,p.w,p.name+(met?' ✓':''),p.act,p.k<3?'family':'relative',p.k===4,p.name+' · '+p.activity)
 }
 if(z>=9&&!field)for(let [x,y,k,w] of pets)put(x,y,w*.74,family[k][0],'fam'+k,'pet',true,family[k][0])
 for(const [key,el] of tagsById)if(!shown.has(key)&&!el.hidden)el.hidden=true
}
