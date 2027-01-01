import {build} from 'esbuild'
import {copyFile,mkdir} from 'node:fs/promises'
await mkdir('dist',{recursive:true})
await copyFile('index.html','dist/index.html')
await build({entryPoints:['ui.js'],outfile:'dist/ui.js',bundle:true,minify:true})
import {readFile,writeFile,readdir} from 'node:fs/promises'
const files=(await readdir('docs')).filter(x=>/^[\w-]+\.md$/.test(x)).sort()
const docs=Object.fromEntries(await Promise.all(files.map(async f=>[f,await readFile('docs/'+f,'utf8')])))
await mkdir('dist/design',{recursive:true})
const template=await readFile('design.html','utf8')
await writeFile('dist/design/index.html',template.replace('/*DOCUMENTS*/',()=>JSON.stringify(docs).replaceAll('<','\\u003c')))
await copyFile('docs/foxes.webp','dist/design/foxes.webp')

await mkdir('dist/design/types',{recursive:true})
await copyFile('types.html','dist/design/types/index.html')

await mkdir('dist/design/equipment',{recursive:true})
const battle=await readFile('index.html','utf8')
const curve=battle.match(/const qualityCurve[^]*?(?=function strike)/)
if(!curve)throw Error('Missing battle quality formula')
import {catalog as items} from './equipment-expanded.mjs'
const data=JSON.stringify(items)
await writeFile('dist/design/equipment/catalog.json',data)
const catalog=(await readFile('equipment.html','utf8')).replace('/*CATALOG*/',()=>data.replaceAll('<','\\u003c'))
await writeFile('dist/design/equipment/index.html',catalog.replace('/*QUALITY*/',()=>curve[0]))

import {forge} from './forge.mjs'
await mkdir('dist/design/forge',{recursive:true})
const forgeData=JSON.stringify(forge)
await writeFile('dist/design/forge/recipes.json',forgeData)
await writeFile('dist/design/forge/index.html',(await readFile('forge.html','utf8')).replace('/*FORGE*/',()=>forgeData.replaceAll('<','\\u003c')))

await mkdir('dist/design/monsters',{recursive:true})
await copyFile('monsters.html','dist/design/monsters/index.html')
