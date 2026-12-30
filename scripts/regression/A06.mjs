import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
const s=readFileSync(new URL('../../components/surreal/SurrealLoader.tsx',import.meta.url),'utf8')
assert.match(s,/if \(document\.querySelector\('\.nf-play'\)\) start\(\)\s*else if \(loading === 'idle' \|\| loading === 'static'\)/)
