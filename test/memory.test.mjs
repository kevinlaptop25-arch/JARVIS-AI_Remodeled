import { test } from 'node:test'
import assert from 'node:assert/strict'
import { mkdtempSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { addReminder, complete, dueAt, dueReminders, forget, load, memoryPrompt, remember } from '../bridge/memory.mjs'
import { decideTool } from '../bridge/policy.mjs'

process.env.JARVIS_MEMORY_FILE = join(mkdtempSync(join(tmpdir(), 'jarvis-mem-')), 'memory.json')

test('facts persist, reach the prompt and can be forgotten', () => {
  const { id } = remember('likes short answers')
  assert.match(memoryPrompt(), /likes short answers/)
  assert.equal(forget(id), true)
  assert.equal(load().facts.length, 0)
})

test('a clock time already past means tomorrow', () => {
  const now = new Date('2026-01-10T12:00')
  assert.equal(dueAt({ time: '09:00' }, now), new Date('2026-01-11T09:00').getTime())
  assert.equal(dueAt({ inMinutes: 5 }, now), now.getTime() + 300_000)
  assert.throws(() => dueAt({ time: '25:00' }, now))
})

test('one-off reminders are dropped, daily ones move on', () => {
  const now = new Date('2026-01-10T12:00')
  const once = addReminder({ text: 'tea', inMinutes: 1 }, now)
  const daily = addReminder({ text: 'brief me', time: '12:01', daily: true }, now)
  const later = now.getTime() + 120_000
  assert.equal(dueReminders(later).length, 2)
  complete(once.id, later)
  complete(daily.id, later)
  assert.equal(dueReminders(later).length, 0)
  assert.equal(load().reminders.length, 1)
})

test('memory tools work without write access', () => {
  assert.equal(decideTool('mcp__jarvis_memory__remember'), true)
  assert.equal(decideTool('mcp__jarvis_memory__forget'), true)
})
