import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
const css=readFileSync(new URL('../../app/materia.css',import.meta.url),'utf8').split('@media print').slice(1).join('@media print')
assert.match(css,/\.kinetic\.is-free \.kinetic__inner,[^}]*position:\s*static !important/)
