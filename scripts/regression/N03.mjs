import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
const s=readFileSync(new URL('../../app/materia.css',import.meta.url),'utf8')
assert.match(s,/\.m-footer__bar\s*\{[^}]*position: relative;[^}]*z-index: 5;/)
