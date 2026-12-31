import {catalog as items} from './equipment-expanded.mjs'
const ranks='コモン アンコモン レア エピック レジェンド ミシック'.split(' ')
const base={
 鉄鉱石:'鉄・地',丈夫な枝:'獣・風',獣革:'獣・鬼',織り糸:'蟲・禽',魔法紙:'霊・夢',磨き石:'晶・砂',
 しなる骨:'龍・鰭',星砂:'星・砂',樹脂:'蟲・地',真珠母:'水・鰭',音鳴り貝:'音・水',柔らかい羽:'禽・風',
 魔力粉:'妖・霊',銀鉱石:'氷・鉄',夜露:'毒・闇',灯石:'火・光',帯電石:'雷・気'
}
const rare={星鉄:'鉄・星・地・雷・鬼・火',虹の繭:'蟲・夢・妖・禽・獣・風',深海琥珀:'鰭・水・氷・砂・毒・龍',残響晶:'音・気・晶・光・闇・霊'}
const attrs=[...'火水風雷地氷光闇獣龍蟲鰭禽霊妖星鬼夢晶砂毒音気鉄']
const hints=['炎|燃|灼|激辛|焔|熱','潮|雨|海|波|滴|凪','嵐|疾|空|旋','電|鳴神','岩|砦|石塊','雪|冷|霜|凍','陽|聖|朝|暁|白夜|夜明け','夜|影|黒|暗','狼|猫|肉球|狐|牙','竜','虫|蜘蛛|蜂|蝶','魚|鮫|マグロ','羽|鳥|鷹|翼','魂|幽|亡|祓','幻|奇術','銀河|天球','魔神|獄卒','睡|眠|枕|まくら|寝|仮眠','宝玉|鏡|プリズム','砂時計|砂漠','蛇|薬','響|笛|歌|鈴|鐘|鼓|拍手','拳|闘|力','鋼|刃|鎧']
const profiles={
 剣:'鉄鉱石 獣革 銀鉱石 鉄',大剣:'鉄鉱石 丈夫な枝 磨き石 地',斧:'鉄鉱石 丈夫な枝 獣革 獣',槍:'丈夫な枝 鉄鉱石 樹脂 風',弓:'丈夫な枝 織り糸 しなる骨 禽',短剣:'鉄鉱石 獣革 夜露 闇',爪:'しなる骨 獣革 磨き石 獣',杖:'丈夫な枝 魔力粉 樹脂 光',魔導書:'魔法紙 魔力粉 獣革 霊',拳:'織り糸 獣革 鉄鉱石 気',楽器:'丈夫な枝 音鳴り貝 織り糸 音',
 重鎧:'鉄鉱石 獣革 銀鉱石 鉄',軽鎧:'獣革 織り糸 樹脂 風',ローブ:'織り糸 魔力粉 柔らかい羽 夢',マント:'織り糸 柔らかい羽 獣革 禽',盾:'鉄鉱石 丈夫な枝 樹脂 地',衣装:'織り糸 獣革 柔らかい羽 妖',
 指輪:'銀鉱石 磨き石 灯石 晶',首飾り:'織り糸 真珠母 磨き石 水',お守り:'魔法紙 織り糸 夜露 霊',ブローチ:'織り糸 銀鉱石 真珠母 光',宝玉:'磨き石 魔力粉 星砂 晶',遺物:'磨き石 銀鉱石 星砂 星',珍品:'樹脂 魔力粉 帯電石 妖'
}
const special={
 '冷凍マグロ':'しなる骨 真珠母 氷の結晶','二度寝の枕':'織り糸 柔らかい羽 夢の結晶 夜露 虹の繭 魔力粉',
 '残業タイムカード':'魔法紙 帯電石 雷の結晶 鉄鉱石 星鉄 銀鉱石',
 '有給休暇申請書':'魔法紙 柔らかい羽 夢の結晶 魔力粉 虹の繭 夜露',
 '最後の有給':'魔法紙 夜露 夢の結晶 織り糸 虹の繭 星砂',
 '雨男の長靴':'獣革 樹脂 水の結晶 帯電石 深海琥珀 雷の結晶',
 '双星の刃':'鉄鉱石 銀鉱石 星の結晶 星砂 星鉄 磨き石',
 'そこらへんの棒':'丈夫な枝','木の爪':'丈夫な枝','古銭':'銀鉱石','おたま':'鉄鉱石','針金の指輪':'鉄鉱石','木製ナックル':'丈夫な枝 獣革'
}
const amounts=[[3],[5,2],[8,4,2],[12,6,4,2],[18,9,6,4,1],[26,14,10,6,3,2]]
const costs=[50,150,500,1500,5000,15000]
function make(x){
 const r=ranks.indexOf(x.rarity)
 let [a,b,c,fallback]=profiles[x.type].split(' ')
 const attr=x.effect.match(/([火水風雷地氷光闇獣龍蟲鰭禽霊妖星鬼夢晶砂毒音気鉄])属性/)?.[1]||
 attrs.find(v=>x.name.includes(v))||attrs.find((v,i)=>new RegExp(hints[i]).test(x.name))||fallback
 if(x.type==='珍品'){
  if(/紙|券|書|ペン|証|言い訳|名刺/.test(x.name))a='魔法紙'
  else if(/電|ダンベル|クリップ|パン|まな板/.test(x.name))a='鉄鉱石'
  else if(/靴下|まくら|網|糸/.test(x.name))a='織り糸'
 }
 const catalyst=Object.keys(rare).find(k=>rare[k].includes(attr))
 const accent=Object.keys(base).find(k=>base[k].includes(attr)&&![a,b,c].includes(k))||'星砂'
 const list=special[x.name]?.split(' ')||[...new Set([a,b,attr+'の結晶',c,catalyst,accent,'魔力粉','樹脂'])]
 const parts=amounts[r].map((n,i)=>[list[i],n])
 return {...x,parts,g:costs[r]}
}
const recipes=items.filter(x=>x.source==='鍛冶屋').map(make)
const materials=[...new Set(recipes.flatMap(x=>x.parts.map(p=>p[0])))]
function origin(k){return base[k]||rare[k]||k[0]}
function group(k){return base[k]?'基本素材':rare[k]?'希少素材':'属性結晶'}
if(recipes.length!==450||recipes.some(x=>new Set(x.parts.map(p=>p[0])).size!==x.parts.length||x.parts.some(([k,n])=>!(base[k]||rare[k]||attrs.includes(k[0])&&k.endsWith('の結晶'))||n<=0)))throw Error('レシピの定義を確認してください')

export const forge={
 recipes:recipes.map(({name,rarity,slot,type,parts,g})=>({name,rarity,slot,type,parts,g})),
 materials:materials.map(name=>({name,group:group(name),origin:origin(name)})),ranks
}
