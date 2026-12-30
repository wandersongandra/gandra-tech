import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
const s=readFileSync(new URL('../../components/surreal/SurrealLoader.tsx',import.meta.url),'utf8')
assert.match(s,/if \(pathname === '\/' \|\| pathname === ''\) \{\s*const hero/)
assert.match(s,/fluid\.mountFluid\(\{ fine \}\)/)
