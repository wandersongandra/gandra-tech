import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
const s=readFileSync(new URL('../../components/surreal/sfx.ts',import.meta.url),'utf8')
assert.match(s,/try \{\s*this\.ctx = new AC\(\)/)
assert.ok(s.indexOf('this.roll(0)') < s.indexOf('this.on = on'))
