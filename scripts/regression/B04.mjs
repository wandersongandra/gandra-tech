import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
assert.match(readFileSync(new URL('../../components/surreal/press.ts',import.meta.url),'utf8'),/if \(cur && e\.cancelable\) e\.preventDefault\(\)/)
