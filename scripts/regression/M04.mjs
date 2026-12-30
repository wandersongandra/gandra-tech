import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
const s=readFileSync(new URL('../../components/surreal/folio.ts',import.meta.url),'utf8').split('export function dive(')[1].split('const SORTS')[0]
assert.match(s,/addEventListener\('resize', onScroll\)/)
assert.match(s,/removeEventListener\('resize', onScroll\)/)
