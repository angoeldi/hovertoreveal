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

## Survey platform examples

Start the demo server and open the pages under `/demos` to see how `hoverlog.js` works in common survey tools:

- `/demos/qualtrics.html` – simulates wrapping Qualtrics question text and saving logs to an Embedded Data variable.
- `/demos/plain.html` – generic HTML form example that posts logs back to the server.

### Qualtrics

1. Add `<script src="/static/hoverlog.js"></script>` to **Look & Feel → Header**.
2. In the question's *Rich Content Editor*, switch to HTML and wrap text with `<span data-hoverlog>...</span>`.
3. Save logs to an Embedded Data field when the question is submitted:

   ```js
   Qualtrics.SurveyEngine.addOnUnload(function() {
     var events = HoverLog.getEvents();
     Qualtrics.SurveyEngine.setEmbeddedData('hoverLog', JSON.stringify(events));
   });
   ```

### Plain HTML or other platforms

Use a submit handler to send `HoverLog` events to your server. The demo's `server.js` stores them in a SQLite database:

```html
<script>
  form.addEventListener('submit', async () => {
    const events = HoverLog.getEvents();
    await fetch('/api/hoverlog', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ events, sessionId: 'demo' })
    });
  });
</script>
```

## Toward a portable library

The current demo runs on a plain HTML page served by a small Express server. A portable version of this library should:

- Work when embedded on sites that allow custom scripts (e.g. Qualtrics survey items or Chainlit chats).
- Offer adapters or snippets for environments where direct script injection is not allowed (e.g. Google Forms or third-party chat widgets).
- Expose a tiny API so frameworks can wrap it for their message or form components.

## TODO

- Document how to inject or wrap it for:
  - Chainlit messages
  - Generic chat UIs (React, Vue, etc.)
- Provide a bookmarklet or browser extension for pages that cannot load custom scripts directly.
- Flesh out the server example with persistence and authentication.

