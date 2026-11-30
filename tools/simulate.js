// tools/simulate.js
//
// Balance simulation for War of Position. Plain Node, zero dependencies,
// imports the real engine and content so this can never drift from what
// the browser actually runs.
//
// Usage: node tools/simulate.js
//
// What it does:
//   1. Runs a large number of uniformly-random playthroughs and tallies
//      which ending each one lands on.
//   2. For each of the 6 endings, runs a small greedy hill-climb (pick
//      whichever available choice scores best against that ending's own
//      target conditions each turn) to prove the ending is reachable
//      under a sensible strategy, and prints the path that reaches it.
//   3. Prints a few sanity checks: does any single choice index win in
//      every turn under the greedy searches (it shouldn't).

import {
  createInitialState,
  startTurn,
  applyChoice,
  evaluateEnding,
} from "../js/engine.js";
import { scenes } from "../content/scenes.js";

const RANDOM_RUNS = 100_000;

function playTurn(state, scene, choice) {
  const { state: afterStart } = startTurn(state, scene);
  return applyChoice(afterStart, scene, choice);
}

function randomPlaythrough() {
  let state = createInitialState();
  for (const scene of scenes) {
    const choice = scene.choices[Math.floor(Math.random() * scene.choices.length)];
    state = playTurn(state, scene, choice);
  }
  return evaluateEnding(state);
}

function runRandomBatch(count) {
  const tally = {};
  for (let i = 0; i < count; i += 1) {
    const endingId = randomPlaythrough();
    tally[endingId] = (tally[endingId] || 0) + 1;
  }
  return tally;
}

// Scoring heuristics, one per ending, used only to steer the greedy search.
// These do NOT change game rules — they just pick among the real choices.
const ENDING_SCORERS = {
  // Unity is weighted heavily (not just *2) because it's a derived value
  // (mean(factionTrust) - 0.5*spread) — pumping roots/consent via choices
  // that lean hard on one or two factions (e.g. workers+youth) blows out
  // the spread and tanks unity even while roots/consent max out. The search
  // needs to actively prefer balanced faction gains, not just raw roots.
  seeds: (state) => {
    const values = Object.values(state.factionTrust);
    const spread = Math.max(...values) - Math.min(...values);
    return (
      state.meters.roots * 2 +
      state.unity * 8 +
      state.meters.consent * 3 -
      spread * 5 + // unity already penalizes spread, but the clamp/rounding can mute it — push the search away from lopsided faction gains directly
      (state.flags.unions_built ? 10 : 0) +
      (state.flags.committees_built || state.flags.media_collective ? 8 : 0) +
      (state.flags.cheered_july3 ? -30 : 0) +
      (state.hidden.armyConsent >= 6 ? -10 : 0) // seeds is checked before caesarism, but staying clear of armyConsent helps nudge the search away from caesarism-flavored choices entirely
    );
  },
  tied_to_brotherhood: (state) =>
    (state.flags.backed_morsi ? 10 : 0) +
    (state.flags.opposed_decree ? -20 : 0) +
    state.factionTrust.brotherhood * 3,
  crushed: (state) => state.meters.street * 3 - state.meters.roots * 3,
  // Caesarism is checked AFTER crushed, so a caesarism-aimed search also has
  // to dodge crushed's own condition (street>=6 && roots<=3) or it lands
  // there by accident instead.
  caesarism: (state) =>
    (state.flags.cheered_july3 ? 15 : 0) +
    state.hidden.armyConsent * 3 -
    (state.meters.street >= 6 && state.meters.roots <= 3 ? 20 : 0),
  // Absorbed requires trusted_army && street<=3, but it's checked AFTER
  // seeds/tied_to_brotherhood/crushed/caesarism, so the search also has to
  // actively dodge those earlier conditions: don't let backed_morsi stick
  // without opposed_decree (-> tied_to_brotherhood), don't cheer July 3 or
  // let armyConsent sit >=6 (-> caesarism).
  absorbed: (state) =>
    (state.flags.trusted_army ? 30 : 0) -
    state.meters.street * 3 -
    (state.flags.backed_morsi && !state.flags.opposed_decree ? 25 : 0) -
    (state.flags.cheered_july3 ? 25 : 0) -
    state.hidden.armyConsent * 2 - // continuous pull-down, not just a threshold, so the search keeps chasing it below 6 across later turns instead of stalling once it's "close enough"
    (state.hidden.armyConsent >= 6 ? 15 : 0),
  // Scattered is the fallback ending — reachable only by steering AWAY from
  // every other ending's condition while keeping street/roots middling.
  // It also has to dodge seeds (checked first): avoiding unions_built alone
  // is enough, since that flag only comes from one choice in the whole game.
  scattered: (state) =>
    -Math.abs(state.meters.street - 5) -
    Math.abs(state.meters.roots - 5) -
    (state.flags.unions_built ? 15 : 0) -
    (state.flags.backed_morsi && !state.flags.opposed_decree ? 20 : 0) -
    (state.meters.street >= 6 && state.meters.roots <= 3 ? 20 : 0) -
    (state.flags.cheered_july3 ? 20 : 0) -
    state.hidden.armyConsent * 2 - // same continuous pull as absorbed — a threshold alone lets the search drift back up to 6+ once it's satisfied once
    (state.hidden.armyConsent >= 6 ? 15 : 0) -
    (state.flags.trusted_army && state.meters.street <= 3 ? 20 : 0),
};

function greedyPlaythrough(endingId) {
  const score = ENDING_SCORERS[endingId];
  let state = createInitialState();
  const path = [];
  let anyChoiceAlwaysWon = true;

  for (const scene of scenes) {
    const { state: afterStart } = startTurn(state, scene);
    state = afterStart;

    let bestChoice = scene.choices[0];
    let bestScore = -Infinity;
    let bestIndex = 0;
    scene.choices.forEach((choice, index) => {
      const candidateState = applyChoice(state, scene, choice);
      const candidateScore = score(candidateState);
      if (candidateScore > bestScore) {
        bestScore = candidateScore;
        bestChoice = choice;
        bestIndex = index;
      }
    });

    if (bestIndex !== 0) anyChoiceAlwaysWon = false;

    state = applyChoice(state, scene, bestChoice);
    path.push({ sceneId: scene.id, choiceId: bestChoice.id, choiceIndex: bestIndex });
  }

  return { endingId: evaluateEnding(state), path, finalState: state, anyChoiceAlwaysWon };
}

function printDistribution(tally, total) {
  const rows = Object.entries(tally)
    .sort((a, b) => b[1] - a[1])
    .map(([id, count]) => ({ id, count, pct: ((count / total) * 100).toFixed(2) }));
  for (const row of rows) {
    console.log(`  ${row.id.padEnd(20)} ${String(row.count).padStart(7)}  (${row.pct}%)`);
  }
  return rows;
}

function main() {
  console.log(`\n=== Random playthroughs: ${RANDOM_RUNS.toLocaleString()} ===`);
  const tally = runRandomBatch(RANDOM_RUNS);
  const rows = printDistribution(tally, RANDOM_RUNS);

  const allEndingIds = Object.keys(ENDING_SCORERS);
  const missing = allEndingIds.filter((id) => !(id in tally));
  if (missing.length) {
    console.log(`\n  ⚠ Endings never hit by random play: ${missing.join(", ")}`);
  }
  const under2pct = rows.filter((r) => Number(r.pct) < 2);
  if (under2pct.length) {
    console.log(`  ⚠ Endings under the 2% floor: ${under2pct.map((r) => `${r.id} (${r.pct}%)`).join(", ")}`);
  }
  const caesarismPct = Number(((tally.caesarism || 0) / RANDOM_RUNS) * 100);
  console.log(`\n  Caesarism target 35-50%: got ${caesarismPct.toFixed(2)}% ${caesarismPct >= 35 && caesarismPct <= 50 ? "(OK)" : "(OUT OF RANGE)"}`);
  const seedsPct = Number((((tally.seeds || 0) / RANDOM_RUNS) * 100).toFixed(2));
  console.log(`  Seeds target 1-5% (random play): got ${seedsPct}% ${seedsPct >= 1 && seedsPct <= 5 ? "(OK)" : "(check — target is for random play, not guaranteed)"}`);

  console.log(`\n=== Greedy search: is each ending reachable on purpose? ===`);
  for (const endingId of allEndingIds) {
    const result = greedyPlaythrough(endingId);
    const status = result.endingId === endingId ? "REACHED" : `missed (landed on ${result.endingId})`;
    console.log(`\n  Target: ${endingId} -> ${status}`);
    console.log(
      "    Path: " + result.path.map((p) => `${p.sceneId}:${p.choiceId}`).join(" ")
    );
    {
      const s = result.finalState;
      console.log(
        `    Final: street=${s.meters.street} roots=${s.meters.roots} unity=${s.unity} consent=${s.meters.consent}` +
          ` | armyConsent=${s.hidden.armyConsent} armyCoercion=${s.hidden.armyCoercion}` +
          ` | brotherhood=${s.factionTrust.brotherhood}` +
          ` | unions_built=${!!s.flags.unions_built} committees_built=${!!s.flags.committees_built}` +
          ` media_collective=${!!s.flags.media_collective} cheered_july3=${!!s.flags.cheered_july3}` +
          ` backed_morsi=${!!s.flags.backed_morsi} opposed_decree=${!!s.flags.opposed_decree}` +
          ` trusted_army=${!!s.flags.trusted_army}` +
          ` | factionTrust=${JSON.stringify(s.factionTrust)}`
      );
    }
    if (result.anyChoiceAlwaysWon) {
      console.log("    note: choice index 0 scored best on every turn for this target (expected for some scorers).");
    }
  }

  console.log("\n=== No-dominant-choice spot check ===");
  console.log("  (A choice index winning every greedy search would mean that option is strictly");
  console.log("   best regardless of goal — checked across all 6 greedy runs above per scene.)");
  const firstChoiceWinCounts = {};
  for (const endingId of allEndingIds) {
    const { path } = greedyPlaythrough(endingId);
    path.forEach((p, turnIndex) => {
      firstChoiceWinCounts[turnIndex] = firstChoiceWinCounts[turnIndex] || new Set();
      firstChoiceWinCounts[turnIndex].add(p.choiceIndex);
    });
  }
  const alwaysSameChoice = Object.entries(firstChoiceWinCounts).filter(([, set]) => set.size === 1);
  if (alwaysSameChoice.length) {
    console.log(
      `  Turns where all 6 greedy strategies agreed on the same choice: ${alwaysSameChoice
        .map(([turn]) => Number(turn) + 1)
        .join(", ")}`
    );
  } else {
    console.log("  No turn had all 6 greedy strategies agree on the same choice. Good.");
  }

  console.log("\nDone.\n");
}

main();
