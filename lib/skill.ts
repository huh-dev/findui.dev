import { REPO } from '@/lib/github'

/** What people run themselves to add the skill to a project. */
export const SKILL_COMMAND = `npx skills add ${REPO}`

/** What people paste into their agent instead. `-y`, because an agent cannot answer the installer's questions. */
export const SKILL_PROMPT = `Install the findui skill with \`${SKILL_COMMAND} -y\`. Then read its SKILL.md and use it to find the UI library for this project. Show me your pick and wait for my yes.`
