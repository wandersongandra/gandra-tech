import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
const source = readFileSync(new URL('../../components/ScrollMemory.tsx', import.meta.url),'utf8')
assert.match(source, /const readY = \(\) => Math\.round\(window\.scrollY\)/)
assert.doesNotMatch(source, /const save = \(\) => \{\s*(?:map\.current|.*readY\()/)
