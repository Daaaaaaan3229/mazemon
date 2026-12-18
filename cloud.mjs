import {play} from './game.mjs'
const api='https://discord.com/api/v10'
const hex=s=>Uint8Array.from(s.match(/../g),x=>parseInt(x,16))
const fail=()=>new Response('Unauthorized',{status:401})
const json=x=>Response.json(x,{headers:{'Cache-Control':'no-store'}})
async function game(db,id,op,nonce){
 for(let k=0;k<6;k++){
 const row=await db.prepare('SELECT * FROM ranch WHERE k=1').first()
 const state=JSON.parse(row.data)
 if(!nonce&&!state[id])return new Response('Open My Page first',{status:403})
 if(nonce&&state.seen?.includes(nonce))return fail()
 if(nonce)state.seen=[...(state.seen||[]).slice(-199),nonce]
 const result=play(state,id,op)
 if(op==='home'&&!nonce)return result
 const write=await db.prepare('UPDATE ranch SET data=?,v=v+1 WHERE k=1 AND v=?').bind(JSON.stringify(state),row.v).run()
 if(write.meta.changes)return result
 }
 throw Error('busy')
}
// Public Ed25519 verification key published by Discord for Mazemon.
const pinned='cff1c57c722861171e962269ecd4ec2126e39b0857af19363036684a3967c57e'
export default makeWorker(pinned)
export function makeWorker(publicKey){return {async fetch(req,e){
 const {APP_ID:app,GUILD_ID:guild,CHANNEL_ID:channel}=e
 const path=new URL(req.url).pathname
 if(path==="/health")return json({service:"mazemon",database:!!e.DB,discordKey:"pinned",configuredKey:!e.PUBLIC_KEY?"absent":String(e.PUBLIC_KEY).trim().toLowerCase()===pinned?"matches":"different",idsReady:[app,guild,channel].every(x=>/^[0-9]{16,21}$/.test(x))})
 if(path==='/setup'){
 if(req.method==='GET')return new Response('<meta charset=utf-8><meta name=viewport content="width=device-width"><h2>星渡り牧場</h2><form method=post>設定用パスワード <input type=password name=key required><button>初期化せず /ranch を登録</button></form>',{headers:{'Content-Type':'text/html;charset=utf-8'}})
 if(!e.SETUP_KEY||e.SETUP_KEY!==(await req.formData()).get('key'))return fail()
 if(!e.DB||!e.BOT_TOKEN||!app||!guild||!channel||!e.CLIENT_SECRET)return new Response('Missing DB or secrets')
 await e.DB.prepare('CREATE TABLE IF NOT EXISTS ranch(k INTEGER PRIMARY KEY,v INTEGER,data TEXT)').run()
 await e.DB.prepare("INSERT OR IGNORE INTO ranch VALUES(1,0,'{}')").run()
 const r=await fetch(api+'/applications/'+app+'/guilds/'+guild+'/commands',{method:'POST',headers:{Authorization:'Bot '+e.BOT_TOKEN,'Content-Type':'application/json'},body:JSON.stringify({name:'ranch',description:'星渡り牧場を設置',default_member_permissions:'32'})})
 return new Response(r.ok?'OK /ranch':'Discord error '+r.status)
 }
 if(req.method==='GET')return e.ASSETS.fetch(req)
 if(path==='/interactions'||path==='/interactions/'){
 const t=req.headers.get('x-signature-timestamp'),s=req.headers.get('x-signature-ed25519')
 if(!/^\d+$/.test(t)||Math.abs(Date.now()/1000-Number(t))>300||!/^[a-f0-9]{128}$/i.test(s))return fail()
 const raw=await req.text(),key=await crypto.subtle.importKey('raw',hex(publicKey),'Ed25519',false,['verify'])
 if(!await crypto.subtle.verify('Ed25519',key,hex(s),new TextEncoder().encode(t+raw)))return fail()
 const i=JSON.parse(raw)
 if(i.type===1)return json({type:1})
 const reply=content=>json({type:4,data:{content,flags:64}})
 if(i.application_id!==app||i.guild_id!==guild||i.channel_id!==channel)return reply('試験チャンネル限定です')
 const op=i.data.custom_id
 if(i.type===3&&op==='open')return json({type:12})
 const setup=i.type===2&&i.data.name==='ranch'&&(BigInt(i.member.permissions)&40n)
 if(!setup&&!(i.type===3&&['home','hunt','raid'].includes(op)))return reply('操作できません')
 const r=await game(e.DB,i.member.user.id,setup?'home':op,i.id)
 if(r instanceof Response)return r
 const boss='🐉 星喰い Lv.'+r.boss.lv+' ｜ 残り '+r.boss.hp+' HP'
 if(!setup&&op!=='raid')return reply([r.msg,r.summary,boss].filter(Boolean).join('\n'))
 return json({type:setup?4:7,data:{content:'## 🌠 星渡り牧場\n自動探索中 • 5秒で1体、上限500体\n'+boss+'\n'+r.msg,components:[{type:1,components:['マイページ','探索回収','レイド攻撃','配合・編成'].map((label,j)=>({type:2,label,style:[2,3,4,1][j],custom_id:['home','hunt','raid','open'][j]}))}]}})
 }
 if(path==='/login'){
 const r=await fetch(api+'/oauth2/token',{method:'POST',body:new URLSearchParams({client_id:app,client_secret:e.CLIENT_SECRET,grant_type:'authorization_code',code:(await req.json()).code})})
 return r.ok?json({access_token:(await r.json()).access_token}):fail()
 }
 if(path==='/play'){
 const {op}=await req.json()
 if(typeof op!=='string'||!/^(home|b[456]|t[0-6])$/.test(op))return fail()
 const r=await fetch(api+'/users/@me',{headers:{Authorization:req.headers.get('authorization')||''}})
 if(!r.ok)return fail()
 const result=await game(e.DB,(await r.json()).id,op)
 return result instanceof Response?result:json(result)
 }
 return fail()
}}
}
