# Component Composition and Accessibility Rules

- **Choose the right button primitive.**
  - Text, icon + text, or circular icon-only action -> `Button` (`open-design-ui/button`; pass `icon` without `children` plus a required `aria-label` for icon-only actions)
  - Custom surface that only needs shared focus ring -> `variant="plain"`
  - `IconButton` (`open-design-ui/icon-button`) is deprecated and retained only for backward compatibility with existing consumers.
- **Set native `type` deliberately.** Use `type="button"` for non-submit actions and `type="submit"` inside forms.
- **Preserve loading and disabled semantics.** Pass `loading` on `Button` (which disables activation and sets `aria-disabled`) rather than rolling a custom spinner wrapper.
- **Keep `Slider` commits clean.** Pass `label` for the thumb's accessible name, use `onPreview` for transient UI updates while dragging, and persist only in `onCommit`.
- **Keep business logic in the consumer.** Domain validation, telemetry, routing, and persistence belong in the calling feature, not inside shared UI controls.
