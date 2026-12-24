---
"open-design-ui": patch
---

Restore `--od-font-display` (and its `--motion-font-display` compatibility alias / Tailwind `font-display`) to the sans-serif product display stack (`Albert Sans`, `PingFang SC`, `Microsoft YaHei`, `system-ui`, `sans-serif`) so downstream product headings do not render in serif/Songti. Move the v33 editorial/campaign serif stack (`DM Serif Text`, `Georgia`, `Songti SC`, `serif`) to a dedicated `--od-font-serif` / Tailwind `font-serif` token and update `BendSlider` and the Typography docs accordingly.
