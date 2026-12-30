import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
for (const name of ['Manifesto','Services','Contact','WorkList','Process']) {
  const source = readFileSync(new URL('../../components/sections/'+name+'.tsx', import.meta.url),'utf8')
  assert.doesNotMatch(source, /scrollTrigger:\s*\{[^}]*once:\s*true/, name+' removes triggers during refresh')
}
