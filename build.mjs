import {build} from 'esbuild'
import {copyFile,mkdir} from 'node:fs/promises'
await mkdir('dist',{recursive:true})
await copyFile('index.html','dist/index.html')
await build({entryPoints:['ui.js'],outfile:'dist/ui.js',bundle:true,minify:true})
