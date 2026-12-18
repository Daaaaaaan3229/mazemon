import production,{makeWorker} from './cloud.mjs'
import {DatabaseSync} from 'node:sqlite'
import assert from 'node:assert/strict'
const db=new DatabaseSync(':memory:')
db.exec("CREATE TABLE ranch(k INTEGER PRIMARY KEY,v INTEGER,data TEXT);INSERT INTO ranch VALUES(1,0,'{}')")
const pair=await crypto.subtle.generateKey('Ed25519',true,['sign','verify'])
const e={APP_ID:'101',GUILD_ID:'102',CHANNEL_ID:'103',PUBLIC_KEY:Buffer.from(await crypto.subtle.exportKey('raw',pair.publicKey)).toString('hex'),DB:{prepare(sql){let q=db.prepare(sql);return {first:()=>q.get(),bind:(...a)=>({run:()=>({meta:q.run(...a)})})}}}}
const worker=makeWorker(e.PUBLIC_KEY)
async function send(op,bad=false,target=worker){
const body=JSON.stringify(op?{type:3,id:crypto.randomUUID(),application_id:'101',guild_id:'102',channel_id:'103',member:{user:{id:'123'}},data:{custom_id:op}}:{type:1})
const t=String(Math.floor(Date.now()/1000)),s=Buffer.from(await crypto.subtle.sign('Ed25519',pair.privateKey,Buffer.from(t+body))).toString('hex')
return target.fetch(new Request('https://test/interactions',{method:'POST',headers:{'x-signature-timestamp':t,'x-signature-ed25519':s},body:body+(bad?' ':'')}),e)
}
assert.equal((await send(null,true)).status,401)
for(const [op,n] of [[null,1],['hunt',4],['raid',7],['open',12]])assert.equal((await (await send(op)).json()).type,n)
console.log('ok')

assert.equal((await send(null,false,production)).status,401)
