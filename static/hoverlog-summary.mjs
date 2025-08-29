/**
 * Summarise hover log events.
 * @param {Array<Object>} events array of event objects
 * @returns {{counts:Object, elements:Array<{elementId:string,reveals:number,avgHoverMs:number}>}}
 */
export function summarise(events) {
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
export default summarise;
