// js/ui.js
//
// All DOM rendering and event wiring for the game. This file knows about
// HTML; js/engine.js never does. Game text and numbers come from
// content/scenes.js; game rules come from js/engine.js.

import {
  createInitialState,
  startTurn,
  applyChoice,
  evaluateEnding,
  diagnoseMeters,
  METER_KEYS,
  FACTION_KEYS,
} from "./engine.js";
import { buildChartSvg, CHART_SERIES } from "./chart.js";
import {
  scenes,
  epilogue,
  endings,
  meterMeta,
  hiddenMeterMeta,
  factionMeta,
  meterDiagnosisLabel,
  intro,
  ui as uiStrings,
  about,
  footer,
} from "../content/scenes.js";

const STORAGE_KEY = "warOfPosition.unlockedEndings";
const CHIP_ALLOWED_KEYS = new Set([...METER_KEYS, ...FACTION_KEYS]);

let state = null;

function qs(selector, root = document) {
  return root.querySelector(selector);
}

function el(tag, attrs = {}, children = []) {
  const node = document.createElement(tag);
  for (const [key, value] of Object.entries(attrs)) {
    if (key === "text") node.textContent = value;
    else if (key === "html") node.innerHTML = value;
    else if (key.startsWith("on") && typeof value === "function") {
      node.addEventListener(key.slice(2), value);
    } else {
      node.setAttribute(key, value);
    }
  }
  for (const child of children) {
    if (child) node.appendChild(child);
  }
  return node;
}

function showScreen(name) {
  document.querySelectorAll(".screen").forEach((screenEl) => {
    screenEl.classList.toggle("is-active", screenEl.id === `screen-${name}`);
  });
  window.scrollTo({ top: 0, behavior: "instant" in window ? "instant" : "auto" });
}

// ---------- localStorage endings tracker (wrapped so it never crashes) ----------

function loadUnlockedEndings() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveUnlockedEnding(endingId) {
  try {
    const current = loadUnlockedEndings();
    if (!current.includes(endingId)) {
      current.push(endingId);
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(current));
    }
    return current.includes(endingId) ? current : [...current, endingId];
  } catch {
    return loadUnlockedEndings();
  }
}

// ---------- Meters & factions ----------

function renderMeters(container) {
  container.innerHTML = "";
  const values = { street: state.meters.street, roots: state.meters.roots, unity: state.unity, consent: state.meters.consent };

  for (const key of ["street", "roots", "unity", "consent"]) {
    const meta = meterMeta[key];
    const value = values[key];
    const tooltipId = `tooltip-${key}`;

    const infoBtn = el("button", {
      class: "meter-info",
      type: "button",
      "aria-expanded": "false",
      "aria-controls": tooltipId,
      text: "i",
      onclick: (event) => {
        const tooltip = qs(`#${tooltipId}`);
        const isOpen = tooltip.classList.toggle("is-open");
        event.currentTarget.setAttribute("aria-expanded", String(isOpen));
      },
    });

    const meterEl = el("div", { class: "meter", "data-key": key }, [
      el("div", { class: "meter-head" }, [el("span", { text: meta.label }), infoBtn]),
      el("div", { class: "meter-bar" }, [el("div", { class: "meter-bar-fill", style: `width:${(value / 10) * 100}%` })]),
      el("div", { class: "meter-tooltip", id: tooltipId, role: "tooltip", text: meta.tooltip }),
    ]);

    container.appendChild(meterEl);
  }
}

function renderFactions(container) {
  const list = el("div", { class: "faction-list" });
  for (const key of FACTION_KEYS) {
    const value = state.factionTrust[key];
    list.appendChild(
      el("div", { class: "faction-row" }, [
        el("span", { text: factionMeta[key].label }),
        el("div", { class: "faction-bar" }, [el("div", { class: "faction-bar-fill", style: `width:${(value / 10) * 100}%` })]),
      ])
    );
  }
  container.innerHTML = "";
  container.appendChild(el("summary", { text: "Factions (tap to open)" }));
  container.appendChild(list);
}

function refreshStatus() {
  renderMeters(qs("#meters"));
  renderFactions(qs("#factions"));
}

// ---------- Choice chips ----------

function effectChips(choice) {
  const chips = [];
  for (const [key, delta] of Object.entries(choice.effects || {})) {
    if (!CHIP_ALLOWED_KEYS.has(key)) continue; // never reveal hidden meters mid-game
    const label = meterMeta[key]?.label || factionMeta[key]?.label || key;
    chips.push({ label, delta });
  }
  if (choice.wall) {
    chips.push({ label: "Public consent (new wall)", delta: choice.wall.permanent + choice.wall.temporary });
  }
  return chips;
}

function renderChipRow(container, chips) {
  container.innerHTML = "";
  for (const chip of chips) {
    const sign = chip.delta > 0 ? "+" : "";
    const cls = chip.delta > 0 ? "is-positive" : chip.delta < 0 ? "is-negative" : "";
    container.appendChild(el("span", { class: `chip ${cls}`.trim(), text: `${sign}${chip.delta} ${chip.label}` }));
  }
}

// ---------- Turn screen ----------

function renderTurn() {
  const scene = scenes[state.turnIndex];
  const { state: nextState, conditionalTexts } = startTurn(state, scene);
  state = nextState;

  refreshStatus();

  const turnBody = qs("#turn-body");
  turnBody.innerHTML = "";

  turnBody.appendChild(el("p", { class: "turn-date", text: scene.date }));
  turnBody.appendChild(el("h2", { class: "turn-title", text: scene.title }));

  let sceneText = scene.text;
  for (const extra of conditionalTexts) sceneText += ` ${extra}`;
  turnBody.appendChild(el("p", { class: "scene-text", text: sceneText }));

  const list = el("ul", { class: "choice-list" });
  for (const choice of scene.choices) {
    const label = choice.art ? "★ " + choice.label : choice.label;
    list.appendChild(
      el("li", {}, [
        el(
          "button",
          {
            class: "choice-btn",
            type: "button",
            onclick: () => selectChoice(scene, choice),
          },
          [el("span", { text: label })]
        ),
      ])
    );
  }
  turnBody.appendChild(list);
}

function selectChoice(scene, choice) {
  state = applyChoice(state, scene, choice);
  refreshStatus();

  const turnBody = qs("#turn-body");
  turnBody.innerHTML = "";
  turnBody.appendChild(el("p", { class: "turn-date", text: scene.date }));
  turnBody.appendChild(el("h2", { class: "turn-title", text: scene.title }));
  turnBody.appendChild(el("p", { class: "result-text", text: choice.result }));

  const chipRow = el("div", { class: "chip-row" });
  turnBody.appendChild(chipRow);
  renderChipRow(chipRow, effectChips(choice));

  turnBody.appendChild(
    el("button", {
      class: "btn",
      type: "button",
      text: state.turnIndex < scenes.length ? "Continue" : "Continue to the epilogue",
      onclick: advance,
    })
  );
}

function advance() {
  if (state.turnIndex < scenes.length) {
    renderTurn();
  } else {
    renderEpilogue();
  }
}

function renderEpilogue() {
  const turnBody = qs("#turn-body");
  turnBody.innerHTML = "";
  turnBody.appendChild(el("p", { class: "turn-date", text: epilogue.date }));
  turnBody.appendChild(el("h2", { class: "turn-title", text: epilogue.title }));
  turnBody.appendChild(el("p", { class: "scene-text", text: epilogue.text }));
  turnBody.appendChild(
    el("button", {
      class: "btn",
      type: "button",
      text: "See what happened to your movement",
      onclick: finishGame,
    })
  );
}

// ---------- Ending screen ----------

function diagnosisSentence() {
  const { strongest, weakest } = diagnoseMeters(state);
  const strongText = strongest.map((key) => meterDiagnosisLabel[key]).join(" and ");
  const weakText = weakest.map((key) => meterDiagnosisLabel[key]).join(" and ");
  return `Your revolution had ${strongText}, but it lacked ${weakText}.`;
}

function renderChart(container) {
  container.innerHTML = buildChartSvg(state.log);
  const legend = el("div", { class: "chart-legend" });
  for (const series of CHART_SERIES) {
    legend.appendChild(
      el("span", { class: "chart-legend-item" }, [
        el("span", { class: "chart-legend-swatch", style: `background:${series.color}` }),
        el("span", { text: series.label }),
      ])
    );
  }
  container.insertAdjacentElement("afterend", legend);
}

function renderHiddenReveal(container) {
  container.innerHTML = "";
  container.appendChild(el("p", { class: "hidden-reveal-note", text: uiStrings.hiddenReveal }));
  for (const key of Object.keys(hiddenMeterMeta)) {
    const meta = hiddenMeterMeta[key];
    container.appendChild(
      el("div", { class: "meter", "data-key": key }, [
        el("div", { class: "meter-head" }, [el("span", { text: `${meta.label}: ${state.hidden[key]} / 10` })]),
        el("div", { class: "meter-bar" }, [el("div", { class: "meter-bar-fill", style: `width:${(state.hidden[key] / 10) * 100}%` })]),
        el("p", { text: meta.tooltip }),
      ])
    );
  }
}

function renderPath(container) {
  container.innerHTML = "";
  for (const entry of state.path) {
    const scene = scenes.find((s) => s.id === entry.sceneId);
    container.appendChild(el("li", { text: `${scene.date} — ${scene.title}: ${entry.choiceLabel}` }));
  }
}

function renderEndingTracker(container, unlockedIds) {
  container.innerHTML = "";
  for (const [id, ending] of Object.entries(endings)) {
    const found = unlockedIds.includes(id);
    container.appendChild(
      el("div", { class: `ending-tracker-item${found ? " is-found" : ""}` }, [
        el("span", { text: found ? `${uiStrings.unlockedEnding}: ${ending.title}` : `${uiStrings.lockedEnding}: ???` }),
      ])
    );
  }
}

function finishGame() {
  const endingId = evaluateEnding(state);
  const ending = endings[endingId];
  const unlockedIds = saveUnlockedEnding(endingId);

  qs("#ending-title").textContent = ending.title;
  qs("#ending-diagnosis").textContent = diagnosisSentence();
  qs("#ending-text").textContent = ending.text;
  qs("#ending-gramsci-ref").textContent = ending.gramsciRef;

  renderChart(qs("#ending-chart"));
  renderHiddenReveal(qs("#ending-hidden"));
  renderPath(qs("#ending-path"));
  renderEndingTracker(qs("#ending-tracker"), unlockedIds);

  showScreen("ending");
}

// ---------- Intro screen ----------

function renderIntro() {
  const container = qs("#intro-paragraphs");
  container.innerHTML = "";
  for (const paragraph of intro.paragraphs) {
    container.appendChild(el("p", { text: paragraph }));
  }
  qs("#intro-start-btn").textContent = intro.startButtonLabel;
}

function startGame() {
  state = createInitialState();
  showScreen("game");
  renderTurn();
}

// ---------- About page (rendered only when about.html includes this module) ----------

function renderAboutPage() {
  const root = qs("#about-root");
  if (!root) return;

  root.appendChild(el("h1", { text: about.title }));
  root.appendChild(el("p", { text: about.intro }));

  for (const concept of about.concepts) {
    const heading = el("h2", { text: concept.term });
    root.appendChild(el("div", { class: "concept" }, [heading, el("p", { text: concept.text })]));
  }
}

// ---------- Boot ----------

export function initApp() {
  const footerEl = qs("#site-footer-text");
  if (footerEl) footerEl.textContent = footer;

  if (qs("#screen-intro")) {
    renderIntro();
    qs("#intro-start-btn").addEventListener("click", startGame);
    qs("#ending-play-again-btn")?.addEventListener("click", () => {
      showScreen("intro");
    });
  }
  renderAboutPage();
}

document.addEventListener("DOMContentLoaded", initApp);
