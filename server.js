// Minimal Express server: serves index.html + /static/* and receives /api/hoverlog
const express = require("express");
const path = require("path");
const app = express();

app.use(express.json({ limit: "512kb" }));
app.use("/static", express.static(path.join(__dirname, "static"))); // your hoverlog.js lives here

app.post("/api/hoverlog", (req, res) => {
  const { events = [], sessionId, sentAt } = req.body || {};
  console.log(`received ${events.length} events from ${sessionId} at ${sentAt || new Date().toISOString()}`);
  // persist if needed
  res.sendStatus(204);
});

app.get("/", (_, res) => res.sendFile(path.join(__dirname, "index.html")));

if (require.main === module) {
  const port = process.env.PORT || 8080;
  app.listen(port, () => console.log(`demo on http://localhost:${port}`));
}

module.exports = app;
