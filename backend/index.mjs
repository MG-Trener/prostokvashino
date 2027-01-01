import { createHash } from 'node:crypto'
import pg from 'pg'
import { attachDatabasePool } from '@neon/functions'

const pool = new pg.Pool({connectionString:process.env.DATABASE_URL, max:4, connectionTimeoutMillis:10000, idleTimeoutMillis:25000})
attachDatabasePool(pool)
const origin = 'https://mg-trener.github.io'
const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/
const headers = {
  'Access-Control-Allow-Origin':origin,
  'Access-Control-Allow-Methods':'GET, PUT, DELETE, OPTIONS',
  'Access-Control-Allow-Headers':'Authorization, Content-Type',
  'Access-Control-Max-Age':'3600',
  'Cache-Control':'private, no-store',
  'X-Content-Type-Options':'nosniff',
  'Vary':'Origin'
}
const reply=(status,data={})=>Response.json(data,{status,headers})
const limits=new Map()
function allow(key,max){
  const minute=Math.floor(Date.now()/60000)
  const b=limits.get(key)
  if(b?.minute===minute)return ++b.n<=max
  if(limits.size>=5000)limits.clear()
  limits.set(key,{minute,n:1})
  return true
}
function valid(s){
  if(!s || !Number.isSafeInteger(s.day)||s.day<1||s.day>1e7)return false
  if(!['energy','wood','food','heart'].every(k=>Number.isSafeInteger(s[k])&&s[k]>=0))return false
  if(!Array.isArray(s.log)||s.log.length>120||s.log.some(t=>typeof t!=='string'||t.length>600||/[<>]/.test(t)))return false
  return Array.isArray(s.invited)&&Array.isArray(s.pages)&&Array.isArray(s.plots)&&Array.isArray(s.used)
}
async function handle(req){
  if(req.headers.get('origin')!==origin)return reply(403)
  if(req.method==='OPTIONS')return new Response(null,{status:204,headers})
  if(new URL(req.url).pathname!=='/save')return reply(404)
  const token=req.headers.get('authorization')||''
  if(!/^Bearer [A-Za-z0-9_-]{43}$/.test(token))return reply(401)
  const hash=createHash('sha256').update(token.slice(7)).digest('hex')
  if(!allow(hash,180))return reply(429)
  if(req.method==='GET'){
    const {rows}=await pool.query('SELECT p.revision,s.progress FROM vinnoe.players p LEFT JOIN vinnoe.saves s USING(key_hash) WHERE p.key_hash=$1',[hash])
    return rows.length?reply(200,rows[0]):reply(404)
  }
  if(!['PUT','DELETE'].includes(req.method))return reply(405)
  if(!req.headers.get('content-type')?.startsWith('application/json'))return reply(415)
  const size=Number(req.headers.get('content-length'))
  if(size>128000)return reply(413)
  let body
  try{
    const raw=await req.text()
    if(Buffer.byteLength(raw)>128000)return reply(413)
    body=JSON.parse(raw)
  }catch{return reply(400)}
  if(!body||!uuid.test(body.next)||body.revision===body.next||!(body.revision===null||uuid.test(body.revision)))return reply(400)
  const reset=req.method==='DELETE'
  if(!reset&&!valid(body.progress))return reply(422)
  if(body.revision===null&&!allow('new',80))return reply(429)
  const client=await pool.connect()
  try{
    await client.query('BEGIN')
    // The random revision survives a reset but the entire save row is deleted.
    // Two devices can never both replace the same revision.
    let changed=body.revision===null
      ?await client.query('INSERT INTO vinnoe.players(key_hash,revision) VALUES ($1,$2) ON CONFLICT DO NOTHING',[hash,body.next])
      :await client.query('UPDATE vinnoe.players SET revision=$2,updated_at=now() WHERE key_hash=$1 AND revision=$3',[hash,body.next,body.revision])
    if(!changed.rowCount){
      const current=await client.query('SELECT revision FROM vinnoe.players WHERE key_hash=$1',[hash])
      await client.query('ROLLBACK')
      return current.rows[0]?.revision===body.next?reply(200,{revision:body.next}):reply(409)
    }
    if(reset)await client.query('DELETE FROM vinnoe.saves WHERE key_hash=$1',[hash])
    else await client.query('INSERT INTO vinnoe.saves(key_hash,progress) VALUES ($1,$2::jsonb) ON CONFLICT(key_hash) DO UPDATE SET progress=EXCLUDED.progress',[hash,JSON.stringify(body.progress)])
    await client.query('COMMIT')
    return reply(200,{revision:body.next})
  } catch(err){
    await client.query('ROLLBACK').catch(()=>{})
    throw err
  } finally {client.release()}
}
export default { async fetch(req){try{return await handle(req)}catch(e){console.error('save-api',e.code||'unavailable');return reply(503)}} }
