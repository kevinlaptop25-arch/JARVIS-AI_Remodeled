import { test } from 'node:test'
import assert from 'node:assert/strict'
import { CREDIT, assertCredit, seal } from '../src/lib/credit.mjs'

test('the start-screen credit is intact', () => {
  assert.doesNotThrow(assertCredit)
  assert.notEqual(seal(`${CREDIT} `), seal(CREDIT))
})
