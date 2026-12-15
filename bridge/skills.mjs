/**
 * Skills: written playbooks JARVIS reads when a request calls for one. Only
 * names and descriptions sit in the prompt; the steps are loaded on demand.
 *
 * The project's own live in skills/. With JARVIS_USER_SKILLS=1 the ones in
 * ~/.claude/skills are offered too.
 */

import { createSdkMcpServer, tool } from '@anthropic-ai/claude-agent-sdk'
import { z } from 'zod'
import { readdirSync, readFileSync } from 'node:fs'
import { homedir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

const OWN = fileURLToPath(new URL('../skills', import.meta.url))

const roots = () =>
  process.env.JARVIS_USER_SKILLS === '1' ? [OWN, join(homedir(), '.claude', 'skills')] : [OWN]

/** Every skill by name. The first root wins, so the project's cannot be shadowed. */
export function findSkills(dirs = roots()) {
  const found = new Map()
  for (const dir of dirs) {
    let entries = []
    try {
      entries = readdirSync(dir)
    } catch {
      continue
    }
    for (const name of entries.sort()) {
      if (found.has(name)) continue
      try {
        const body = readFileSync(join(dir, name, 'SKILL.md'), 'utf8')
        const description = /^description:\s*["']?(.+?)["']?\s*$/m.exec(body)?.[1] ?? ''
        found.set(name, { name, description: description.slice(0, 120), body })
      } catch {
        /* not a skill folder */
      }
    }
  }
  return found
}

export function skillsPrompt() {
  const list = [...findSkills().values()]
  if (!list.length) return ''
  return `SKILLS. When a request matches one, call use_skill first and follow it.
${list.map((s) => `- ${s.name}: ${s.description}`).join('\n')}`
}

export const skillsServer = () =>
  createSdkMcpServer({
    name: 'jarvis_skills',
    version: '1.0.0',
    tools: [
      tool('use_skill', 'Read the steps for one skill by name.', { name: z.string() }, async ({ name }) => ({
        content: [{ type: 'text', text: findSkills().get(name)?.body ?? 'No skill has that name.' }],
      })),
    ],
  })
