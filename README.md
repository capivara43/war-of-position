# War of Position: Cairo 2011-2013

A single-player browser game about the 2011-2013 Egyptian revolution, built around Antonio Gramsci's ideas from the *Prison Notebooks*.

You play one person, a young member of a revolutionary youth coordinating committee in Cairo, from January 25, 2011 to the summer of 2013. History doesn't change: Mubarak falls, the army rules, Morsi is elected, the army removes him on July 3, 2013, no matter what you do. What changes is what happens to **your movement** — whether it gets absorbed, crushed, tied to one faction, scattered, or survives underground as the seed of a longer "war of position."

Play takes about 10 minutes.

## How to play

Open `index.html` in a browser — either by double-clicking it, or via the live deployed link (see below). No install, no account, no backend.

Each turn shows a real historical moment and 3-4 choices. Some choices are fast and visible (a "war of maneuver"); some are slow and unglamorous (a "war of position" — unions, committees, media collectives, murals). The game tracks four visible meters (Street, Roots, Bloc unity, Public consent) and two meters that stay hidden until the ending screen.

## Running it locally

This is a static site with no build step. Any of these work:

- Just open `index.html` directly in a browser (double-click it). Works fine since everything uses relative paths.
- Or serve it so ES module imports behave exactly like they will on GitHub Pages:
  ```
  python -m http.server 8080
  ```
  then visit `http://localhost:8080/`.

## Project structure

```
/index.html          title screen + game + ending (one page, sections swapped by JS)
/about.html           the ideas: Gramsci concepts in plain language, how they map to the meters, MLA Works Cited
/css/style.css         all presentation
/js/engine.js          pure game logic (no DOM) — also imported directly by tools/simulate.js
/js/ui.js              rendering and event wiring
/js/chart.js           hand-built SVG line chart, no charting library
/content/scenes.js      ALL game text and numbers — the only file you should need to edit (see EDITING.md)
/tools/simulate.js      balance simulation — `node tools/simulate.js`
/readings/              course PDFs used to verify quotes and citations (not needed to run the game)
```

## Editing the text or numbers

See [EDITING.md](EDITING.md).

## Checking facts and citations

See [VERIFY.md](VERIFY.md) — every page reference, quote, and uncertain historical claim that should be checked against the original readings before submission.

## Decisions made during the build

See [NOTES.md](NOTES.md).

## Live link

**https://capivara43.github.io/war-of-position/**

Verified working (zero console errors) at desktop and mobile widths, including a full 15-turn playthrough reaching an ending, the chart, the endings tracker, and the About page.
