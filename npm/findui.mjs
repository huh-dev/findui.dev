#!/usr/bin/env node
/* A short name for the installer of the skill: `npx findui.dev` runs `skills add huh-dev/findui.dev`.
   The skill comes from GitHub, so a change to it needs no new version of this package. */
import { spawn } from 'node:child_process'
import { fileURLToPath } from 'node:url'

const HELP = `Adds the findui skill to your coding agent, so it finds the UI library that fits your project.

  npx findui.dev           Add the skill to this project
  npx findui.dev -g        Add it to all your projects
  npx findui.dev -y        Add it without questions
  npx findui.dev update    Get the newest version of the skill

Other options go to the installer: https://www.npmjs.com/package/skills
Website: https://findui.dev`

const given = process.argv.slice(2)
const [command, ...rest] = given

if (given.includes('--help') || given.includes('-h') || command === 'help') {
  console.log(HELP)
} else if (command === 'update') {
  run('update', 'findui', ...rest)
} else if (command === 'add') {
  run('add', 'huh-dev/findui.dev', ...rest)
} else if (command === undefined || command.startsWith('-')) {
  run('add', 'huh-dev/findui.dev', ...given)
} else {
  console.error(`findui does not know "${command}".\n\n${HELP}`)
  process.exitCode = 1
}

function run(...args) {
  const installer = fileURLToPath(import.meta.resolve('skills/bin/cli.mjs'))
  const child = spawn(process.execPath, [installer, ...args], { stdio: 'inherit' })
  // Ctrl+C reaches the installer too. Wait for it, so it can put the terminal back.
  process.on('SIGINT', () => {})
  child.on('error', (error) => {
    console.error(`The installer did not start: ${error.message}`)
    process.exitCode = 1
  })
  child.on('close', (code) => {
    process.exitCode = code ?? 1
  })
}
