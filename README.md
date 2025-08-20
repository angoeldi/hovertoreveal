# Hover to Reveal Demo

This repository shows a minimal example of the `HoverLog` script. The demo page (`index.html`) loads `static/hoverlog.js` and illustrates hover-to-reveal text with event logging.

## Demo capabilities

- **Hover reveal with logging** – Elements marked with `data-hoverlog` truncate their text and reveal the full text on hover while logging hover and click events. Use `data-hoverlog-words` to set how many words show before truncation (default 1).
- **Local event store and flush** – Events are stored in `localStorage` with helpers to show, export, clear or flush to a server (`server.js`).
- **Automatic attachment** – `HoverLog` automatically instruments matching elements and observes DOM changes to attach to dynamically-added nodes.

## Running the demo

Install dependencies and start the server:

```bash
npm install
npm start
```

Run the unit tests with:

```bash
npm test
```

Run the linter with:

```bash
npm run lint
```

## Using as a module

`static/hoverlog.js` exports a UMD module. It can be required or imported in
Node or bundler environments without a DOM:

```js
const HoverLog = require('./static/hoverlog');
// or: import HoverLog from './static/hoverlog.js';
```

The library avoids touching `document` when it is not present, making it safe
to include in server-side rendering or unit tests.

## Toward a portable library

The current demo runs on a plain HTML page served by a small Express server. A portable version of this library should:

- Work when embedded on sites that allow custom scripts (e.g. Qualtrics survey items or Chainlit chats).
- Offer adapters or snippets for environments where direct script injection is not allowed (e.g. Google Forms or third-party chat widgets).
- Expose a tiny API so frameworks can wrap it for their message or form components.

## TODO

- Document how to inject or wrap it for:
  - Qualtrics question text
  - Google Forms descriptions
  - Chainlit messages
  - Generic chat UIs (React, Vue, etc.)
- Provide a bookmarklet or browser extension for pages that cannot load custom scripts directly.
- Flesh out the server example with persistence and authentication.

