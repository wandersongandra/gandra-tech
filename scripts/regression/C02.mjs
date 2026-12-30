import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
const css=readFileSync(new URL('../../app/materia.css',import.meta.url),'utf8').split('@media print').slice(1).join('@media print')
for (const selector of ['[data-motion-hidden]','.m-services__row','.work-row__cell','.m-manifesto__cap','.m-process__text','.m-contact','.m-case__finale']) assert.ok(css.includes(selector),selector)
assert.match(css,/clip-path:\s*none !important/)
assert.match(css,/opacity:\s*1 !important/)
