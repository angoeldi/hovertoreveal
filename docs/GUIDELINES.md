# Usage Guidelines

The demo reflects the minimal settings that prompted deliberate interaction in our study. Elements tagged with `data-hoverlog` show only the first word followed by parentheses and a subtle eye icon. Users must hover or tap to read more, which draws attention to the hidden content.

## Recommended defaults

To reproduce the original attention-gating behaviour:

- Keep the one-word preview (`data-hoverlog-words` defaults to `1`).
- Leave the eye indicator enabled (`data-hoverlog-add-eye` is `true` by default).
- Make sure participants understand they need to hover or tap to reveal text.

These choices intentionally require a conscious action before more information is revealed.

## Adjusting the reveal

Increasing the preview or automatically expanding text reduces the attention-forcing effect:

- Setting `data-hoverlog-words` to a higher number or switching to character-based truncation (`data-hoverlog-truncate="chars"`) surfaces more content up front.
- Hiding the eye icon with `data-hoverlog-add-eye="false"` removes the visual cue that text is truncated.
- Implementing automatic reveal after a delay removes the need for an explicit action.

If you alter these behaviours, note that user engagement and logged interactions may change.

## Embedding in other contexts

When applying hover-to-reveal in chatbots, e-learning modules or similar interfaces:

- Tag only the crucial phrases with `data-hoverlog`, and include stable identifiers with `data-hoverlog-id` and categories via `data-hoverlog-category` for later analysis.
- Log events consistently so you can compare interactions across contexts.
- Avoid revealing large previews or auto-expanding content unless you intentionally want a lower barrier to information.

Document any deviations from the defaults so that others can understand how your implementation differs from the study conditions.
