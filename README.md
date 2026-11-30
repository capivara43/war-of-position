# War of Position: Cairo 2011-2013

A single-player browser game about the 2011-2013 Egyptian revolution, built around Antonio Gramsci's ideas from the *Prison Notebooks*.

You play one person, a young member of a revolutionary youth coordinating committee in Cairo, from January 25, 2011 to the summer of 2013. History doesn't change: Mubarak falls, the army rules, Morsi is elected, the army removes him on July 3, 2013, no matter what you do. What changes is what happens to **your movement** — whether it gets absorbed, crushed, tied to one faction, scattered, or survives underground as the seed of a longer "war of position."

Play takes about 10 minutes.

## How to play

**Easiest: play it online at https://capivara43.github.io/war-of-position/** — no install, no account.

Each turn shows a real historical moment and 3-4 choices. Some choices are fast and visible (a "war of maneuver"); some are slow and unglamorous (a "war of position" — unions, committees, media collectives, murals). The game tracks four visible meters (Street, Roots, Bloc unity, Public consent) and two meters that stay hidden until the ending screen.

## Running it locally

This is a static site with no build step, but it does need to be served over `http://` rather than opened directly as a `file://` path — the game's JS files are ES modules, and browsers block ES module imports from `file://` for security reasons, so double-clicking `index.html` will fail to load.

From this folder, run:
```
python -m http.server 8080
```
then visit `http://localhost:8080/` in a browser. (Any other static file server works too — this is just the one most machines already have.)

## Project structure

```
/index.html          title screen + game + ending (one page, sections swapped by JS)
/about.html           the ideas: Gramsci concepts in plain language, mapped to the game's meters
/css/style.css         all presentation
/js/engine.js          pure game logic (no DOM) — also imported directly by tools/simulate.js
/js/ui.js              rendering and event wiring
/js/chart.js           hand-built SVG line chart, no charting library
/content/scenes.js      ALL game text and numbers — the only file you should need to edit (see EDITING.md)
/tools/simulate.js      balance simulation — `node tools/simulate.js`
```

## Editing the text or numbers

See [EDITING.md](EDITING.md).

## Live link

**https://capivara43.github.io/war-of-position/**

Verified working (zero console errors) at desktop and mobile widths, including a full 15-turn playthrough reaching an ending, the chart, the endings tracker, and the About page.
