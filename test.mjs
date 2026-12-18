import {play} from './game.mjs'
import assert from 'node:assert/strict'
const db={}
const go=op=>play(db,'A',op)
go('b4');go('b4')
assert.equal(db.A.stock[0],1)
go('b5');go('b6');assert.equal(go('t6').atk,82)
go('raid')
const other=play(db,'B')
assert.equal(other.boss.hp,158)
assert.equal(other.p.stock[6],0)
assert.equal(play(db,'A','hunt',Date.now()+5000000).p.stock.reduce((a,b)=>a+b),505)
console.log('OK')
