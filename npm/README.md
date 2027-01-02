# findui

Adds the [findui](https://findui.dev) skill to your coding agent. The agent reads your project and the design you want, and finds the UI library that fits from a catalog of more than 1,100.

Run this in your project:

```bash
npx findui.dev
```

Then ask your agent for a UI library in your own words. It shows you up to three options and installs nothing before your yes.

| Command | What it does |
| --- | --- |
| `npx findui.dev` | Adds the skill to this project |
| `npx findui.dev -g` | Adds it to all your projects |
| `npx findui.dev -y` | Adds it without questions |
| `npx findui.dev update` | Gets the newest version of the skill |

You need Node.js 22.20 or newer. This package only installs the skill. It is not a UI library, and your project does not need it as a dependency.

It runs [skills](https://www.npmjs.com/package/skills) to do that, the same as `npx skills add huh-dev/findui.dev`.
