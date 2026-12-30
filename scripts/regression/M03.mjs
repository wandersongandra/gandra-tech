import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
const s=readFileSync(new URL('../../components/motion/LetterDrop.tsx',import.meta.url),'utf8')
assert.match(s,/addEventListener\('resize', onResize\)/)
assert.match(s,/b\.home = \{/)
