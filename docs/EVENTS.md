# Event Log Reference

HoverLog records interactions as JSON objects stored in the browser and optionally sent to a server. Each event has the following fields:

| Field | Description |
| --- | --- |
| `ts` | ISO 8601 timestamp when the event was captured. |
| `path` | Path and query string of the page. |
| `pageTitle` | `document.title` at the time of the event. |
| `sessionId` | Identifier persisted in `localStorage` for the browser session. |
| `elementId` | Stable identifier for the element. Uses `data-hoverlog-id`, `id` or a random UUID. |
| `category` | Free-form grouping for analysis, defaults to `generic`. |
| `text` | Full text revealed by the element. |
| `type` | Event type string described below. |
| `hoverDurationMs` | Milliseconds between `hover_start` and `hover_end` or `click`. Present only on those events. |

## Event types

### `hover_start`
Triggered when the pointer or keyboard focus enters the element and the full text is shown.

### `hover_end`
Triggered when the pointer or focus leaves the element after it has been revealed. Includes `hoverDurationMs`.

### `click`
Triggered when the element is clicked. Includes `hoverDurationMs` representing the hover time before the click.

### `tap`
Triggered on touch devices when the element is tapped. No `hoverDurationMs` is included.

### Example

```json
{
  "ts": "2024-05-06T12:34:56.789Z",
  "path": "/?p=1",
  "pageTitle": "Demo",
  "sessionId": "hl_ab12cd",
  "elementId": "opt1",
  "category": "competence",
  "text": "A long option text here",
  "type": "hover_end",
  "hoverDurationMs": 420
}
```

## Analysing logs

A small utility script is provided to summarise exported events:

```bash
node scripts/hoverlog-summary.js events.json
```

The script prints event counts and the average hover time per element. Use it as a starting point for deeper analysis or adapt it to your study's needs.

## Server endpoints

The demo server exposes authenticated routes for storing and retrieving logs:

- `POST /api/hoverlog` – accepts a JSON array of events and saves it (Basic Auth honored when configured).
- `GET /api/hoverlog` – returns the most recent 100 entries, each with `id`, `sessionId`, `sentAt` and an `events` array (Basic Auth required; returns 401 if credentials are unset).

Example response:

```json
[
  {
    "id": 1,
    "sessionId": "hl_ab12",
    "sentAt": "2024-05-06T12:34:56.789Z",
    "events": [{ "type": "hover_end", "ts": "2024-05-06T12:34:56.789Z" }]
  }
]
```

## Labeling sessions or participants

Each event includes a `sessionId` to separate interactions from different browsers or sessions. To associate events with a particular participant or study condition, you can include a custom value in `category` or add fields during the `flush` step using the `transform` option.

## Privacy

Hover logs can reveal behavioural patterns and should be treated as potentially identifiable data. Obtain consent, store only what is necessary, and apply your organisation's data retention policies.

