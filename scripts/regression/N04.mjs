import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
const css=readFileSync(new URL('../../app/materia.css',import.meta.url),'utf8').split('@media print').slice(1).join('@media print')
assert.match(css,/\.m-press__blind,\s*\.m-press__wet,\s*\.m-press__roller\s*\{\s*display: none !important/)
