// app.js — wires the UI to the offline IdeaEngine and the optional Claude AI button.

const $ = (sel) => document.querySelector(sel);

const els = {
  type: $("#filter-type"),
  difficulty: $("#filter-difficulty"),
  generate: $("#generate"),
  aiGenerate: $("#ai-generate"),
  card: $("#card"),
  saved: $("#saved-list"),
  status: $("#status"),
  // modal
  modal: $("#ai-modal"),
  apiKey: $("#api-key"),
  remember: $("#remember-key"),
  modalGo: $("#modal-go"),
  modalCancel: $("#modal-cancel"),
};

const KEY_STORE = "idea-gen.apiKey";
const SAVED_STORE = "idea-gen.saved";

let current = null; // the idea currently on screen

// ---------------------------------------------------------------------------
// Offline generation
// ---------------------------------------------------------------------------

// Returns a random idea matching the active filters. Prefers a curated seed,
// falls back to combinatorial generation (and uses it ~40% of the time anyway
// so the stream feels endless).
function nextOfflineIdea() {
  const type = els.type.value || null;
  const difficulty = els.difficulty.value || null;

  const matchingSeeds = IdeaEngine.seeds.filter(
    (s) => (!type || s.type === type) && (!difficulty || s.difficulty === difficulty)
  );

  const useSeed = matchingSeeds.length && Math.random() > 0.4;
  if (useSeed) {
    let pick = matchingSeeds[Math.floor(Math.random() * matchingSeeds.length)];
    // avoid repeating the same idea twice in a row when possible
    if (matchingSeeds.length > 1 && current && pick.title === current.title) {
      pick = matchingSeeds[(matchingSeeds.indexOf(pick) + 1) % matchingSeeds.length];
    }
    return pick;
  }

  // Combinatorial. It can't honor an arbitrary difficulty filter precisely, so
  // if difficulty is constrained and seeds exist, prefer the seed pool.
  if (difficulty && matchingSeeds.length) {
    return matchingSeeds[Math.floor(Math.random() * matchingSeeds.length)];
  }
  return IdeaEngine.generateCombinatorial({ type });
}

// ---------------------------------------------------------------------------
// Rendering
// ---------------------------------------------------------------------------

function escapeHtml(s) {
  return String(s).replace(/[&<>"']/g, (c) => (
    { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]
  ));
}

function renderIdea(idea) {
  current = idea;
  const li = (items) => items.map((i) => `<li>${escapeHtml(i)}</li>`).join("");
  const chips = (idea.stack || []).map((s) => `<span class="chip">${escapeHtml(s)}</span>`).join("");

  els.card.innerHTML = `
    <div class="card-tags">
      <span class="tag type">${escapeHtml(idea.type)}</span>
      <span class="tag diff-${escapeHtml(idea.difficulty)}">${escapeHtml(idea.difficulty)}</span>
      ${idea.ai ? '<span class="tag ai">AI-generated</span>' : ""}
    </div>
    <h2>${escapeHtml(idea.title)}</h2>
    <p class="pitch">${escapeHtml(idea.pitch)}</p>

    <div class="section-label">stack</div>
    <div class="stack-row">${chips}</div>

    <div class="section-label">MVP — build this first</div>
    <ul class="checklist">${li(idea.mvp || [])}</ul>

    <div class="section-label">stretch goals</div>
    <ul class="checklist stretch">${li(idea.stretch || [])}</ul>

    <div class="card-actions">
      <button class="ghost" id="save-idea">★ Save</button>
      <button class="ghost" id="copy-idea">Copy as text</button>
    </div>
  `;

  $("#save-idea").addEventListener("click", () => saveIdea(idea));
  $("#copy-idea").addEventListener("click", () => copyIdea(idea));
}

function ideaToText(idea) {
  const lines = [
    idea.title,
    `${idea.type} · ${idea.difficulty}${idea.ai ? " · AI-generated" : ""}`,
    "",
    idea.pitch,
    "",
    `Stack: ${(idea.stack || []).join(", ")}`,
    "",
    "MVP:",
    ...(idea.mvp || []).map((m) => `  - ${m}`),
    "",
    "Stretch goals:",
    ...(idea.stretch || []).map((s) => `  - ${s}`),
  ];
  return lines.join("\n");
}

async function copyIdea(idea) {
  try {
    await navigator.clipboard.writeText(ideaToText(idea));
    setStatus("Copied to clipboard.", "");
  } catch {
    setStatus("Couldn't access clipboard.", "err");
  }
}

function setStatus(msg, cls) {
  els.status.textContent = msg;
  els.status.className = "status" + (cls ? " " + cls : "");
}

// ---------------------------------------------------------------------------
// Saved favorites (localStorage)
// ---------------------------------------------------------------------------

function getSaved() {
  try { return JSON.parse(localStorage.getItem(SAVED_STORE) || "[]"); }
  catch { return []; }
}
function setSaved(list) {
  localStorage.setItem(SAVED_STORE, JSON.stringify(list));
}

function saveIdea(idea) {
  const list = getSaved();
  if (list.some((i) => i.title === idea.title && i.pitch === idea.pitch)) {
    setStatus("Already saved.", "");
    return;
  }
  list.unshift(idea);
  setSaved(list);
  renderSaved();
  setStatus("Saved.", "");
}

function removeSaved(idx) {
  const list = getSaved();
  list.splice(idx, 1);
  setSaved(list);
  renderSaved();
}

function renderSaved() {
  const list = getSaved();
  if (!list.length) {
    els.saved.innerHTML = '<p class="empty">Nothing saved yet — hit ★ Save on an idea you like.</p>';
    return;
  }
  els.saved.innerHTML = list.map((idea, i) => `
    <div class="saved-item">
      <span class="s-title" data-idx="${i}">${escapeHtml(idea.title)}</span>
      <span class="s-type">${escapeHtml(idea.type)}</span>
      <button data-remove="${i}" title="Remove">✕</button>
    </div>
  `).join("");

  els.saved.querySelectorAll(".s-title").forEach((el) =>
    el.addEventListener("click", () => renderIdea(list[+el.dataset.idx]))
  );
  els.saved.querySelectorAll("[data-remove]").forEach((el) =>
    el.addEventListener("click", () => removeSaved(+el.dataset.remove))
  );
}

// ---------------------------------------------------------------------------
// AI generation via the Claude API (optional, needs a key)
// ---------------------------------------------------------------------------

function openModal() {
  els.apiKey.value = localStorage.getItem(KEY_STORE) || "";
  els.remember.checked = !!localStorage.getItem(KEY_STORE);
  els.modal.classList.add("open");
  els.apiKey.focus();
}
function closeModal() {
  els.modal.classList.remove("open");
}

async function runAIGeneration() {
  const apiKey = els.apiKey.value.trim();
  if (!apiKey) { els.apiKey.focus(); return; }

  if (els.remember.checked) localStorage.setItem(KEY_STORE, apiKey);
  else localStorage.removeItem(KEY_STORE);

  closeModal();
  setStatus("Asking Claude for a fresh idea…", "busy");
  els.aiGenerate.disabled = true;

  const type = els.type.value || "any kind";
  const difficulty = els.difficulty.value || "any";

  const prompt = `Invent ONE original coding project idea for a developer to build.
Constraints: type = "${type}" (one of website, tool, app, game mod, or "any kind"); difficulty = "${difficulty}".
It must be concrete and buildable by one person. Avoid generic clones.

Respond with ONLY a JSON object (no markdown, no prose) of this exact shape:
{
  "title": "short punchy name",
  "type": "website" | "tool" | "app" | "game mod",
  "difficulty": "beginner" | "intermediate" | "advanced",
  "pitch": "1-2 sentence description of what it is and why it's interesting",
  "stack": ["suggested", "technologies"],
  "mvp": ["4-5 concrete first features to build"],
  "stretch": ["2-3 ambitious follow-ups"]
}`;

  try {
    const res = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "content-type": "application/json",
        "x-api-key": apiKey,
        "anthropic-version": "2023-06-01",
        // Required for calling the API directly from a browser (opts in to CORS).
        "anthropic-dangerous-direct-browser-access": "true",
      },
      body: JSON.stringify({
        model: "claude-opus-4-8",
        max_tokens: 1024,
        messages: [{ role: "user", content: prompt }],
      }),
    });

    if (!res.ok) {
      let detail = `HTTP ${res.status}`;
      try {
        const err = await res.json();
        if (err?.error?.message) detail = err.error.message;
      } catch { /* keep status code */ }
      throw new Error(detail);
    }

    const data = await res.json();
    const text = (data.content || [])
      .filter((b) => b.type === "text")
      .map((b) => b.text)
      .join("");

    const idea = parseIdeaJSON(text);
    idea.ai = true;
    renderIdea(idea);
    setStatus("Fresh from Claude.", "");
  } catch (e) {
    setStatus("AI generation failed: " + e.message, "err");
  } finally {
    els.aiGenerate.disabled = false;
  }
}

// Pull a JSON object out of the model's reply, tolerating stray text/fencing.
function parseIdeaJSON(text) {
  let raw = text.trim();
  const fence = raw.match(/```(?:json)?\s*([\s\S]*?)```/);
  if (fence) raw = fence[1].trim();
  const start = raw.indexOf("{");
  const end = raw.lastIndexOf("}");
  if (start !== -1 && end !== -1) raw = raw.slice(start, end + 1);

  const obj = JSON.parse(raw);
  return {
    title: obj.title || "Untitled idea",
    type: obj.type || "tool",
    difficulty: obj.difficulty || "intermediate",
    pitch: obj.pitch || "",
    stack: Array.isArray(obj.stack) ? obj.stack : [],
    mvp: Array.isArray(obj.mvp) ? obj.mvp : [],
    stretch: Array.isArray(obj.stretch) ? obj.stretch : [],
  };
}

// ---------------------------------------------------------------------------
// Wire up
// ---------------------------------------------------------------------------

els.generate.addEventListener("click", () => {
  setStatus("", "");
  renderIdea(nextOfflineIdea());
});
els.aiGenerate.addEventListener("click", openModal);
els.modalGo.addEventListener("click", runAIGeneration);
els.modalCancel.addEventListener("click", closeModal);
els.apiKey.addEventListener("keydown", (e) => { if (e.key === "Enter") runAIGeneration(); });
els.modal.addEventListener("click", (e) => { if (e.target === els.modal) closeModal(); });
document.addEventListener("keydown", (e) => { if (e.key === "Escape") closeModal(); });

// First paint
renderIdea(nextOfflineIdea());
renderSaved();
