import 'server-only'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'

/**
 * The newest version of the skill, sent along with the catalog. People have a copy of the skill, so this is how their agent finds out that theirs is old.
 * The number is only in SKILL.md, so the two can never differ.
 */
export function getSkillVersion(): number {
  const text = readFileSync(join(process.cwd(), 'skills/findui/SKILL.md'), 'utf8')
  const version = /^This is version (\d+) of the skill\./m.exec(text)?.[1]
  if (!version) throw new Error('skills/findui/SKILL.md must have a line that starts with "This is version 1 of the skill."')
  return Number(version)
}
