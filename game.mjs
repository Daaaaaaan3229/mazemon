export const names=['🦊 火狐','🐣 雲ひな','🐢 苔亀','🦇 月蝙蝠','🦅 暁の翼','🐊 夜沼の主','🐲 星渡り竜']
export const power=[9,7,8,10,24,27,65]
export const parents=[[],[],[],[],[0,1],[2,3],[4,5]]
export function play(db,id,op='home',now=Date.now()){
 const p=db[id]??={stock:[2,2,2,2,0,0,0],team:[0,2],last:now-60000,g:0}
 const boss=db.boss??={hp:240,lv:1}
 const atk=()=>p.team.reduce((s,i)=>s+power[i],0)
 let msg=''
 const n=Number(op.slice(1))
 if(op==='hunt'){
 const count=Math.min(500,Math.floor((now-p.last)/5000))
 if(count<1) msg='次の捕獲まであと少し（5秒ごと）'
 else{
 p.last=now
 const found=[0,0,0,0]
 for(let j=0;j<count;j++){let i=Math.floor(Math.random()*4);found[i]++;p.stock[i]++}
 p.g+=count*atk()
 msg='🌲 霧の森で '+count+' 体捕獲　+'+count*atk()+' G\n'+found.map((v,i)=>v?names[i]+' ×'+v:'').filter(Boolean).join('　')
 }
 }else if(op==='raid'){
 if(now-(p.hit??0)<3000)msg='再攻撃は3秒後'
 else{
 p.hit=now;boss.hp-=atk(); msg='⚔ '+atk()+' ダメージ！'
 if(boss.hp<=0){msg+=' 討伐成功！ 参加者に各100 G';for(const x of Object.values(db))if(x.stage===boss.lv||x===p)x.g+=100;boss.hp=240*++boss.lv}
 else p.stage=boss.lv
 }
 }else if(/^b[456]$/.test(op)){
 const pair=parents[n]
 if(pair.every(i=>p.stock[i]>Number(p.team.includes(i)))){
 pair.forEach(i=>p.stock[i]--);p.stock[n]++;msg=names[n]+' が誕生！'
 }else msg='素材不足。編成中の1体は保護されます'
 }else if(/^t[0-6]$/.test(op)&&p.stock[n]){
 if(p.team.includes(n)){if(p.team.length>1)p.team=p.team.filter(i=>i!==n);else msg='最低1体必要です'}
 else if(p.team.length<4)p.team.push(n)
 else msg='先に1体外してください'
 }
 return {p,boss,msg,atk:atk(),summary:p.team.map(i=>names[i]).join('　')+'\n戦力 '+atk()+'　•　'+p.g+' G　•　所持 '+p.stock.reduce((a,b)=>a+b)+'体'}
}
