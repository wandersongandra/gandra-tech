import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
const s=readFileSync(new URL('../../components/motion/LetterDrop.tsx',import.meta.url),'utf8')
assert.match(s,/const visibility = new IntersectionObserver/)
assert.match(s,/if \(settled \|\| !visible\) return/)
