# Hover to Reveal Demo

A minimal example of the `HoverLog` script. The demo page (`index.html`) shows how elements marked with `data-hoverlog` reveal truncated text on hover while logging hover and click events.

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

The **Captured events** panel shows your session ID and offers controls to clear, export or flush the logged events.

## Using as a module

`static/hoverlog.js` exports a small UMD module that can be imported in Node or bundler environments without a DOM:

```js
const HoverLog = require('./static/hoverlog');
// or: import HoverLog from './static/hoverlog.js';
```

The library avoids touching `document` when it is not present, making it safe to include in server-side rendering or unit tests.
