#!/usr/bin/env node

const fs = require("fs");

/**
 * Summarise hover log events.
 * @param {Array<Object>} events array of event objects
 * @returns {{counts:Object, elements:Array<{elementId:string,reveals:number,avgHoverMs:number}>}}
 */
function summarise(events) {
  const counts = {};
  const perElement = {};

  for (const ev of events) {
    counts[ev.type] = (counts[ev.type] || 0) + 1;
    if (ev.type === "hover_end" || ev.type === "click") {
      const id = ev.elementId || "";
      const entry = perElement[id] || { count: 0, total: 0 };
      entry.count += 1;
      entry.total += Number(ev.hoverDurationMs) || 0;
      perElement[id] = entry;
    }
  }

  const elements = Object.entries(perElement).map(([id, info]) => ({
    elementId: id,
    reveals: info.count,
    avgHoverMs: info.count ? Math.round(info.total / info.count) : 0,
  }));

  return { counts, elements };
}

function main() {
  const file = process.argv[2];
  if (!file) {
    console.error("Usage: node scripts/hoverlog-summary.js <file.json>");
    process.exit(1);
  }
  const raw = fs.readFileSync(file, "utf8");
  let events;
  try {
    events = JSON.parse(raw);
  } catch (e) {
    console.error("Invalid JSON", e.message);
    process.exit(1);
  }
  if (!Array.isArray(events)) {
    console.error("Expected an array of events");
    process.exit(1);
  }
  const summary = summarise(events);
  console.log("Event counts:\n", summary.counts);
  console.log("Per-element hover summary:\n", summary.elements);
}

if (require.main === module) main();

module.exports = summarise;
