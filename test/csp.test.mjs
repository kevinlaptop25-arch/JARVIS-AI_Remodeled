import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { retargetBridge } from '../scripts/csp.mjs'

const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8')

test('the CSP is left alone when no bridge address is set', () => {
  assert.equal(retargetBridge(html, undefined), html)
  assert.equal(retargetBridge(html, '  '), html)
})

test('a moved port is carried into every CSP entry', () => {
  const out = retargetBridge(html, 'ws://localhost:9000')
  assert.ok(!out.includes('http://localhost:8787'))
  assert.ok(!out.includes('http://127.0.0.1:8787'))
  assert.ok(out.includes('http://localhost:9000'))
  assert.ok(out.includes('http://127.0.0.1:9000'))
})

test('a bridge on another host is named with its own scheme', () => {
  const out = retargetBridge(html, 'wss://bridge.example:9443')
  assert.ok(out.includes('https://bridge.example:9443'))
})
