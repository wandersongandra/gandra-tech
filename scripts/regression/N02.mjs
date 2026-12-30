import assert from 'node:assert/strict'
import { decorativeEffectsStart } from '../../lib/motion-budget.ts'
import { readFileSync } from 'node:fs'
assert.equal(decorativeEffectsStart({reduced:false,fine:false,saveData:false}),'idle')
const s=readFileSync(new URL('../../components/surreal/SurrealLoader.tsx',import.meta.url),'utf8')
assert.match(s,/keep\(offFolio\)[\s\S]*?syncAfterFolio\(\)/)
assert.match(s,/ScrollTrigger\.refresh\(\)[\s\S]*?gt:folio-ready/)
const qa=readFileSync(new URL('../visual-qa.cjs',import.meta.url),'utf8')
assert.match(qa,/async function touchReloadContentQa\(browser\)/)
assert.match(qa,/assert\.equal\(await contentAtCenter\(\), before,/)
