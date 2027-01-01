// Node 20+, no network, UI or external packages. Test actual game functions in an isolated context.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict')
const read=f=>fs.readFileSync(__dirname+'/docs/'+f,'utf8')
let ctx={console,assert,performance,document:{addEventListener:(k,f)=>ctx.clickHandler=f,createElement(){return {toDataURL:()=>"art",getContext(){return new Proxy({},{get:(o,k)=>k==="getImageData"?()=>({data:new Uint8ClampedArray(16)}):()=>{}})}}}},localStorage:{getItem:()=>null,setItem(k,v){this.value=v}},innerWidth:1200,innerHeight:800,addEventListener(){},requestAnimationFrame(){},clearTimeout(){},setTimeout(){},matchMedia:()=>({matches:false})}
ctx.document.querySelector=()=>({addEventListener(){},close(){},showModal(){},getContext:()=>new Proxy({},{get:(o,k)=>k==="getImageData"?()=>({data:new Uint8ClampedArray(16)}):()=>{}}),classList:{toggle(){}},style:{},insertAdjacentHTML(){},setAttribute(){}})
ctx.document.body=ctx.document.querySelector()
let src=['map','art','view','family','year','puzzles','backup','world','results','cinema','activities','pictures','field','walk','routines','actors','game'].map(n=>read(n+'.js')).join('\n').replace(/init\(\)\s*$/,'')
let tests=`
resize();resetSpots();goHome();drawMap();update()
let realWrite=write
update=()=>{};show=()=>{};toast=()=>{};icon=()=>'';goHome=()=>{}
assert.equal(Math.round(hyp(stepan[1],stepan[2])),47)
for(let day of [1,30,59,90]){state.day=day;drawMap();yearHub();storyPanel();album();groupPanel('family');spotList()}
state=fresh()
assert.equal(geo.buildings.length,708);assert.equal(geo.lots.length,535)
assert.equal(geo.roads.filter(a=>a[3]).length,2)
assert.equal(Math.round(hyp(fellow[1],fellow[2])),120)
let old=JSON.stringify(state)
doAction('table');care(0);care(2);assert.equal(JSON.stringify(state),old)
returnHome();care(0);care(1);care(2);assert.equal(state.energy,2)
care(11);care(11);assert.equal(state.energy,4)
for(let i=3;i<13;i++){care(i);old=JSON.stringify(state);care(i);assert.equal(JSON.stringify(state),old)}
assert.equal(state.used.length,13)
assert.deepEqual(checkedSave(JSON.parse(localStorage.value)).day,1)
assert.throws(()=>checkedSave({day:2,log:['<img>']}))
let prev=checkedSave({day:2,food:5,log:['test']});assert.equal(prev.food,5);assert.equal(prev.pages.length,0)
for(let i=0;i<4;i++){
 state=fresh();state.evening=true;state.food=4;beginTrip(i)
 assert.ok(trip.route.len>100);assert.ok(trip.route.a.every(p=>p.every(Number.isFinite)));endTrip()
}
for(let d=1;d<=112;d++){
 for(let i=0;i<3;i++){
  let p=newPuzzle(i,d),steps=p.solution.slice()
  if(!i)steps=[...new Set(p.values)].flatMap(v=>[p.values.indexOf(v),p.values.lastIndexOf(v)])
  assert.ok(steps.map(j=>moveTile(p,j)).at(-1))
 }
}
state=fresh();localStorage.setItem=()=>{throw Error('storage failure')};care(3);assert.equal(saveOK,false)
write=(msg)=>{assert.ok(costKeys.every(k=>validInt(state[k])),msg);assert.ok(state.energy<=maxEnergy())}
const verifyWrite=write;write=realWrite
// Check every job at walking, working and completion frames.
state=fresh()
const grandma=peopleNow().find(p=>p[2]===2)
function contains([x,y],poly){
 let inside=false
 for(let i=0,j=poly.length-1;i<poly.length;j=i++){
  const [a,b]=poly[i],[u,v]=poly[j]
  if((b>y)!==(v>y)&&x<(u-a)*(y-b)/(v-b)+a)inside=!inside
 }
 return inside
}
assert.ok(contains(grandma,geo.lots[0][1]))
assert.deepEqual(cast().map(p=>p.name).sort(),['Бабушка Лена','Михаил','Наталья','Юля'])
// Run a few minutes of autonomous life in each season without any player input.
for(const day of [1,32,62,90]){
 state={...fresh(),day,evening:day!==1}
 resetVillage();tickVillage(0)
 const saved=JSON.stringify(state)
 const activity=new Map([...everyone.keys()].map(k=>[k,new Set()]))
 const petsAtStart=household().slice(3,9)
 assert.equal(everyone.size,day===1?9:11)
 for(let frame=1;frame<=800;frame++){
  tickVillage(frame*250)
  for(let a of everyone.values()){
   assert.ok([a.x,a.y,a.cycle].every(Number.isFinite))
   activity.get(a.k).add(a.mode)
   if(a.k===4)assert.ok(contains([a.x,a.y],geo.lots[0][1]))
  }
  assert.ok(metres(household()[8],[-1,11])<3.1)
  if(frame%40===0)drawLife(frame*250)
 }
 for(let [k,modes] of activity){
  assert.ok(modes.has('step')&&modes.size>=3,'No independent task '+k)
 }
 for(let p of petsAtStart)assert.ok(petsNow.has(p[2])&&petsNow.get(p[2]).next>=0)
 assert.equal(JSON.stringify(state),saved)
 const person=present(3),before=[person.x,person.y]
 direct('guest',1)
 for(let n=1;n<=20;n++)tickVillage(lastVillageTime+250)
 assert.deepEqual([person.x,person.y],before)
 assert.deepEqual(aim('guest',1).slice(0,2),before)
 dismissField()
 assert.equal(JSON.stringify(state),saved)
}
resetVillage();state=fresh()
console.log('OK: idle routines in four seasons, home boundaries, meeting targets, no economy changes.')


for(let evening of [false,true])for(let id of Object.keys(actions())){
 state={...fresh(),evening,energy:4,food:10,heart:10,wood:10,won:1,day:4}
 let camera=[x0,y0,z],before=JSON.stringify(state)
 assert.ok(beginScene('confirm-'+id),id)
 assert.ok(!away(walk.actor.k))
 const a=walk
 for(let part of [.05,.4,.95,1.01,1.28]){
  let t=a.start+part*a.out
  tickScene(t);drawLife(t)
  assert.ok(walk.p.every(Number.isFinite)&&[x0,y0,z].every(Number.isFinite))
 }
 assert.ok(walk.working)
 assert.equal(JSON.stringify(state),before)
 tickScene(a.start+a.total+5)
 assert.ok(!walk);assert.equal(state.log.length,2)
 assert.deepEqual([x0,y0,z],camera)
 endScene();assert.equal(state.log.length,2)
}
for(const act of ['care0','care1','care2','care3','care8','care9','care10','care11','care12','invite2','year:friend:1','year:sow:0:0','year:deliver:0','film:take','film:trade:1']){
 state={...fresh(),evening:true,energy:3,food:20,heart:20,wood:20}
 destination=0
 const before=JSON.stringify(state)
 assert.ok(beginScene(act),act)
 tickScene(walk.start+walk.out+500);drawLife(performance.now())
 endScene(false);assert.equal(JSON.stringify(state),before)
}
state=fresh();destination=-1
console.log('OK: 32 work scenes, family, deliveries, film, skip, cancellation and home placement.')


write=verifyWrite
// Verify old saves, map actions, choice limits, and the whole optional film.
state=checkedSave({day:4,food:12})
assert.equal(state.reel,0)
assert.throws(()=>checkedSave({day:1,reel:10}))
state=fresh()
let initial=JSON.stringify(state)
jobsMap();direct('job','gather');fieldAction('here')
assert.equal(JSON.stringify(state),initial)
doAction('gather',true);assert.equal(state.heart,2)
let locked=JSON.stringify(state);doAction('gather');doAction('harvest');assert.equal(JSON.stringify(state),locked)
state.wood=20;trade(2);assert.equal(state.wood,16);trade(2);assert.equal(state.wood,16)
resetSpots();spotAction('spot:take:0');assert.equal(activeSpots().length,0)
returnHome();assert.ok(activeSpots().length>0);spotAction('spot:take:1');assert.equal(activeSpots().length,0)
state=fresh();advance();sow(0,0);assert.equal(state.food,2);sow(1,0);assert.equal(state.food,1)
sleep(0);plot(0);assert.equal(step(),2);advance();assert.equal(state.reel,3)
advance('ride');assert.equal(state.reel,3)
for(let w=2;w<10;w++){
 state.day=7*w-6;raceStart()
 let queue=[[paddock.cell,paddock.flags,[]]],seen=new Set(),solution
 while(queue.length){
  let [a,flags,moves]=queue.shift(),key=JSON.stringify([a,flags])
  if(!flags.length&&a===paddock.finish){solution=moves;break}
  if(seen.has(key))continue
  seen.add(key)
  for(let i=0;i<15;i++)if(adjacent(a,i)&&!paddock.blocked.includes(i))queue.push([i,flags.filter(v=>v!==i),[...moves,i]])
 }
 assert.ok(solution)
 let wood=state.wood;solution.forEach(ride)
 assert.equal(state.wood,wood+3);raceStart();solution.forEach(ride);assert.equal(state.wood,wood+3)
}
advance(0);advance(1);assert.equal(frames(),3);assert.equal(allowance(),2)
state.day=85;state.food=8;bakeStart();[0,1,2].forEach(fillPancake);assert.equal(state.food,8)
;[1,2,0].forEach(fillPancake);assert.equal(state.food,4)
advance();premiere();assert.equal(frames(),4);assert.equal(checkedSave(JSON.parse(JSON.stringify(state))).reel,9)
console.log('OK: map selection, one-time actions, film, weekly routes and old saves.')


function run(seed,slow){
 state=fresh();let r=rng(seed*23291+11),dates=[],left=0,used=0
 let click=act=>clickHandler({target:{closest:()=>({dataset:{act}})}})
 for(let d=1;d<=160;d++){
  if(d>1)sleep(r()<.5?1:0)
  let cap=slow?3:5
  if(!state.won){
   if(!state.table&&state.wood<5)doAction('chop')
   if(!state.table)doAction('table')
   for(let k of [0,1,2,3])if(state.energy>0&&!state.invited.includes('p'+k))invite(k)
   if(state.food<2&&state.energy)doAction('gather');if(state.pies<3&&state.energy)doAction('pies')
   if(complete())click('finish')
  }
  if(state.won&&state.energy){
   if(!slow&&d%5===0){care(11);care(9);care(3)}
   if(!slow&&d%6===0){state.evening=true;beginTrip(0);if(trip)endTrip()}
   let j=matter()
   if(j<16){
    let [name,s,k,stat,n,cost]=chapters[j]
    if(state.plots[0]&&state.plots[0].due<=d)plot(0)
    if(score(stat)<n){
     if(stat==='crop'&&!state.plots[0]){if(!state.food)doAction('gather');sow(0,0)}
     if(stat==='pet'){care(3);care(8);care(7)}
     if(stat==='farm'){care(9);care(10)}
     if(stat==='friends')for(let f=0;f<6;f++)if(state.friends[f]<3&&state.energy>1)friend(f)
     if(stat==='play'){
      play(1);for(let j of puzzle.solution.slice())tile(j)
     }
     if(stat==='mail'){
      let i=[0,1,2].find(i=>canPay(requestInfo(i).c))
      if(i===undefined){doAction('gather');if(state.energy)doAction('chop')}
      else{destination=i;deliver(i)}
     }
    }
    for(let k=0;k<cap&&state.energy;k++){
     if(state.wood<cost[2]&&!closedReason('chop'))doAction(!slow&&state.energy>=3&&cost[2]-state.wood>6?'lumber':'chop')
     else if(state.food<cost[1]&&!closedReason('gather'))doAction(!slow&&state.energy>=3&&cost[1]-state.food>6?'harvest':'gather')
     else if(state.heart<cost[3]&&!closedReason('mural'))doAction(!slow&&state.energy>=3&&cost[3]-state.heart>6?'volunteer':'mural')
     else break
    }
    if(unlocked()&&score(stat)>=n&&canPay(cost)){choose(r()<.5?1:0);dates.push(d)}
   }
  }
  if(d%7===0)state=checkedSave(JSON.parse(JSON.stringify(state)))
  left+=state.energy;used+=5-state.energy
  if(d>=112&&matter()===16){finale();break}
 }
 assert.ok(state.firstYear,'No finale '+JSON.stringify({slow,dates,stats:state.stats}))
 return {finish:state.firstYear,dates,res:values().slice(1),used}
}
for(let slow of [true,false]){
 let sims=Array.from({length:60},(_,i)=>run(i,slow))
 let f=sims.map(r=>r.finish);let avg=fn=>Math.round(sims.reduce((a,b)=>a+fn(b),0)/sims.length)
 console.log({slow,days:[Math.min(...f),Math.max(...f)],count:f.length,energyUsed:avg(s=>s.used),res:[0,1,2].map(i=>avg(s=>s.res[i])),example:sims[0].dates})
}
console.log('OK: 336 puzzles, 4 trips, household limits, migration, backup validation, storage failure, 120 campaigns.')
`
vm.runInNewContext(src+'\n'+tests,ctx,{filename:'test-game.js'})
