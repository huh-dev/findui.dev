<div align="center">

<img src=".github/banner.png" alt="findui: let your coding agent find the UI library that fits your project." width="100%">

[Website](https://findui.dev) · [Library](https://findui.dev/library) · [Docs](https://findui.dev/docs) · [Suggest a library](https://github.com/huh-dev/findui.dev/issues)

[![License: MIT](https://img.shields.io/badge/license-MIT-2F7DF6)](LICENSE)
![UI libraries: 1,100+](https://img.shields.io/badge/UI_libraries-1%2C100%2B-2F7DF6)

</div>

Ask a coding agent for a UI library and it often picks one it remembers, not the one that fits. findui gives it a catalog of more than 1,100 UI libraries and a way to choose between them. The agent reads your project and the design you want, shows you the libraries that fit best, and installs the one you choose.

## Quick start

**1. Add the skill.** Run this in your project:

```bash
npx skills add huh-dev/findui.dev
```

Add `-g` to have it in all your projects. Don't want to install anything? [Copy the prompt](#without-the-skill) instead.

**2. Ask your agent** in your own words. Say what you are building, how it should feel and what is already decided:

```text
Find a UI library for the admin part of this project.

It needs large tables, filters and date ranges.
It should feel calm and compact, like Linear.
Our colors and type are in DESIGN.md.
It has to be free.
```

**3. Choose one.** You get up to three options, with links to pictures. Pick one, or say what you would change. Nothing is installed before your yes.

In a hurry? Say "just find one for me", and the agent chooses and installs it without showing you the options first. It still asks if the library costs money or replaces one you already use.

## How it works

1. **Reads your project.** The framework and its version, the styling, and any UI library you already use.
2. **Understands the design.** From your words, a `DESIGN.md`, a spec, a screenshot, a website, a Figma file or design tokens.
3. **Searches the catalog.** It only looks at libraries that work in your framework.
4. **Shows you the options.** Its pick and up to two real alternatives, with the reason, the price, the downside and a link to pictures of each. Say what you would change, and it searches again.
5. **Installs the one you choose.** It follows the library's own setup steps, applies your colors and type, and checks that it works.
6. **Shows you your components.** You get a page in your own project, at `/components`, with every component you now have in your colors. It stays out of production.

The libraries are not stored in the [skill](skills/findui/SKILL.md). It reads the catalog each time, so new libraries show up without an update.

## Without the skill

Copy the prompt from [findui.dev](https://findui.dev) and paste it into your agent. It searches the same catalog and also waits for your choice, but you paste it again each time.

## Connect with MCP

Use findui in a chat app, or in any agent that connects to remote MCP servers. Add this address. There is no sign-in, and it can only read:

```text
https://findui.dev/mcp
```

In Claude Code:

```bash
claude mcp add --transport http findui https://findui.dev/mcp
```

Your agent can then search the catalog and look at pictures of the libraries.

## Look for yourself

You can also choose without an agent. The [library](https://findui.dev/library) has every UI library with its price, what it needs and when to skip it. Most have pictures.

## Supported frameworks

| | |
| --- | --- |
| **React** | React, Next.js, React Router, TanStack Start |
| **Vue** | Vue, Nuxt |
| **Svelte** | Svelte, SvelteKit |
| **More for the web** | Angular, Astro, Blazor, Django, Laravel, Ruby on Rails, and plain HTML |
| **Apps** | React Native, Expo, Flutter, SwiftUI, Jetpack Compose |

## Catalog API

The catalog is open to read, without a key:

```bash
# Every framework, with the ids of its libraries
curl "https://findui.dev/api/catalog"

# Libraries for Next.js that have tables and date pickers, and look minimal
curl "https://findui.dev/api/catalog?framework=nextjs&role=foundation&covers=tables,dates&looks=minimal"
```

| Filter | Finds libraries that |
| --- | --- |
| `framework` | work in this framework, such as `vue` or `flutter` |
| `covers` | have all of these parts, such as `tables`, `charts` or `forms` |
| `looks` | have at least one of these looks, such as `minimal` or `playful`. Unstyled ones are included too |
| `role` | are a `foundation` for a whole product, or an `addition` to one |
| `finish` | are `unstyled`, `neutral` or `finished` |

## Updating

```bash
npx skills update findui
```

Your agent tells you when there is a newer version of the skill. The catalog needs no update.

## Run it locally

You need Node.js 24, [pnpm](https://pnpm.io) and MySQL 8 or MariaDB 11, or newer.

```bash
git clone https://github.com/huh-dev/findui.dev.git
cd findui.dev
pnpm install
cp .env.example .env
```

Create an empty database. In `.env`, set `DATABASE_URL` to its address and `FINDUI_API_KEY` to a key you make with `openssl rand -hex 32`. Then make the tables and start the site:

```bash
pnpm db:migrate
pnpm dev
```

With the site running, fill the catalog from a second terminal:

```bash
pnpm catalog:push
```

The site is now at [localhost:3100](http://localhost:3100). The `SPACES_*` settings are only needed to add pictures of libraries.

## Contributing

**Suggest a library** by [opening an issue](https://github.com/huh-dev/findui.dev/issues) with its name, its website and the frameworks it works in. It should have:

- UI components, not only icons, fonts, templates or design files
- support for the current major version of its framework
- a release or a commit in the last 12 months
- documentation, and an install that works

**Found a bug or a mistake in the catalog?** Open an issue for that too.

**Changing the code?** Run `pnpm lint` and `pnpm typecheck` before you open a pull request.

If findui helps you, you can [sponsor the project](https://buymeacoffee.com/huh_dev).

## License

[MIT](LICENSE). The UI libraries in the catalog have their own licenses and prices, so check them before you use one in your product.
