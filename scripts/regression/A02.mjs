import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
const s=readFileSync(new URL('../../components/materia/ClientMarquee.tsx',import.meta.url),'utf8')
assert.match(s,/animation\.currentTime = .*1000/)
