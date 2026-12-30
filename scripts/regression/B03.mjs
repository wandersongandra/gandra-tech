import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
const read=p=>readFileSync(new URL('../../'+p,import.meta.url),'utf8')
assert.match(read('components/surreal/folio.ts'),/const alive = lift\[i\] !== k/)
assert.match(read('app/materia.css'),/\.m-lens\s*\{[^}]*animation-play-state: paused/)
