# Icon Rules

- **Components are icon-library agnostic.** `Button` (`icon`) and `IconButton` (`icon`) accept any `ReactNode` (`lucide-react`, `@remixicon/react`, inline SVG, etc.).
- **Mark decorative icons `aria-hidden="true"`.** For `IconButton`, name the action via `aria-label` on the button itself.
- **Do not import app-specific icon packs into `packages/open-design-ui/src/`.** Shared controls stay zero-icon-dependency at runtime.
