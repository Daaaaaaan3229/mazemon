import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {runInNewContext} from 'node:vm'
const src=readFileSync(new URL('./index.html',import.meta.url),'utf8').split('// equipment:start')[1].split('// equipment:end')[0]
const {stat,craft,strike,weapons}=runInNewContext(src+';({stat,craft,strike,weapons})')
assert.equal(stat(100,50,30),160)
assert.equal(stat(100,100,30),176)
assert.equal(stat(-10,100,30),-10)
assert.equal(craft(1,()=>0).q,1)
assert.equal(craft(1,()=>.99999).q,100)
const g={kind:5,q:50,level:0},c={turn:1,marked:true,hp:200}
assert.equal(strike(90,g,c).extra,30)
assert.equal(strike(90,g,{...c,hp:100}).extra,0)
assert.equal(strike(90,g,c,[],true).extra,0)
assert.equal(strike(90,g,{...c,marked:false}).extra,0)
assert.equal(strike(92,{...g,kind:2},c,[weapons[2],weapons[2]]).hit,120)
assert.equal(strike(90,{...g,kind:4},c).hit,100)
assert.equal(strike(90,{...g,kind:4},{...c,turn:2}).hit,125)
assert.equal(strike(90,null,c).hit,90)
