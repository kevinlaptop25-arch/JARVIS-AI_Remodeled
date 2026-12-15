import { test } from 'node:test'
import assert from 'node:assert/strict'
import { fileURLToPath } from 'node:url'
import { findSkills } from '../bridge/skills.mjs'
import { decideTool } from '../bridge/policy.mjs'

test('every shipped skill has a description', () => {
  const skills = findSkills([fileURLToPath(new URL('../skills', import.meta.url))])
  assert.ok(skills.size >= 6)
  for (const s of skills.values()) assert.ok(s.description, s.name)
})

test('reading a skill needs no write access', () => {
  assert.equal(decideTool('mcp__jarvis_skills__use_skill'), true)
})
