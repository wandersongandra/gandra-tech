import assert from 'node:assert/strict'
import { createFixedStep, frameEase } from '../../lib/fixed-step.ts'
for (const hz of [30,60,120]) {
 const step=createFixedStep(); let count=0
 for(let i=0;i<hz;i++) step(1000/hz,()=>count++)
 assert.equal(count,60)
}
assert.ok(Math.abs(frameEase(0.25,1000/60)-0.25)<1e-9)
