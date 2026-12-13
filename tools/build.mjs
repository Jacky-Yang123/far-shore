import {build} from 'esbuild'
import fs from 'node:fs'
fs.mkdirSync('game',{recursive:true})
const forest=await build({entryPoints:['src/forest-worker.js'],bundle:true,format:'iife',target:'es2020',minify:true,write:false})
const grid=await build({entryPoints:['src/grid-worker.js'],bundle:true,format:'iife',target:'es2020',minify:true,write:false})
const worker=await build({entryPoints:['src/relief-worker.js'],bundle:true,format:'iife',target:'es2020',minify:true,write:false})
await build({entryPoints:['src/main.js'],define:{__FOREST_WORKER__:JSON.stringify(forest.outputFiles[0].text),__GRID_WORKER__:JSON.stringify(grid.outputFiles[0].text),__SURVEY_WORKER__:JSON.stringify(worker.outputFiles[0].text)},bundle:true,loader:{'.bin':'binary','.glsl':'text','.webp':'dataurl'},format:'iife',target:'es2020',charset:'utf8',minify:true,legalComments:'eof',outfile:'game/farshore.js'})
fs.copyFileSync('node_modules/three/LICENSE','game/THREE-LICENSE.txt')
console.log('Packed',fs.statSync('game/farshore.js').size,'bytes')
