// js/chart.js
//
// A small hand-built SVG line chart, no charting library. Draws all 6
// meters (4 visible + 2 hidden, revealed together on the ending screen)
// across the 15 turns, from a game state's `log` array (see js/engine.js).
//
// This module only builds and returns an SVG string; it doesn't know
// anything about game rules.

const CHART_WIDTH = 640;
const CHART_HEIGHT = 300;
const PADDING = { top: 20, right: 16, bottom: 28, left: 32 };
const METER_MAX = 10;

// Colors are a validated 6-slot categorical palette (dataviz skill,
// scripts/validate_palette.js passed against this game's paper surface) —
// kept in this exact slot order, since the ordering itself is the
// colorblind-safety mechanism, not a cosmetic choice. Because 4 of these 6
// fall under 3:1 contrast on the paper surface, js/ui.js always pairs each
// line with a visible text label in the legend — never color alone.
export const CHART_SERIES = [
  { key: "unity", label: "Bloc unity", color: "#2a78d6", group: "visible" },
  { key: "street", label: "Street", color: "#eb6834", group: "visible" },
  { key: "roots", label: "Roots", color: "#1baf7a", group: "visible" },
  { key: "consent", label: "Public consent", color: "#eda100", group: "visible" },
  { key: "armyConsent", label: "Army consent", color: "#e87ba4", group: "hidden" },
  { key: "armyCoercion", label: "Army coercion", color: "#008300", group: "hidden" },
];

function seriesValue(entry, key) {
  if (key === "armyConsent" || key === "armyCoercion") return entry.hidden[key];
  if (key === "unity") return entry.unity;
  return entry.meters[key];
}

function pointsFor(log, key) {
  const innerWidth = CHART_WIDTH - PADDING.left - PADDING.right;
  const innerHeight = CHART_HEIGHT - PADDING.top - PADDING.bottom;
  const stepX = log.length > 1 ? innerWidth / (log.length - 1) : 0;

  return log.map((entry, index) => {
    const value = seriesValue(entry, key);
    const x = PADDING.left + stepX * index;
    const y = PADDING.top + innerHeight * (1 - value / METER_MAX);
    return `${x.toFixed(1)},${y.toFixed(1)}`;
  });
}

function buildGridLines() {
  const innerWidth = CHART_WIDTH - PADDING.left - PADDING.right;
  const innerHeight = CHART_HEIGHT - PADDING.top - PADDING.bottom;
  const lines = [];
  for (let value = 0; value <= METER_MAX; value += 2) {
    const y = PADDING.top + innerHeight * (1 - value / METER_MAX);
    lines.push(
      `<line x1="${PADDING.left}" y1="${y}" x2="${PADDING.left + innerWidth}" y2="${y}" class="chart-grid" />` +
        `<text x="${PADDING.left - 6}" y="${y + 3}" class="chart-grid-label" text-anchor="end">${value}</text>`
    );
  }
  return lines.join("");
}

function buildTurnLabels(count) {
  const innerWidth = CHART_WIDTH - PADDING.left - PADDING.right;
  const stepX = count > 1 ? innerWidth / (count - 1) : 0;
  const labels = [];
  for (let i = 0; i < count; i += 1) {
    if (i % 2 !== 0 && i !== count - 1) continue; // thin out labels so they don't overlap
    const x = PADDING.left + stepX * i;
    labels.push(
      `<text x="${x}" y="${CHART_HEIGHT - 8}" class="chart-grid-label" text-anchor="middle">${i + 1}</text>`
    );
  }
  return labels.join("");
}

// log: state.log from js/engine.js (one entry per completed turn, in order).
// onlyVisible: when true, draws only the 4 visible meters.
export function buildChartSvg(log, { onlyVisible = false } = {}) {
  if (!log || log.length === 0) {
    return `<svg viewBox="0 0 ${CHART_WIDTH} ${CHART_HEIGHT}" class="meter-chart" role="img" aria-label="No turns played yet"></svg>`;
  }

  const series = onlyVisible ? CHART_SERIES.filter((s) => s.group === "visible") : CHART_SERIES;

  const lines = series
    .map((s) => {
      const points = pointsFor(log, s.key).join(" ");
      return `<polyline points="${points}" fill="none" stroke="${s.color}" stroke-width="2.5" class="chart-line chart-line-${s.key}" />`;
    })
    .join("");

  const dots = series
    .map((s) =>
      pointsFor(log, s.key)
        .map((point) => {
          const [x, y] = point.split(",");
          return `<circle cx="${x}" cy="${y}" r="2.5" fill="${s.color}" />`;
        })
        .join("")
    )
    .join("");

  return (
    `<svg viewBox="0 0 ${CHART_WIDTH} ${CHART_HEIGHT}" class="meter-chart" role="img" aria-label="Your six meters over fifteen turns">` +
    buildGridLines() +
    buildTurnLabels(log.length) +
    lines +
    dots +
    `</svg>`
  );
}

export function chartLegendItems(onlyVisible = false) {
  const series = onlyVisible ? CHART_SERIES.filter((s) => s.group === "visible") : CHART_SERIES;
  return series.map((s) => ({ key: s.key, label: s.label, color: s.color }));
}
