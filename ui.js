import {play} from "./game.mjs"
const demo={}
const APP=location.hostname.endsWith(".discordsays.com")?location.hostname.split(".")[0]:""
import {DiscordSDK} from '@discord/embedded-app-sdk'
import {names,power,parents} from './game.mjs'
const root=document.querySelector('main')
let id='A',token='',tab=APP?'配合':'チャット',busy=false
const btn=(op,label,on=false)=>'<button class="'+(on?'on':'')+'" data-op="'+op+'">'+label+'</button>'
async function send(path,data){
 if(!APP)return play(demo,data.id,data.op)
 const r=await fetch('/'+path,{method:'POST',headers:{'Content-Type':'application/json',...(token?{Authorization:'Bearer '+token}:{})},body:JSON.stringify(data)})
 if(!r.ok)throw Error(r.status===403?'先に試験チャンネルでマイページを開いてください':'接続できません。再起動してください')
 return r.json()
}
async function draw(op='home'){
 if(busy)return
 busy=true
 try{
 if(op.startsWith('@')){tab=op.slice(1);op='home'}
 if(op==='swap'){id=id==='A'?'B':'A';op='home'}
 const {p,boss,msg,summary}=await send('play',{op,id})
 const card=i=>names[i]+' ×'+p.stock[i]
 let view=''
 if(tab==='チャット')view='<small> # 霧の森　／　共有パネル</small><h3>🐉 星喰い　Lv.'+boss.lv+'　'+boss.hp+' HP</h3>自動探索中 • 5秒で1体、上限500体<br>'+btn('home','マイページ')+btn('hunt','探索回収',true)+btn('raid','レイド攻撃')+btn('@配合','牧場を開く')
 if(tab==='配合')view='各素材を1体ずつ消費。編成中の1体は保護します。'+[4,5,6].map(i=>'<article>'+parents[i].map(card).join(' ＋ ')+'<br>↓<br><b>'+card(i)+'</b>　'+btn('b'+i,'配合する',true)+'</article>').join('')
 if(tab==='編成')view='タップで入れ替え • 最大4体、同種は1体まで<div>'+names.map((s,i)=>p.stock[i]?btn('t'+i,card(i)+'<br>戦力 '+power[i]+(p.team.includes(i)?' ✓':''),p.team.includes(i)):'').join('')+'</div>'
 if(tab==='ツリー')view='<article><strong>🐲</strong><br>'+card(6)+'</article><center>↗　　　↖</center><div>'+[4,5].map(i=>'<article>'+card(i)+'<br>↑<br>'+parents[i].map(card).join('<br>＋<br>')+'</article>').join('')+'</div>'+btn('@配合','配合へ')
 root.innerHTML='<small>STARRY RANCH　✦　'+(APP?'ACTIVITY':'DEMO　'+id)+'</small><h1>星渡り牧場</h1>'+(APP?'':btn('swap','プレイヤー切替')+btn('@チャット','チャットへ'))+'<section>'+view+'</section><aside>'+msg+'</aside><section><small>自分のパーティー</small><br>'+summary+'</section>'+(tab==='チャット'?'':'<nav>'+['配合','編成','ツリー'].map(t=>btn('@'+t,t,t===tab)).join('')+'</nav>')
 }catch(e){root.textContent=e.message}finally{busy=false}
}
root.onclick=e=>{const b=e.target.closest('button');if(b)draw(b.dataset.op)}
async function init(){
 if(APP){
 const sdk=new DiscordSDK(APP)
 await sdk.ready()
 const {code}=await sdk.commands.authorize({client_id:APP,response_type:'code',scope:['identify'],prompt:'none',state:crypto.randomUUID()})
 const auth=await send('login',{code})
 token=auth.access_token
 await sdk.commands.authenticate(auth)
 }
 await draw()
}
init().catch(()=>root.textContent='Discord認証に失敗しました。Activity設定を確認してください。')
