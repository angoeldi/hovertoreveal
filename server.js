// Minimal Express server: serves index.html + /static/* and receives /api/hoverlog
const express = require("express");
const path = require("path");
const sqlite3 = require("sqlite3").verbose();
const app = express();

app.use(express.json({ limit: "512kb" }));
app.use("/static", express.static(path.join(__dirname, "static"))); // your hoverlog.js lives here
app.use("/demos", express.static(path.join(__dirname, "demos"))); // demo pages for survey platforms

const dbPath = process.env.HOVERLOG_DB || path.join(__dirname, "hoverlogs.db");
const db = new sqlite3.Database(dbPath);
db.serialize(() => {
  db.run(
    "CREATE TABLE IF NOT EXISTS hoverlog (id INTEGER PRIMARY KEY AUTOINCREMENT, sessionId TEXT, sentAt TEXT, events TEXT)"
  );
});

app.post("/api/hoverlog", (req, res) => {
  const { events = [], sessionId, sentAt } = req.body || {};
  const when = sentAt || new Date().toISOString();
  db.run(
    "INSERT INTO hoverlog (sessionId, sentAt, events) VALUES (?,?,?)",
    [sessionId || "", when, JSON.stringify(events)],
    (err) => {
      if (err) {
        console.error("DB error", err);
        return res.sendStatus(500);
      }
      console.log(`stored ${events.length} events from ${sessionId} at ${when}`);
      res.sendStatus(204);
    }
  );
});

app.get("/", (_, res) => res.sendFile(path.join(__dirname, "index.html")));

if (require.main === module) {
  const port = process.env.PORT || 8080;
  app.listen(port, () => console.log(`demo on http://localhost:${port}`));
}

module.exports = app;
module.exports.db = db;
