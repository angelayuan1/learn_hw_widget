# Cauchy–Schwarz Inequality Widget

This is a drop-in, framework-agnostic widget that visually demonstrates the Cauchy–Schwarz inequality using Harvard‑Westlake's admin style tokens.

## Files
- `index.html`: Demo page (links the shared `styles/admin.css` for exact styling)
- `widget.js`: Pure JS logic and canvas rendering
- `../../styles/admin.css`: Extracted stylesheet from `https://learnhw.web.app/admin`

## Embed into learn.hw.com
Assuming the math widget area can render HTML/JS:

1. Ensure the admin stylesheet is loaded globally on the page (it already is in admin). If not, include:
   ```html
   <link rel="stylesheet" href="https://learnhw.web.app/assets/index-DGT0gdx8.css">
   ```
   Or add the provided `styles/admin.css` to your build and import it once.

2. Inject the markup from `index.html` inside your math widget container (only the `.page .container` inner content is necessary). Load `widget.js` after the markup.

3. No external dependencies; the widget adapts to your theme via CSS variables (`--hw-red`, `--hw-gold`, `--hw-black`, etc.).

## Local preview
Open `index.html` in a browser, or serve the repo with any static server.

## Notes
- The visualization uses a responsive canvas and shows: vectors `u`, `v`, the projection of `v` onto `u`, the angle between them, and a live comparison of `|⟨u, v⟩|` vs `∥u∥·∥v∥`.
- Toggle “Lock to equality” to make vectors colinear and observe equality cases.

