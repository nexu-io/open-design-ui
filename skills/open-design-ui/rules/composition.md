# Component Composition and Accessibility Rules

- **Choose the right button primitive.**
  - Text or icon + text action -> `Button` (`open-design-ui/button`)
  - Square icon-only action -> `IconButton` (`open-design-ui/icon-button`) with a required `aria-label`
  - Custom surface that only needs shared focus ring -> `variant="plain"`
- **Set native `type` deliberately.** Use `type="button"` for non-submit actions and `type="submit"` inside forms.
- **Preserve loading and disabled semantics.** Pass `loading` on `Button` (which disables activation and sets `aria-disabled`) rather than rolling a custom spinner wrapper.
- **Keep `Slider` commits clean.** Pass `label` for the thumb's accessible name, use `onPreview` for transient UI updates while dragging, and persist only in `onCommit`.
- **Keep business logic in the consumer.** Domain validation, telemetry, routing, and persistence belong in the calling feature, not inside shared UI controls.
