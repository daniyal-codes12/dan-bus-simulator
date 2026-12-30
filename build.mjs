import {build} from 'esbuild'
import fs from 'node:fs'
const game=await build({entryPoints:['src/main.ts'],bundle:true,write:false,minify:true,target:'es2020',loader:{'.jpg':'dataurl','.bin':'dataurl'}})
fs.mkdirSync('public',{recursive:true})
fs.writeFileSync('public/index.html',fs.readFileSync('src/page.html','utf8').replace('GAMECODE',()=>game.outputFiles[0].text))
