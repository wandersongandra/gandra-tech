import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { decorativeEffectsStart } from '../../lib/motion-budget.ts'
assert.equal(decorativeEffectsStart({reduced:false,fine:false,saveData:true}),'idle')
const engine=readFileSync(new URL('../../components/surreal/engine.ts',import.meta.url),'utf8')
assert.match(engine,/if \(!molten\) pendingPulse = true/)
assert.match(engine,/if \(pendingPulse\) \{\s*energy = Math.min\(1.6, energy \+ 1.1\)\s*pendingPulse = false/)
