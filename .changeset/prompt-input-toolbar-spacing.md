---
"open-design-ui": patch
---

Use a 16px corner radius for the plain page PromptInput without a footer. Reduce editor padding and the collapsed input's left inset from 16px to 12px. Use a 4px gap between the text area and toolbar in all expanded modes, with or without a footer.

The dock and compact modes now collapse with Escape. The separate collapse button has been removed and `labels.collapse` is deprecated.
