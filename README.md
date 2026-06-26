# Build Something — coding project idea generator

A static web app that hands you scoped, buildable coding-project ideas:
**websites, tools, apps, and game mods** — each with a suggested stack, an
MVP build checklist, and stretch goals.

- **Offline by default.** A hand-written library of ideas plus a combinatorial
  engine (domain × artifact × twist) that remixes parts into near-endless fresh,
  scoped briefs. No install, no build step, no internet required.
- **Optional AI button.** "Generate with AI" calls the Claude API
  (`claude-opus-4-8`) directly from the browser to invent a brand-new idea on
  demand. Needs your own Anthropic API key.
- **Save favorites.** Bookmark ideas you like; they persist in `localStorage`.

## Run it

Just open `index.html` in a browser — double-click it, or drag it into a tab.
There's nothing to install.

> The plain offline generator works from `file://`. The **AI button** makes a
> cross-origin `fetch` to `api.anthropic.com`; some browsers are stricter about
> requests from `file://`. If the AI call fails for that reason, serve the folder
> over http instead, e.g. with any static server you have handy, then open the
> printed `localhost` URL.

## Files

| File | What it is |
|------|------------|
| `index.html` | Page structure and the AI-key modal. |
| `styles.css` | "Workshop blueprint" theme (deep ink, mono type, one signal-yellow accent). |
| `data.js` | The offline engine: curated `SEED_IDEAS` + combinatorial parts. |
| `app.js` | UI wiring, filters, saved favorites, and the Claude API call. |

## Adding your own ideas

Open `data.js` and add an object to `SEED_IDEAS`:

```js
{
  title: "My Idea",
  type: "tool",                 // website | tool | app | game mod
  difficulty: "intermediate",   // beginner | intermediate | advanced
  pitch: "One or two sentences on what it is and why it's interesting.",
  stack: ["JS", "Canvas"],
  mvp: ["first feature", "second feature", "..."],
  stretch: ["ambitious follow-up", "..."],
}
```

To expand the combinatorial generator instead, add entries to `DOMAINS`,
`ARTIFACTS`, or `TWISTS` in the same file.

## About the AI key

The key is sent only to `api.anthropic.com` (with the
`anthropic-dangerous-direct-browser-access` header that direct browser calls
require). "Remember key" stores it in this browser's `localStorage`. Because a
key used in client-side code is visible to the page, use one you can rotate.
