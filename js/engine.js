// js/engine.js
//
// Pure game logic for "War of Position: Cairo 2011-2013."
// No DOM access anywhere in this file. That is deliberate: tools/simulate.js
// imports this module directly in Node to run balance simulations, and
// js/ui.js imports it in the browser to run the real game. Both get the
// exact same rules.
//
// State shape (all state objects are treated as immutable: every function
// below returns a NEW state object instead of mutating the one it was given):
//
// {
//   turnIndex: 0..14,            // index into content.scenes
//   meters: { street, roots, consent },   // visible meters, 0-10
//   unity: 0-10,                 // derived, see computeUnity()
//   hidden: { armyConsent, armyCoercion }, // 0-10, hidden until the ending
//   factionTrust: { workers, youth, brotherhood, liberals, ultras, couch }, // 0-10
//   flags: { [flagName]: true },
//   walls: [{ id, turnCreated, permanent, temporary, whitewashed, repainted }],
//   path: [{ sceneId, choiceId, choiceLabel }],      // one entry per turn played
//   log: [{ turnIndex, meters, unity, hidden, factionTrust }],  // snapshot history, for the chart
//   notices: [string],           // transient notices for the turn about to be shown
//   endingId: string | null,
// }

export const METER_KEYS = ["street", "roots", "consent"];
export const FACTION_KEYS = ["workers", "youth", "brotherhood", "liberals", "ultras", "couch"];
export const HIDDEN_KEYS = ["armyConsent", "armyCoercion"];
export const VISIBLE_METER_KEYS = ["street", "roots", "unity", "consent"];

const INITIAL_FACTION_TRUST = { workers: 4, youth: 7, brotherhood: 4, liberals: 5, ultras: 4, couch: 3 };
const INITIAL_METERS = { street: 3, roots: 2, consent: 3 };
const INITIAL_HIDDEN = { armyConsent: 7, armyCoercion: 3 };

export function clamp(value, min = 0, max = 10) {
  return Math.max(min, Math.min(max, Math.round(value)));
}

// unity = clamp(round(mean(factionTrust) - 0.5 * (max(factionTrust) - min(factionTrust))), 0, 10)
// Keeping everyone moderately happy beats making one faction very happy.
export function computeUnity(factionTrust) {
  const values = FACTION_KEYS.map((key) => factionTrust[key]);
  const mean = values.reduce((sum, value) => sum + value, 0) / values.length;
  const spread = Math.max(...values) - Math.min(...values);
  return clamp(mean - 0.5 * spread);
}

export function createInitialState() {
  const factionTrust = { ...INITIAL_FACTION_TRUST };
  return {
    turnIndex: 0,
    meters: { ...INITIAL_METERS },
    unity: computeUnity(factionTrust),
    unityModifier: 0, // direct, one-off nudges to unity (e.g. "feeling betrayed") on top of the faction-trust formula
    hidden: { ...INITIAL_HIDDEN },
    factionTrust,
    flags: {},
    walls: [],
    path: [],
    log: [],
    notices: [],
    endingId: null,
  };
}

function clampMeters(meters) {
  const result = {};
  for (const key of METER_KEYS) result[key] = clamp(meters[key]);
  return result;
}

function clampFactionTrust(factionTrust) {
  const result = {};
  for (const key of FACTION_KEYS) result[key] = clamp(factionTrust[key]);
  return result;
}

function clampHidden(hidden) {
  const result = {};
  for (const key of HIDDEN_KEYS) result[key] = clamp(hidden[key]);
  return result;
}

// effects is a flat object that may contain any meter key, faction key,
// hidden key, or "unity" directly, e.g. { street: -2, armyConsent: 2, couch: 2 }.
// "unity" is derived from faction trust (see computeUnity), so a direct
// unity delta is stored as a separate modifier added on top of that formula
// instead of overwriting it — this is how "you feel betrayed, unity -1"
// delayed consequences work without fighting the derived-value model.
// Unknown keys are ignored defensively rather than throwing, since content
// is hand-edited.
export function applyEffects(state, effects = {}) {
  if (!effects || Object.keys(effects).length === 0) return state;

  const meters = { ...state.meters };
  const factionTrust = { ...state.factionTrust };
  const hidden = { ...state.hidden };
  let unityModifier = state.unityModifier;

  for (const [key, delta] of Object.entries(effects)) {
    if (key === "unity") unityModifier += delta;
    else if (key in meters) meters[key] += delta;
    else if (key in factionTrust) factionTrust[key] += delta;
    else if (key in hidden) hidden[key] += delta;
  }

  const clampedFactionTrust = clampFactionTrust(factionTrust);

  return {
    ...state,
    meters: clampMeters(meters),
    factionTrust: clampedFactionTrust,
    unityModifier,
    unity: clamp(computeUnity(clampedFactionTrust) + unityModifier),
    hidden: clampHidden(hidden),
  };
}

export function setFlags(state, flagNames = []) {
  if (!flagNames || flagNames.length === 0) return state;
  const flags = { ...state.flags };
  for (const name of flagNames) flags[name] = true;
  return { ...state, flags };
}

// "The state is hegemony protected by the armour of coercion": as the old
// order's consent falls, it leans harder on force. Runs every turn, after
// effects are applied.
export function applyCoercionRule(state) {
  if (state.hidden.armyConsent < 5) {
    return { ...state, hidden: clampHidden({ ...state.hidden, armyCoercion: state.hidden.armyCoercion + 1 }) };
  }
  return state;
}

export function createWall(state, { turnIndex, permanent = 1, temporary = 0 }) {
  const wall = {
    id: `wall-t${turnIndex + 1}-${state.walls.length}`,
    turnCreated: turnIndex,
    permanent,
    temporary,
    whitewashed: false,
    repainted: false,
  };
  return {
    ...applyEffects(state, { consent: permanent + temporary }),
    walls: [...state.walls, wall],
  };
}

// Run at the start of every turn after the first. If roots is low and the
// state still has the will/means to use force, older walls get painted
// over and their temporary consent bump is lost. If roots is high enough,
// the player's network repaints the wall instead: it survives for free.
export function checkWallWhitewash(state) {
  let nextState = state;
  const notices = [];

  for (const wall of state.walls) {
    if (wall.whitewashed) continue;
    const roots = nextState.meters.roots;
    const coercion = nextState.hidden.armyCoercion;
    if (roots < 4 && coercion >= 4) {
      nextState = {
        ...applyEffects(nextState, { consent: -wall.temporary }),
        walls: nextState.walls.map((w) => (w.id === wall.id ? { ...w, whitewashed: true } : w)),
      };
      notices.push({ type: "whitewashed", wallId: wall.id });
    } else if (roots >= 4) {
      nextState = {
        ...nextState,
        walls: nextState.walls.map((w) => (w.id === wall.id ? { ...w, repainted: true } : w)),
      };
      notices.push({ type: "repainted", wallId: wall.id });
    }
  }

  return { state: nextState, notices };
}

function flagConditionMet(condition, flags) {
  if (!condition) return true;
  if (condition.flag) return !!flags[condition.flag];
  if (condition.notFlag) return !flags[condition.notFlag];
  return true;
}

// Extra scene text (if any) that should be appended because of flags set by
// earlier choices, e.g. turn 7 reminding a trusted_army player that the
// military trials feel like a betrayal.
export function resolveConditionalText(scene, flags) {
  if (!scene.conditionalText) return [];
  return scene.conditionalText.filter((entry) => flagConditionMet(entry.if, flags)).map((entry) => entry.text);
}

function resolveConditionalEffects(scene, flags) {
  if (!scene.conditionalEffects) return [];
  return scene.conditionalEffects.filter((entry) => flagConditionMet(entry.if, flags));
}

// Step 1 of the turn loop: run before the scene is shown. Applies wall
// whitewash checks and any delayed consequences flagged by earlier turns.
export function startTurn(state, scene) {
  const { state: afterWalls, notices: wallNotices } = checkWallWhitewash(state);

  const conditional = resolveConditionalEffects(scene, afterWalls.flags);
  let nextState = afterWalls;
  for (const entry of conditional) {
    nextState = applyEffects(nextState, entry.effects);
  }

  const conditionalTexts = resolveConditionalText(scene, nextState.flags);

  return {
    state: { ...nextState, notices: wallNotices },
    conditionalTexts,
  };
}

// Step 4 of the turn loop: apply a chosen choice's effects, set its flags,
// create a wall if it is an art action, recompute unity, apply coercion.
export function applyChoice(state, scene, choice) {
  let nextState = applyEffects(state, choice.effects);
  nextState = setFlags(nextState, choice.setFlags);

  if (choice.wall) {
    nextState = createWall(nextState, { turnIndex: state.turnIndex, ...choice.wall });
  }

  nextState = applyCoercionRule(nextState);

  const logEntry = {
    turnIndex: state.turnIndex,
    meters: nextState.meters,
    unity: nextState.unity,
    hidden: nextState.hidden,
    factionTrust: nextState.factionTrust,
  };

  return {
    ...nextState,
    turnIndex: state.turnIndex + 1,
    path: [...state.path, { sceneId: scene.id, choiceId: choice.id, choiceLabel: choice.label }],
    log: [...state.log, logEntry],
  };
}

// Endings are checked in this exact order; the first match wins.
export function evaluateEnding(state) {
  const { meters, unity, hidden, factionTrust, flags } = state;

  if (
    meters.roots >= 7 &&
    unity >= 2 &&
    meters.consent >= 6 &&
    flags.unions_built &&
    (flags.committees_built || flags.media_collective) &&
    !flags.cheered_july3
  ) {
    return "seeds";
  }

  if (flags.backed_morsi && !flags.opposed_decree && factionTrust.brotherhood >= 7) {
    return "tied_to_brotherhood";
  }

  if (meters.street >= 6 && meters.roots <= 3) {
    return "crushed";
  }

  if (flags.cheered_july3 || hidden.armyConsent >= 6) {
    return "caesarism";
  }

  if (flags.trusted_army && meters.street <= 3) {
    return "absorbed";
  }

  return "scattered";
}

// "Your revolution had ___ but lacked ___": rank the 4 visible meters and
// hand back the top two and bottom two labels for the ending's diagnosis line.
export function diagnoseMeters(state) {
  const values = {
    street: state.meters.street,
    roots: state.meters.roots,
    unity: state.unity,
    consent: state.meters.consent,
  };
  const ranked = VISIBLE_METER_KEYS.slice().sort((a, b) => values[b] - values[a]);
  return {
    strongest: [ranked[0], ranked[1]],
    weakest: [ranked[3], ranked[2]],
    values,
  };
}
