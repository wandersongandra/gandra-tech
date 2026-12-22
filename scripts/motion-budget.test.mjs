import assert from 'node:assert/strict'
import { shouldLoadDecorativeEffects } from '../lib/motion-budget.ts'

const desktop = { reduced: false, fine: true, saveData: false }
assert.equal(shouldLoadDecorativeEffects(desktop), true)
assert.equal(shouldLoadDecorativeEffects({ ...desktop, reduced: true }), false)
assert.equal(shouldLoadDecorativeEffects({ ...desktop, fine: false }), false)
assert.equal(shouldLoadDecorativeEffects({ ...desktop, saveData: true }), false)
console.log('Movimento decorativo respeita ponteiro, redução de movimento e economia de dados.')
