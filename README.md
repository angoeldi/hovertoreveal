# Hover to Reveal Demo

This repository shows a minimal example of the `HoverLog` script. The demo page (`index.html`) loads `static/hoverlog.js` and illustrates hover-to-reveal text with event logging.

## Demo capabilities

- **Hover reveal with logging** – Elements marked with `data-hoverlog` truncate their text and reveal the full text on hover while logging hover and click events. Use `data-hoverlog-words` to set how many words show before truncation (default 1).
- **Local event store and flush** – Events are stored in `localStorage` with helpers to show, export, clear or flush to a server (`server.js`).
- **Automatic attachment** – `HoverLog` automatically instruments matching elements and observes DOM changes to attach to dynamically-added nodes.
- **Session and counts** – The demo surfaces the current session ID and live event count via `HoverLog.getSessionId()` and `HoverLog.getEvents()`.
- **Dynamic content** – Add new list items on the fly to see automatic instrumentation of late-added elements.
- **Interactive media** – The triangle image now scales on hover and spins on click to illustrate media logging.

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

## Exploring the demo

Visit <http://localhost:8080/> and use the navigation to switch between pages showcasing chat messages, instructions, ratings, forms, images, lists and tables. Elements marked with `data-hoverlog` reveal extra text on hover and record hover/click events.

The **Captured events** panel shows your session ID and offers controls:

- **Show events** – render the locally stored event queue.
- **Clear events** – remove all stored events.
- **Export JSON** – download the queue for offline analysis.
- **Flush now** – POST the queue to `/api/hoverlog` using `HoverLog.flush`.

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

## Advanced integration examples

### Chainlit messages

When sending messages from a Chainlit app, wrap any long text with `data-hoverlog` before calling `send_message`:

```python
from chainlit import Message

async def send_logged(text: str):
    html = f'<span data-hoverlog>{text}</span>'
    await Message(content=html, author="assistant", unsafe_html=True).send()
```

This will truncate the message in the chat UI and record hover/click events when a user reveals it.

### Generic chat UIs (React/Vue)

For React, you can create a wrapper component that attaches HoverLog once the DOM node is rendered:

```jsx
import { useEffect, useRef } from "react";
import HoverLog from "./static/hoverlog";

export function HoverMessage({ children }) {
  const ref = useRef();
  useEffect(() => {
    if (ref.current) HoverLog.attach([ref.current]);
  }, []);
  return <span data-hoverlog ref={ref}>{children}</span>;
}
```

Vue and other frameworks can use a similar pattern: render an element with `data-hoverlog` and call `HoverLog.attach` once it is mounted.

### Bookmarklet

For pages where you cannot edit the HTML, use a bookmarklet to inject the script:

```text
javascript:(function(){var s=document.createElement('script');s.src='http://localhost:8080/static/hoverlog.js';document.body.appendChild(s);}());
```

Clicking the bookmarklet loads `hoverlog.js` from your server and instruments matching elements on the current page.

### Server persistence and authentication

The demo server stores events in a SQLite database whose path can be set with the `HOVERLOG_DB` environment variable. To protect the `/api/hoverlog` endpoint, set `HOVERLOG_USER` and `HOVERLOG_PASS`. When these variables are defined, clients must supply HTTP Basic authentication credentials when posting events.

