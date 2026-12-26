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
