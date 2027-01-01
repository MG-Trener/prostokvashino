// Original pixel artwork for the projector, film frames and evening yard.
sprite('camera',41,34,(R,L,E,B)=>{
 for(let x of [11,26]){
  E(x,9,8,8,ink);E(x,9,6,6,'#ffbb48')
  for(let j=0;j<4;j++)E(x+3*Math.cos(j*1.57),9+3*Math.sin(j*1.57),1,1,ink)
 }
 B(3,15,29,15,'#337897');R(6,17,24,2,'#83ddb6');B(12,19,11,8,'#ff753d')
 L(13,29,9,33,ink,2);L(23,29,27,33,ink,2)
 for(let j=0;j<8;j++)R(31+j,20-j/2,1,5+j,ink)
 R(37,18,2,9,'#fff1a8')
})
sprite('ribbon',24,32,(R,L,E,B)=>{
 for(let x of [6,13]){B(x,14,6,16,'#ee5044');R(x+1,25,4,2,'#f59542')}
 E(12,11,10,10,ink);E(12,11,9,9,'#f79031');E(12,11,6,6,'#fff082');E(12,11,3,3,'#e35127')
})
sprite('lamp',20,47,(R,L,E,B)=>{
 B(8,16,5,30,'#a76b3d');B(5,41,11,5,'#a75335')
 B(3,6,15,16,'#ffb332');R(6,8,9,10,'#fff697');R(8,9,3,8,'#fffef2')
 B(1,5,19,4,'#527295');B(5,2,11,4,'#417e8b');R(9,0,3,3,ink)
})
for(let j=0;j<5;j++)sprite('slide'+j,180,75,(R,L,E,B,D)=>{
 const r=rng(661+j),night=j===2||j===4
 const [a,b,c,hill,field]=[
  ['#57b4dc','#95dcf6','#ffefb8','#508278','#89c446'],
  ['#438ed6','#71cbe9','#fff1ae','#467979','#b9d34a'],
  ['#302557','#814988','#ff9959','#554471','#704f66'],
  ['#6386c5','#aea3e1','#ffdfb2','#7279a3','#d4edff'],
  ['#19224e','#46408a','#eb7e69','#413568','#30464f']
 ][j]
 R(0,0,180,75,a);R(0,17,180,32,b);R(0,28,180,21,c)
 if(night)for(let p=0;p<45;p++)R(180*r(),22*r(),1,1,white)
 else for(let p=0;p<10;p++)E(r()*180,r()*22+6,6+r()*12,1+r()*2,'#fff6dc')
 E(132,17,10,10,'#fff3a6');E(132,17,7,7,'#fffddc')
 if(night)E(136,13,8,8,a)
 for(let x=0;x<180;x++){
  let m=34+Math.sin(x*.08)*6+Math.cos(x*.18)*2
  R(x,m,1,20,hill);R(x,41+Math.cos(x*.07)*3,1,37,field)
 }
 for(let i=0;i<24;i++)D('pine0',i*8-4,30+r()*7,10,15)
 for(let x of [4,45,117,141])D('house'+(x%5),x,30,22,19)
 for(let x=0;x<180;x+=10)if(j!==2){B(x,45,4,11,'#e49a44');R(x,48,10,3,'#a65a35')}
 if(j===0){
  for(let k=0;k<3;k++){
   R(0,54+7*k,180,6,'#a35e39')
   for(let i=0;i<24;i++){let x=i*9+k*4,y=53+7*k;E(x,y,4,3,'#36783f');E(x-2,y-2,2,1,'#dcf459');E(x+1,y+1,2,2,'#ff6947')}
  }
  D('tree1',-14,-8,56,68);D('hero2',55,18,37,50);D('food',88,41,30,27);D('cat0',118,41,32,30)
 }else if(j===1){
  for(let x=0;x<180;x++)R(x,59+4*Math.sin(.05*x),1,14,'#efb85e')
  for(let x of [26,135]){B(x,24,3,40,'#f6b650');D('ribbon',x-6,15,16,22)}
  D('hero2',94,26,29,39);D('horse',39,15,71,54);D('elsa',146,44,29,25)
 }else if(j===2){
  for(let y=44;y<75;y++){let w=(y-43)*1.5;R(96-w,y,w*2,1,'#d48357')}
  for(let h of [10,17,27,47])for(let sign of [-1,1]){
   let x=96+sign*h*1.35,y=40+h*.7
   E(x,y-h*.74,h*.36,h*.36,'#ffb84155');D('lamp',x-h*.21,y-h,h*.42,h)
  }
  D('hero0',66,33,27,37);D('hero2',94,40,24,31)
 }else if(j===3){
  for(let k=0;k<66;k++)R(r()*180,r()*60,2,2,'#fff')
  D('horse',5,25,44,33);D('hero1',63,12,36,48);D('hero2',97,23,29,38)
  B(41,53,114,22,'#bd6138');R(43,55,110,4,'#fff2b6')
  for(let f=0;f<5;f++){E(97,57-f*3,24,5,'#b04d2c');E(97,56-f*3,23,4,'#ffce67')}
  E(97,43,5,2,'#d33146');D('cat0',130,40,32,31)
 }else{
  B(48,8,84,43,'#f9d894');D('slide0',51,11,78,37)
  D('family',7,26,61,44);D('hero4',126,29,29,39);D('elsa',148,43,31,26);D('camera',80,43,34,30)
 }
 for(let x=0;x<180;x++){
  let y=7*Math.abs(Math.sin(x*.035))
  R(x,y,1,1,ink)
  if(x%10===4){E(x,y+2,2,2,['#ff6740','#ffda57','#59ebca'][Math.floor(x/10)%3]);R(x,y+1,1,1,white)}
 }
})
function evening(t){
 if(plan||z<1.65)return
 const still=matchMedia('(prefers-reduced-motion: reduce)').matches
 if(still)t=0
 const g=ctx,wet=['Ливень','Дождь'].includes(weather())
 g.save()
 function glow(x,y,r){
  const light=g.createRadialGradient(x,y,0,x,y,r)
  light.addColorStop(0,'#ffec80b0');light.addColorStop(.3,'#ffae4266');light.addColorStop(1,'#ff803000')
  g.fillStyle=light;g.fillRect(x-r,y-r,r*2,r*2)
 }
 if(state.evening){
  const tint=g.createLinearGradient(0,0,W*.25,H)
  tint.addColorStop(0,'#44206270');tint.addColorStop(.63,'#6a2b5e44');tint.addColorStop(1,'#f17a2633')
  g.fillStyle=tint;g.fillRect(0,0,W,H)
  for(let x of [-4.03,0,4.03]){
   let [u,v]=project(x,-.15)
   if(u<0||u>W||v<0||v>H)continue
   glow(u,v,4*z)
   g.fillStyle='#ffdf76bb';g.fillRect(u-.67*z,v-1.08*z,1.34*z,2.08*z)
  }
 }else if(wet){g.fillStyle='#39558628';g.fillRect(0,0,W,H)}
 if(z>3){
  const [cx,cy]=project(0,0)
  if(frames()&&Math.abs(cx-W/2)<W/2+20*z){
   for(let i=0;i<frames()*5;i++){
    let x=cx+z*(i*.96-9),y=cy+z*(4.42+1.46*Math.abs(Math.sin(i*Math.PI/10)))
    g.fillStyle='#552c32';g.fillRect(x-.48*z,y,.96*z,Math.max(1,z*.1))
    if(state.evening)glow(x,y+.25*z,z*1.2)
    g.fillStyle=['#fa6950','#ffd449','#55dac9','#ff924a'][i%4]
    g.fillRect(x-z*.17,y,z*.34,z*.47)
   }
  }
  if(state.reel===9){
   let [x,y]=project(14,-3)
   g.fillStyle='#54353a';g.fillRect(x-4.25*z,y-4*z,8.5*z,4.1*z)
   g.drawImage(art['slide'+Math.floor(t/4800)%4],x-4*z,y-3.85*z,8*z,3.4*z)
   if(state.evening)glow(x,y-z*2,4*z)
  }
  if(state.reel>=5)for(let k of [4,5]){
   if(state.reel<=k)continue
   const [u,v]=venues[k]
   for(let i=-2;i<=2;i++){
    let [x,y]=project(u+12*i,v+8*i)
    if(x<0||x>W||y<0||y>H+6*z)continue
    g.drawImage(art.lamp,x-z,y-4.7*z,z*2,z*4.7)
    if(state.evening)glow(x,y-3.6*z,z*4)
   }
  }
 }
 if(wet&&!still){
  g.strokeStyle='#ceecff99';g.lineWidth=1.5;g.beginPath()
  for(let i=0;i<85;i++){
   const x=(i*317-t*.08%(W+90)+W+90)%(W+90)-30,y=(i*127+t*.45)%(H+50)-25
   g.moveTo(x,y);g.lineTo(x-3,y+12)
  }
  g.stroke()
 }
 g.restore()
}
