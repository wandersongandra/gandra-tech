import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
for (const [file,patterns] of [
  ['materia/ClientMarquee',['rateTo.tween.kill()','skewTo.tween.kill()']],
  ['sections/Services',['xTo.tween.kill()','yTo.tween.kill()','rTo.tween.kill()','scaleTo.tween.kill()']],
  ['sections/Stack',['settle.forEach((fn) => fn.tween.kill())']]
]) {
 const s=readFileSync(new URL('../../components/'+file+'.tsx',import.meta.url),'utf8')
 for(const pattern of patterns) assert.ok(s.includes(pattern),file+' '+pattern)
}
