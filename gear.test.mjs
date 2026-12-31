import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {runInNewContext} from 'node:vm'
const src=readFileSync(new URL('./index.html',import.meta.url),'utf8').split('// equipment:start')[1].split('// equipment:end')[0]
const {stat,craft,strike,weapons}=runInNewContext(src+';({stat,craft,strike,weapons})')
assert.equal(stat(100,50,30),160)
for(const [q,value] of [[1,144],[20,152],[50,160],[60,164.8],[70,171.2],[80,179.2],[90,192],[95,200],[97,204],[99,208],[100,224]]){
 assert.equal(stat(100,q,30),value)
}
for(let q=2;q<=100;q++) assert.ok(stat(100,q,0)>stat(100,q-1,0))
assert.equal(stat(-10,100,30),-10)
assert.equal(craft(1,()=>0).q,1)
assert.equal(craft(1,()=>.99999).q,100)
const g={kind:5,q:50,level:0},c={turn:1,linked:true,hp:200,maxHp:250}
assert.equal(strike(90,g,c).extra,30)
assert.equal(strike(90,g,{...c,hp:100}).extra,0)
assert.equal(strike(90,g,c,[],true).extra,0)
assert.equal(strike(90,g,{...c,linked:false,marked:true}).extra,0)
assert.equal(strike(92,{...g,kind:2},c,[weapons[2],weapons[2]]).hit,120)
assert.equal(strike(90,{...g,kind:4},c).hit,100)
assert.equal(strike(90,{...g,kind:4},{...c,turn:2}).hit,125)
assert.equal(strike(90,null,c).hit,90)

assert.equal(strike(90,g,{...c,used:true}).extra,0)
assert.equal(strike(92,{...g,kind:2},{...c,hp:199}).hit,100)
assert.equal(strike(92,{...g,kind:2},{...c,linked:false}).hit,120)

const html=readFileSync(new URL('./index.html',import.meta.url),'utf8')
const simulate=runInNewContext(html.slice(html.indexOf('const names='),html.indexOf('const status='))+src+
  ';const samples=[null,null,null,null];let team;'+html.slice(html.indexOf('function run()'),html.indexOf('function render()'))+
  ';(cards)=>{team=cards;return run()}')
const combo=simulate([[[0,3,2,0]],[[0,3,2,0]],[],[]])
for(const round of combo.split('<h3>').slice(1,3)){
 assert.match(round,/星喰い −18.*星喰い −58/)
}
assert.match(simulate([[[0,4,0,1]],[[0,3,2,0]],[],[]]),/星喰い −18/)
