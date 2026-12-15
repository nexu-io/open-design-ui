/**
 * Tailwind-merge helper aware of Open Design UI's custom scales (`text-step-*`
 * and `ctl` / `ctl-sm` / `ctl-lg`) so caller overrides replace instead of stacking.
 */

import type { CnFunction } from "cn";
import { createCn } from "cn/config";

/** `text-step-11`, `text-step-12`, … — the type scale from `theme.css`. */
const isTypeStep = (value: string) => /^step-\d+$/.test(value);

/** `ctl`, `ctl-sm`, `ctl-lg` — the control heights from `theme.css`. */
const isControlSize = (value: string) => /^ctl(-sm|-lg)?$/.test(value);

/** Semantic shadow roles registered in `theme.css`. */
const isSemanticShadow = (value: string) =>
  value === "dropdown" || value === "popover-v33" || value === "menu" || value === "popover";

export const cn: CnFunction = createCn({
  extend: {
    classGroups: {
      "font-size": [{ text: [isTypeStep] }],
      h: [{ h: [isControlSize] }],
      w: [{ w: [isControlSize] }],
      size: [{ size: [isControlSize] }],
      "min-h": [{ "min-h": [isControlSize] }],
      "min-w": [{ "min-w": [isControlSize] }],
      shadow: [{ shadow: [isSemanticShadow] }],
    },
  },
});
