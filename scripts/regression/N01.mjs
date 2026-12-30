import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
const s=readFileSync(new URL('../../components/surreal/SurrealLoader.tsx',import.meta.url),'utf8')
assert.match(s,/fluidTimer = window\.setTimeout\(bootFluid, 8000\)/)
assert.match(s,/window\.clearTimeout\(fluidTimer\)/)
