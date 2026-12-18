import {build} from 'esbuild'
import {copyFile,mkdir} from 'node:fs/promises'
await mkdir('pages',{recursive:true})
await copyFile('index.html','pages/index.html')
await build({entryPoints:['ui.js'],outfile:'pages/ui.js',bundle:true,minify:true})
await build({entryPoints:['cloud.mjs'],outfile:'pages/_worker.js',bundle:true,format:'esm'})
