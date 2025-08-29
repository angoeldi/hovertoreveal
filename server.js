// Minimal Express server: serves index.html + /static/* and receives /api/hoverlog
const express = require("express");
const path = require("path");
const sqlite3 = require("sqlite3").verbose();
const app = express();

app.use(express.json({ limit: "512kb" }));
app.use("/static", express.static(path.join(__dirname, "static"))); // your hoverlog.js lives here
app.use("/demos", express.static(path.join(__dirname, "demos"))); // demo pages for survey platforms

// Optional basic authentication for /api/hoverlog endpoints
const authUser = process.env.HOVERLOG_USER;
const authPass = process.env.HOVERLOG_PASS;
function requireAuth(strict = false) {
  return (req, res, next) => {
    if (!authUser || !authPass) {
      if (strict) return res.sendStatus(401);
      return next();
    }
    const header = req.headers.authorization || "";
    const [scheme, value] = header.split(" ");
    if (scheme === "Basic") {
      const [user, pass] = Buffer.from(value, "base64").toString().split(":");
      if (user === authUser && pass === authPass) return next();
    }
    res.set("WWW-Authenticate", 'Basic realm="hoverlog"');
    res.sendStatus(401);
  };
}

const dbPath = process.env.HOVERLOG_DB || path.join(__dirname, "hoverlogs.db");
const db = new sqlite3.Database(dbPath);
db.serialize(() => {
  db.run(
    "CREATE TABLE IF NOT EXISTS hoverlog (id INTEGER PRIMARY KEY AUTOINCREMENT, sessionId TEXT, sentAt TEXT, events TEXT)"
  );
});

app.post("/api/hoverlog", requireAuth(), (req, res) => {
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

app.get("/api/hoverlog", requireAuth(true), (req, res) => {
  db.all(
    "SELECT id, sessionId, sentAt, events FROM hoverlog ORDER BY id DESC LIMIT 100",
    (err, rows) => {
      if (err) {
        console.error("DB error", err);
        return res.sendStatus(500);
      }
      const parsed = rows.map((row) => ({
        ...row,
        events: JSON.parse(row.events || "[]"),
      }));
      res.json(parsed);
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
