const fs = require('fs');
const path = require('path');
const nunjucks = require('nunjucks');

nunjucks.configure('templates', { autoescape: false });

const pages = [
  { template: 'index.njk', dest: 'index.html', context: { title: 'HoverLog demos', heading: 'HoverLog demos', subheading: 'Choose a scenario to explore hover-to-reveal logging.', active: 'home' } },
  { template: 'demos/chat.njk', dest: 'demos/chat.html', context: { title: 'Chat choices - HoverLog demo', heading: 'Chat choices', subheading: 'Hover messages or choices to reveal full text and log events.', active: 'chat' } },
  { template: 'demos/instructions.njk', dest: 'demos/instructions.html', context: { title: 'Task instructions - HoverLog demo', heading: 'Task instructions', subheading: 'Examples below show full and partial reveal on hover.', active: 'instructions' } },
  { template: 'demos/rating.njk', dest: 'demos/rating.html', context: { title: 'Rating scale - HoverLog demo', heading: 'Rating scale', subheading: 'Hover over questions, anchors and options to view full text.', active: 'rating' } },
  { template: 'demos/form.njk', dest: 'demos/form.html', context: { title: 'Form controls - HoverLog demo', heading: 'Form buttons and labels', subheading: 'Inputs and buttons are tagged with <code>data-hoverlog</code>. The submit handler is prevented so you can click and log without leaving the page.', active: 'form' } },
  { template: 'demos/image.njk', dest: 'demos/image.html', context: { title: 'Images - HoverLog demo', heading: 'Images', subheading: 'Images can also be instrumented. Hover to enlarge and log each view.', active: 'image' } },
  { template: 'demos/list.njk', dest: 'demos/list.html', context: { title: 'Lists - HoverLog demo', heading: 'Lists', subheading: 'Each list item has <code>data-hoverlog</code>. Add a new item to see automatic instrumentation.', active: 'list' } },
  { template: 'demos/table.njk', dest: 'demos/table.html', context: { title: 'Table - HoverLog demo', heading: 'Table', subheading: 'Table rows and status cells are instrumented to log when users inspect task progress.', active: 'table' } },
  { template: 'demos/plain.njk', dest: 'demos/plain.html', context: { title: 'Plain HTML form - HoverLog demo', heading: 'Plain HTML form', subheading: 'Minimal example using HoverLog without custom styling.', active: 'plain' } },
  { template: 'demos/qualtrics.njk', dest: 'demos/qualtrics.html', context: { title: 'Qualtrics example - HoverLog demo', heading: 'Qualtrics example', subheading: 'Simulates adding <code>hoverlog.js</code> to a Qualtrics question.', active: 'qualtrics' } }
];

for (const page of pages) {
  const html = nunjucks.render(page.template, page.context);
  fs.mkdirSync(path.dirname(page.dest), { recursive: true });
  fs.writeFileSync(page.dest, html);
}
