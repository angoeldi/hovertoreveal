#!/usr/bin/env node

const fs = require("fs");

async function main() {
  const { summarise } = await import("../static/hoverlog-summary.mjs");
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

if (require.main === module) {
  main();
}

module.exports = async function (events) {
  const { summarise } = await import("../static/hoverlog-summary.mjs");
  return summarise(events);
};
