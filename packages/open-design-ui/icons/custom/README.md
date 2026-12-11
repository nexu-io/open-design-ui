# Custom Icons

Place Open Design custom SVG icons in this directory (for example, `open-design-mark.svg`).

## Rules

- File names must be lowercase `kebab-case.svg` (e.g. `open-design-mark.svg`).
- Each file is exported from `open-design-ui/icons` with an `Od` prefix in PascalCase (`open-design-mark.svg` -> `OdOpenDesignMark`), avoiding collisions with Remix Icon `Ri*` exports.
- Use a square `viewBox` (preferably `0 0 24 24`) and only monochrome vector primitives (`path`, `circle`, `rect`, `line`, `polyline`, `polygon`, `ellipse`).
- Do not hardcode raw colors (`#hex`, `rgb(...)`, `hsl(...)`); rely on `currentColor` or `none` so icons automatically adapt to light/dark semantic tokens.
- Run `npm run icons:generate` after adding, updating, or removing a custom SVG.
