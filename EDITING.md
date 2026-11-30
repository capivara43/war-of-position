# Editing this game

Everything you'd want to change lives in **one file**: `content/scenes.js`. You never need to touch `js/engine.js`, `js/ui.js`, or `js/chart.js` to edit text or numbers. After editing, just `git add`, `git commit`, `git push` — GitHub Pages rebuilds automatically within a minute or two (no build step to run).

Open `content/scenes.js` in any text editor. It's plain JavaScript with comments, not JSON, so you can leave notes in it.

## Changing a word or sentence

Find the scene by its date or title (use your editor's search), then edit the text inside the quotes. Example — turn 1's scene text:

```js
{
  id: "t01",
  date: "January 25, 2011",
  title: "Police Day",
  text: "You've spent weeks on this with your friends...",   // <- edit this
  ...
```

Same for any `result:` text inside a choice, any ending's `text:`, the `about.concepts` blurbs, or the `intro.paragraphs` array.

**Watch out for quotes inside quotes.** If your new sentence needs a double quote mark (like a chant in quotation marks), either use a single `'...'` wrapper for that string, or escape it with a backslash: `"The army and the people are \"one hand.\""`. If you're not sure, get a second pair of eyes on the edit instead of hand-editing — it's a two-second fix but an easy typo to introduce.

## Changing a choice's label

Each choice has a short `label` (keep it under ~12 words, and don't put numbers in it — the player shouldn't see effect numbers before picking):

```js
{
  id: "a",
  label: "Call people out through Facebook only.",   // <- edit this
  effects: { street: 2, youth: 1 },
  result: "...",
},
```

## Changing a number (meter effect)

Every choice has an `effects` object. Keys are meter/faction/hidden names, values are how much that meter changes (can be negative). Valid keys: `street`, `roots`, `consent` (visible meters), `unity` (derived — see note below), `workers`, `youth`, `brotherhood`, `liberals`, `ultras`, `couch` (factions), `armyConsent`, `armyCoercion` (hidden meters).

```js
effects: { street: 2, youth: 1 },   // street +2, revolutionary youth faction +1
```

All meters clamp automatically to 0-10, so you can't overshoot by hand-editing a number too high.

**`unity` is special.** It's normally *derived* from the 6 factions' trust (see `computeUnity` in `js/engine.js`) — you generally shouldn't set it directly. The one place it's used directly is a `conditionalEffects` entry (turn 7's "feeling betrayed" consequence) representing a narrative gut-punch rather than a faction shift. If you want to change how forgiving that feels, change the `-1` there, or better, leave it alone and adjust the faction numbers that actually drive the story you want.

If you change numbers, it's worth re-running the balance check (see below) to make sure you haven't made one ending impossible or another too dominant.

## Adding or removing a choice

Copy an existing choice object inside a scene's `choices` array, give it a unique `id` (single letter, not reused within that scene), write a new `label`/`effects`/`result`. 3-4 choices per turn is the sweet spot; the UI doesn't hardcode a number so technically more will work, but it starts to feel like a lot to read.

## Adding an art (★) choice

Mark it with `art: true` so the UI shows a ★ in front of the label. If it should also create a "wall" (graffiti/mural), add a `wall: { permanent: N, temporary: M }` object — `permanent` and `temporary` consent points are both added immediately; only the `temporary` part can later be quietly lost if `roots` stays low (see `checkWallWhitewash` in `js/engine.js` — this runs in the background and no longer shows an on-screen notice when it happens). Not every art choice needs a `wall` — Kazeboon's screenings, for instance, don't create one; they just have `art: true` and ordinary `effects`.

## Changing an ending's text or thresholds

Endings live in the `endings` object, keyed by id (`seeds`, `tied_to_brotherhood`, `crushed`, `caesarism`, `absorbed`, `scattered`). The **text** (title, body, Gramsci reference) is here in `content/scenes.js`. The **condition logic** (what meter/flag combination triggers each ending, and the fixed order they're checked in) lives in `js/engine.js`'s `evaluateEnding()` function — that's intentional, so the simulator and the real game can never disagree about the rules. If you want to loosen or tighten a threshold (e.g. `roots >= 7` to `roots >= 6` for the Seeds ending), edit it there, then re-run the balance check.

## Re-checking the balance after any number changes

From the project root:

```
node tools/simulate.js
```

This runs 100,000 random playthroughs and a handful of deliberate ones, and prints what percentage of the time each ending comes up, plus whether every ending is still reachable. Rough targets (see `NOTES.md` for the actual numbers this build landed on): Caesarism should be the most common ending by a wide margin (that's the historical one), Seeds of Counter-Hegemony should be rare but reachable with a deliberate strategy, and every ending should turn up at least occasionally under random play.

## Changing a Gramsci reference on the About page or an ending

These live in `content/scenes.js`: each `about.concepts` entry carries its own quote and page citation inline in its `text`, and each ending has a `gramsciRef` field. **Please check these against VERIFY.md and your own PDFs before you change them** — the page numbers were extracted from the actual readings, but a graded submission still deserves your own eyes on them.
