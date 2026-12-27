## What findui is

findui lets a coding agent find the best UI library for the project's framework. People add the skill or copy one prompt (both in `lib/skill.ts`), and the agent reads their project and picks from `/api/catalog`. Never write libraries into the prompt either. They can also compare the libraries themselves on `/library`.

- The product is the UI libraries, the prompt and the comparison. Every page, text and description is about that.
- `skills/findui` is the skill people install in their agent. It explains how to choose and gets the libraries from `/api/catalog`. Never write libraries into it, because the catalog changes.
- After the first release, raise the number in "This is version 1 of the skill." whenever you change `SKILL.md` in a way people should get. The catalog sends the newest number, and that is the only way agents with an older copy find out.
- Pictures of the libraries are in a bucket, not in `public`. `prompts/fill-catalog.md` explains how to make and send them.
- findui is not an icon pack, an avatar service or a character generator. Never describe or offer it as one, and do not add ways to use the characters elsewhere, such as image addresses, packs or install steps.
- The characters in `lib/characters` only decorate this site. Do not document them for visitors.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
