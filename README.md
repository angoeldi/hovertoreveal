# Hover to Reveal Demo

A minimal example of the `HoverLog` script. The demo page (`index.html`) shows how elements marked with `data-hoverlog` reveal truncated text on hover while logging hover and click events.

## Plain-language overview

HoverLog shows only the first part of a text. When you hover (or tap on touch), the full text appears. The demo records these interactions so you can study how people reveal content.

## Accessibility notes

Hover-only interfaces can exclude touch devices and some assistive technologies. This demo allows keyboard focus and includes a tap fallback, but any production use should avoid locking information behind pointer-only actions.

## Privacy and research usage

The demo stores interaction events locally and can flush them to a server. These events may be personally identifiable when combined with other data. Obtain consent, store only what you need, and configure retention policies.

## Features

- Hover reveal with event logging.
- Local event storage with controls to export, clear or flush.
- Automatic attachment to dynamically added elements.
- Session ID and event counts displayed in the demo.
- Shows only the first word followed by parentheses by default; use `data-hoverlog-words="N"` to reveal more words before the parentheses.
- Collapsible sidebar keeps captured events visible next to the demo.

## Getting started

Install dependencies and start the server:

```bash
npm install
npm start
```

Run the tests and linter:

```bash
npm test
npm run lint
```

## Exploring the demo

Visit <http://localhost:8080/> and use the navigation to switch between pages showcasing chat messages, instructions, ratings, forms, images, lists and tables.

The **Captured events** panel shows your session ID and offers controls to clear, export or flush the logged events. Use **Export JSON** to download the queue.

## Using as a module

`static/hoverlog.js` exports a small UMD module that can be imported in Node or bundler environments without a DOM:

```js
const HoverLog = require('./static/hoverlog');
// or: import HoverLog from './static/hoverlog.js';
```

The library avoids touching `document` when it is not present, making it safe to include in server-side rendering or unit tests.

See [docs/API.md](docs/API.md) for detailed API documentation.

## Quick embed via CDN or npm

The repository now includes a minified build for use via CDN and an npm-friendly export.

Include the script directly from a CDN:

```html
<script src="https://cdn.jsdelivr.net/npm/hovertoreveal/dist/hoverlog.min.js"></script>
```

Or install from npm and import:

```bash
npm install hovertoreveal
```

```js
import HoverLog from 'hovertoreveal';
```

## Pre-packaged integrations

- `templates/qualtrics.user.js` – ready-to-paste Qualtrics user script that loads HoverLog from the CDN and stores events in an Embedded Data variable.

## Server setup

Requirements: Node 18+, SQLite 3.

1. Copy `.env.example` to `.env` and adjust values.
   - `HOVERLOG_DB`: SQLite file path (created if absent)
   - `HOVERLOG_USER` / `HOVERLOG_PASS`: basic auth for `/api/hoverlog`
   - `PORT`: server port (default 3000)
2. Start:
   ```bash
   npm install
   npm run demo:server
   ```
3. API
   - `POST /api/hoverlog` (Basic Auth required)
   - Body: JSON array of events

## Demos

- `index.html` – full demo with sidebar controls.
- `demos/plain.html` – minimal page example.
- `demos/qualtrics.html` – survey platform embed.
