// Only generated test profiles are used. No database credentials needed.
import { strict as assert } from 'node:assert'
import { randomUUID, randomBytes } from 'node:crypto'
const api='https://br-fancy-silence-bhjpbbss-saves.compute.c-10.eu-central-1.aws.neon.tech/save'
const origin='https://mg-trener.github.io'
const user=()=>randomBytes(32).toString('base64url')
const a=user(), b=user()
async function request(token, method, data, status, site=origin){
 const headers={Origin:site,'Content-Type':'application/json'}
 if(token)headers.Authorization='Bearer '+token
 const res=await fetch(api,{method,headers,body:JSON.stringify(data),signal:AbortSignal.timeout(30000)})
 console.log(method,res.status)
 assert.equal(res.status,status)
 assert.equal(res.headers.get('access-control-allow-origin'),origin)
 if(res.status!==204)return res.json()
}
const create=(day,revision=null)=>({revision,next:randomUUID(),progress:{day,energy:4,wood:2,food:2,heart:0,log:[],invited:[],plots:[null,null,null],pages:[],used:[]}})
await request(null,'OPTIONS',undefined,204)
await request(null,'GET',undefined,401)
await request(a,'GET',undefined,403,'https://example.org')
await request(a,'GET',undefined,404)
await request(a,'PUT',create(-1),422)
const one=create(8),two=create(12)
await request(a,'PUT',one,200)
await request(b,'PUT',two,200)
await request(a,'PUT',one,200)
assert.deepEqual((await request(a,'GET',undefined,200)).progress,one.progress)
await request(a,'PUT',create(4),409)
const update=create(9,one.next)
await request(a,'PUT',update,200)
await request(a,'DELETE',{revision:one.next,next:randomUUID()},409)
const reset={revision:update.next,next:randomUUID()}
await request(a,'DELETE',reset,200)
await request(a,'DELETE',reset,200)
await request(a,'PUT',create(10,update.next),409)
assert.deepEqual(await request(a,'GET',undefined,200),{progress:null,revision:reset.next})
assert.deepEqual((await request(b,'GET',undefined,200)).progress,two.progress)
await request(b,'DELETE',{revision:two.next,next:randomUUID()},200)
console.log('OK - profile isolation, restore, retries, stale revisions, reset')
