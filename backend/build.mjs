import { build } from 'esbuild'
import { mkdirSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
process.chdir(fileURLToPath(new URL('.',import.meta.url)))
mkdirSync('../work/function',{recursive:true})
await build({absWorkingDir:process.cwd(),entryPoints:['index.mjs'],bundle:true,minify:true,platform:'node',format:'esm',target:'node24',
  banner:{js:"import {createRequire} from 'node:module';const require=createRequire(import.meta.url);"},
  outfile:'../work/function/index.mjs'})
