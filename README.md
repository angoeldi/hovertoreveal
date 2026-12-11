# Hover to Reveal Demo

> [!IMPORTANT]
> **Code and samples at publication · 22 May 2026**
>
> [Browse the snapshot](https://github.com/angoeldi/hovertoreveal/tree/f78ce16b54876bcdacf0e4e9c3d06e00717c8332) · [Download ZIP](https://github.com/angoeldi/hovertoreveal/archive/f78ce16b54876bcdacf0e4e9c3d06e00717c8332.zip) · [Original README](https://github.com/angoeldi/hovertoreveal/blob/f78ce16b54876bcdacf0e4e9c3d06e00717c8332/README.md)
>
> The paper links to this repository without specifying a revision. The last commit on `main` before publication was [`f78ce16b`](https://github.com/angoeldi/hovertoreveal/commit/f78ce16b54876bcdacf0e4e9c3d06e00717c8332) on 1 September 2025 at 11:10:35 UTC. This snapshot preserves the public examples. The article does not identify an exact build used in the experiments.

Andreas Göldi, Roman Rietsche & Lyle Ungar (2026). [Generated Hover-to-Reveal Buttons Gate Exposure at the Point of Choice in a Goal-Reflection Chat](https://doi.org/10.1080/10447318.2026.2664697). *International Journal of Human–Computer Interaction*.

Was the full wording of a suggested reply visible before someone chose it? Reveal and click events can help answer that question. They cannot establish whether someone read or understood the text.

[Study 1 materials and preregistration](https://osf.io/ywqhz/) · [Study 2 materials and preregistration](https://osf.io/gv87h/)

A minimal example of the `HoverLog` script. The demo page (`index.html`) shows how elements marked with `data-hoverlog` reveal truncated text on hover while logging hover and click events.

## Plain-language overview

HoverLog shows only the first part of a text. When you hover (or tap on touch), the full text appears. The demo records these interactions so you can study how people reveal content.

## Accessibility notes

Hover-only interfaces can exclude touch devices and some assistive technologies. The demo now announces interactive elements as buttons, supports Enter/Space to toggle, and shows a "Tap to reveal" hint on touch screens. Still, any production use should avoid locking information behind pointer-only actions.

## Privacy and research usage

The demo stores interaction events locally and can flush them to a server. These events may be personally identifiable when combined with other data and include timestamps, session identifiers and element IDs. Obtain consent, store only what you need, and configure retention policies.

## Usage guidelines and experimental fidelity

The default settings mirror the study conditions that prompted deliberate interaction. Each `data-hoverlog` element shows one word followed by parentheses and a subtle eye icon, so readers must hover or tap to see the rest. To reproduce the same attention-gating effect, keep the one-word preview and make sure participants know they need to hover/tap. Expanding the preview, hiding the icon or auto-revealing text can reduce the widget's ability to demand attention. See [docs/GUIDELINES.md](docs/GUIDELINES.md) for advice on customising the reveal and embedding the pattern in other interfaces.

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

Rebuild the static demo pages after editing templates:

```bash
npm run build:pages
```

## Exploring the demo

Visit <http://localhost:8080/> and use the navigation to switch between pages showcasing chat messages, instructions, ratings, forms, images, lists and tables.

The **Captured events** panel shows your session ID and offers controls to clear, export or flush the logged events. Use **Export JSON** to download the queue.

## Event logs and analysis

Exported events follow a fixed schema documented in [docs/EVENTS.md](docs/EVENTS.md). A simple Node script can summarise a downloaded log:

```bash
node scripts/hoverlog-summary.js events.json
```

The script reports event counts and average hover time per element. Extend it or adapt it to include participant identifiers or other study-specific fields during the `HoverLog.flush` step.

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
   - `POST /api/hoverlog` (Basic Auth required) – body: JSON array of events
   - `GET /api/hoverlog` (Basic Auth required, responds 401 if credentials unset) – returns recent stored logs as JSON

## Demos

- `index.html` – full demo with sidebar controls.
- `demos/plain.html` – minimal page example.
- `demos/qualtrics.html` – survey platform embed.
