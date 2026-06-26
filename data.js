// data.js — the offline idea engine.
// Two parts:
//   1. SEED_IDEAS — hand-written, fully-scoped project briefs.
//   2. Combinatorial parts (DOMAINS / ARTIFACTS / TWISTS) the generator
//      remixes to produce near-endless buildable ideas when you run out of seeds.
//
// Every idea the app shows ends up in the same shape:
//   { title, type, difficulty, pitch, stack[], mvp[], stretch[] }
// so the renderer doesn't care whether it came from a seed or was generated.

const TYPES = ["website", "tool", "app", "game mod"];
const DIFFICULTIES = ["beginner", "intermediate", "advanced"];

// ---------------------------------------------------------------------------
// 1. Curated, fully-scoped ideas
// ---------------------------------------------------------------------------
const SEED_IDEAS = [
  // ---- websites ----
  {
    title: "Changelog-as-a-Service",
    type: "website",
    difficulty: "intermediate",
    pitch: "A hosted page where small projects publish a clean, filterable changelog from a single Markdown file — like a mini release-notes site other devs can subscribe to.",
    stack: ["Vanilla JS or Svelte", "Markdown parser", "RSS output"],
    mvp: [
      "Parse a CHANGELOG.md into versioned entries",
      "Filter by tag (Added / Fixed / Breaking)",
      "Permalink to a specific version",
      "Generate an RSS/Atom feed",
    ],
    stretch: [
      "Email digest on new releases",
      "Embeddable widget for someone else's site",
      "GitHub Action that pushes on tag",
    ],
  },
  {
    title: "Local-First Recipe Box",
    type: "website",
    difficulty: "beginner",
    pitch: "A recipe site that stores everything in the browser — no account, no backend. Paste a recipe URL and it scrapes the ingredients into a clean, printable card.",
    stack: ["HTML/CSS/JS", "localStorage", "fetch + DOM parsing"],
    mvp: [
      "Add/edit/delete recipes",
      "Scale servings (auto-adjust quantities)",
      "Printable / shopping-list view",
      "Persist to localStorage",
    ],
    stretch: [
      "Import from a pasted URL",
      "Export/import the whole box as JSON",
      "Tag and full-text search",
    ],
  },
  {
    title: "Side-by-Side Diff Storyteller",
    type: "website",
    difficulty: "intermediate",
    pitch: "Paste two versions of text or code and get an annotated, scrollable diff you can add comments to — built for explaining *why* a change was made, not just *what* changed.",
    stack: ["TypeScript", "a diff library", "CSS scroll-sync"],
    mvp: [
      "Two-pane and inline diff modes",
      "Syntax highlighting",
      "Add comments anchored to a line",
      "Shareable read-only link (encode state in URL)",
    ],
    stretch: ["Word-level diff", "Export as an image", "Dark/light themes"],
  },

  // ---- tools ----
  {
    title: "Regex Playground with Explainer",
    type: "tool",
    difficulty: "intermediate",
    pitch: "A regex tester that doesn't just highlight matches — it explains the pattern token-by-token in plain English as you type.",
    stack: ["JS", "regex engine (native)", "small parser"],
    mvp: [
      "Live match highlighting against sample text",
      "Capture-group breakdown",
      "Plain-English explanation of each token",
      "Common-pattern cheat sheet",
    ],
    stretch: [
      "Replace/substitution preview",
      "Save named patterns",
      "Export to JS/Python/Go syntax",
    ],
  },
  {
    title: "Crontab Visualizer",
    type: "tool",
    difficulty: "beginner",
    pitch: "Type a cron expression and see the next 10 run times in your timezone, plus a human sentence ('every weekday at 9am').",
    stack: ["JS", "a cron parser", "Intl.DateTimeFormat"],
    mvp: [
      "Parse a 5-field cron string",
      "Show next N occurrences",
      "Human-readable description",
      "Validate and explain errors",
    ],
    stretch: ["Build the expression with dropdowns", "Timezone picker", "Copy as a GitHub Action schedule"],
  },
  {
    title: "Color Palette Extractor",
    type: "tool",
    difficulty: "intermediate",
    pitch: "Drop in an image and get a usable color palette — dominant colors, accessible text-pairings, and ready-to-paste CSS variables.",
    stack: ["Canvas API", "JS", "a quantization algorithm (median-cut)"],
    mvp: [
      "Extract N dominant colors from an uploaded image",
      "Show hex / RGB / HSL",
      "Contrast check for text on each swatch",
      "Copy as CSS custom properties",
    ],
    stretch: ["Generate Tailwind config", "Export to .ase/.gpl", "Suggest complementary accent"],
  },
  {
    title: "API Mock Server (in the browser)",
    type: "tool",
    difficulty: "advanced",
    pitch: "Define fake REST endpoints in a config and have a Service Worker intercept and respond to them — a zero-install mock backend for front-end prototyping.",
    stack: ["Service Workers", "TypeScript", "a tiny route matcher"],
    mvp: [
      "Define routes + JSON responses in a UI",
      "Intercept matching fetch calls via SW",
      "Configurable latency and status codes",
      "Persist the config locally",
    ],
    stretch: ["Dynamic templating in responses", "Record real responses to replay", "Export as a standalone JS file"],
  },

  // ---- apps ----
  {
    title: "Focus Timer with Session Log",
    type: "app",
    difficulty: "beginner",
    pitch: "A Pomodoro-style timer that quietly logs what you worked on each session and shows a weekly heatmap of your focus.",
    stack: ["JS / PWA", "localStorage or IndexedDB", "Canvas for the heatmap"],
    mvp: [
      "Configurable work/break intervals",
      "Label each session with a task",
      "Persist a history of sessions",
      "Weekly focus heatmap",
    ],
    stretch: ["Installable PWA + notifications", "Export log as CSV", "Streak tracking"],
  },
  {
    title: "Habit Chain Tracker",
    type: "app",
    difficulty: "intermediate",
    pitch: "A 'don't break the chain' habit app where each habit is a row of days and the streak is the whole point. Fully offline, installable.",
    stack: ["Svelte or React", "IndexedDB", "PWA manifest + SW"],
    mvp: [
      "Create habits with a target cadence",
      "Mark days complete, see the chain",
      "Current + longest streak per habit",
      "Works offline as an installed app",
    ],
    stretch: ["Reminders via notifications", "Multi-device sync via export/import", "Yearly contribution-graph view"],
  },
  {
    title: "Split-the-Bill Calculator",
    type: "app",
    difficulty: "beginner",
    pitch: "Enter who paid for what across a trip and it figures out the minimum set of payments to settle everyone up.",
    stack: ["JS", "localStorage", "a debt-simplification algorithm"],
    mvp: [
      "Add people and expenses",
      "Assign each expense to participants",
      "Compute who owes whom",
      "Simplify to fewest transactions",
    ],
    stretch: ["Multiple currencies", "Shareable trip link", "Receipt photo attachments"],
  },

  // ---- game mods ----
  {
    title: "Minecraft 'Weather Magic' Datapack",
    type: "game mod",
    difficulty: "beginner",
    pitch: "A no-Java datapack that gives players craftable items to control weather and time — a great first step into Minecraft modding using only JSON and commands.",
    stack: ["Minecraft datapack (JSON)", "mcfunction", "predicates/loot tables"],
    mvp: [
      "Craftable 'sun staff' clears weather",
      "Craftable 'storm orb' triggers a thunderstorm",
      "Right-click detection via advancements",
      "Balanced recipes",
    ],
    stretch: ["Cooldowns via scoreboards", "Particle + sound feedback", "Configurable via a settings book"],
  },
  {
    title: "Factorio Quality-of-Life Mod",
    type: "game mod",
    difficulty: "intermediate",
    pitch: "A Factorio mod that adds small conveniences — like a hotkey to flip blueprints or auto-refill turrets — packaged cleanly for the mod portal.",
    stack: ["Lua", "Factorio modding API", "data + control stages"],
    mvp: [
      "One genuinely useful QoL feature",
      "A configurable hotkey",
      "Per-player runtime settings",
      "Proper info.json + thumbnail",
    ],
    stretch: ["Localization (multiple languages)", "Compatibility with popular mods", "Publish to the mod portal"],
  },
  {
    title: "Stardew Valley Custom Crop",
    type: "game mod",
    difficulty: "intermediate",
    pitch: "Add a brand-new crop with its own art, growth stages, and a recipe that uses it — a friendly intro to content mods via the JSON-based content pipeline.",
    stack: ["SMAPI", "Content Patcher (JSON)", "pixel art"],
    mvp: [
      "New seed buyable from a shop",
      "Custom sprite + growth stages",
      "Sells/cooks into something useful",
      "Loads cleanly in a current game version",
    ],
    stretch: ["Seasonal behavior", "A festival or NPC-gift interaction", "Publish to Nexus/ModDrop"],
  },
  {
    title: "Browser-Game Trainer Userscript",
    type: "game mod",
    difficulty: "intermediate",
    pitch: "A Tampermonkey userscript that adds a helper overlay to an open-source or simple browser game — auto-clicker logic, stats, or a hotkey panel.",
    stack: ["JavaScript", "Tampermonkey/Greasemonkey", "DOM + MutationObserver"],
    mvp: [
      "Inject an overlay panel into the page",
      "Read game state from the DOM",
      "One automation or info feature",
      "Toggle on/off cleanly",
    ],
    stretch: ["Persist settings across reloads", "Multiple modules", "Publish to Greasy Fork"],
  },
];

// ---------------------------------------------------------------------------
// 2. Combinatorial generator — remix parts into fresh, scoped ideas
// ---------------------------------------------------------------------------

// Each domain carries flavor + a pool of concrete MVP features and stretch goals
// so generated ideas stay buildable instead of vague.
const DOMAINS = [
  {
    name: "personal finance",
    features: ["track recurring expenses", "categorize transactions", "forecast next month", "set savings goals"],
    stretch: ["import a CSV bank export", "currency conversion", "budget alerts"],
  },
  {
    name: "reading & books",
    features: ["track a to-read list", "log finished books with ratings", "show reading stats", "set a yearly goal"],
    stretch: ["look up covers via an open API", "export to Goodreads format", "reading streaks"],
  },
  {
    name: "fitness & workouts",
    features: ["log workouts and sets", "track personal records", "show progress charts", "build routines"],
    stretch: ["rest timer", "exercise GIF library", "weekly volume summary"],
  },
  {
    name: "developer productivity",
    features: ["save reusable snippets", "search by tag", "syntax highlight", "quick-copy to clipboard"],
    stretch: ["VS Code export", "shareable read-only link", "keyboard-first navigation"],
  },
  {
    name: "language learning",
    features: ["spaced-repetition flashcards", "track due cards", "tag by topic", "show retention stats"],
    stretch: ["text-to-speech pronunciation", "import a word list", "daily review reminder"],
  },
  {
    name: "music & audio",
    features: ["build setlists or playlists", "tag by mood or key", "track practice time", "reorder by drag"],
    stretch: ["Web Audio metronome", "tempo tap", "export to a text format"],
  },
  {
    name: "tabletop & RPGs",
    features: ["roll dice with modifiers", "track initiative order", "store character sheets", "log session notes"],
    stretch: ["custom dice macros", "shareable encounter link", "random table generator"],
  },
  {
    name: "home & plants",
    features: ["schedule watering/care", "log what you did", "remind when due", "track each plant"],
    stretch: ["photo growth journal", "care-info lookup", "seasonal adjustments"],
  },
  {
    name: "travel planning",
    features: ["build a day-by-day itinerary", "track a packing list", "store bookings", "map the stops"],
    stretch: ["offline access (PWA)", "shared trip link", "budget per day"],
  },
  {
    name: "writing & journaling",
    features: ["daily entries", "tag and search", "word-count goals", "mood tracking"],
    stretch: ["markdown support", "export to a single file", "writing-streak heatmap"],
  },
];

// The artifact decides the *type* and the technical shape of the build.
const ARTIFACTS = [
  {
    noun: "tracker website",
    type: "website",
    stack: ["HTML/CSS/JS", "localStorage"],
    baseMvp: ["clean responsive layout", "persist data in the browser"],
  },
  {
    noun: "offline PWA",
    type: "app",
    stack: ["a JS framework (or vanilla)", "IndexedDB", "PWA manifest + service worker"],
    baseMvp: ["installable, works offline", "data persists between sessions"],
  },
  {
    noun: "CLI-style browser tool",
    type: "tool",
    stack: ["TypeScript", "a small command parser"],
    baseMvp: ["fast keyboard-driven UI", "does one job well"],
  },
  {
    noun: "dashboard",
    type: "website",
    stack: ["JS", "Canvas or an SVG chart", "localStorage"],
    baseMvp: ["at-a-glance summary cards", "at least one chart/visualization"],
  },
  {
    noun: "userscript overlay",
    type: "game mod",
    stack: ["JavaScript", "Tampermonkey", "DOM + MutationObserver"],
    baseMvp: ["inject an overlay into an existing page", "toggle on/off"],
  },
];

const TWISTS = [
  { label: "no backend — everything stays in the browser", mvp: "store all state locally, no server" },
  { label: "keyboard-first — usable without touching the mouse", mvp: "every action has a shortcut" },
  { label: "shareable via a link that encodes the state", mvp: "serialize state into the URL" },
  { label: "themeable with light/dark and an accent picker", mvp: "respect prefers-color-scheme + a theme toggle" },
  { label: "import/export the whole dataset as one JSON file", mvp: "a working backup & restore flow" },
  { label: "gamified with streaks, points, or achievements", mvp: "a visible progress/streak mechanic" },
];

function pick(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}
function sample(arr, n) {
  const copy = [...arr];
  const out = [];
  while (copy.length && out.length < n) {
    out.push(copy.splice(Math.floor(Math.random() * copy.length), 1)[0]);
  }
  return out;
}

// Build one combinatorial idea, optionally constrained to a type/difficulty.
function generateCombinatorialIdea({ type = null } = {}) {
  const candidates = type ? ARTIFACTS.filter((a) => a.type === type) : ARTIFACTS;
  const artifact = pick(candidates.length ? candidates : ARTIFACTS);
  const domain = pick(DOMAINS);
  const twist = pick(TWISTS);

  const title = `${cap(domain.name)} ${artifact.noun}`;
  const pitch = `A ${artifact.noun} for ${domain.name} — ${twist.label}.`;

  const mvp = [
    ...sample(domain.features, 3),
    ...artifact.baseMvp,
    twist.mvp,
  ];
  const stretch = sample(domain.stretch, 2).concat(
    "polish: empty states, errors, and a help screen"
  );

  // Difficulty is a rough function of how much plumbing the artifact needs.
  const difficulty =
    artifact.noun === "offline PWA" || artifact.noun === "userscript overlay"
      ? "intermediate"
      : "beginner";

  return {
    title,
    type: artifact.type,
    difficulty,
    pitch,
    stack: artifact.stack,
    mvp,
    stretch,
    generated: true,
  };
}

function cap(s) {
  return s.charAt(0).toUpperCase() + s.slice(1);
}

// Public surface used by app.js
const IdeaEngine = {
  TYPES,
  DIFFICULTIES,
  seeds: SEED_IDEAS,
  generateCombinatorial: generateCombinatorialIdea,
};
