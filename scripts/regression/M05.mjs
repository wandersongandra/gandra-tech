import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
const s=readFileSync(new URL('../../app/case.css',import.meta.url),'utf8')
assert.match(s,/\.grain\s*\{\s*inset: -6%;[^}]*animation: grain-jump/)
