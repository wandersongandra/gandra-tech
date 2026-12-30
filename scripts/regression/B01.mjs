import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
for (const file of ['materia/ClientMarquee','sections/Stack']) {
 const s=readFileSync(new URL('../../components/'+file+'.tsx',import.meta.url),'utf8')
 assert.match(s,/new IntersectionObserver/)
 assert.match(s,/\.disconnect\(\)/)
}
