import assert from 'node:assert/strict'
import { decorativeEffectsStart } from '../lib/motion-budget.ts'

const desktop = { reduced: false, fine: true, saveData: false }
assert.equal(decorativeEffectsStart(desktop), 'idle')
assert.equal(decorativeEffectsStart({ ...desktop, reduced: true }), 'static')
assert.equal(decorativeEffectsStart({ ...desktop, fine: false }), 'interaction')
assert.equal(decorativeEffectsStart({ ...desktop, saveData: true }), 'interaction')
console.log('Movimento decorativo respeita preferências e aguarda interação em toque ou economia de dados.')
