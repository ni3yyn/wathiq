# Wathiq Light Aurora sections — QA report

## Scope and limitation

The provided ZIP contains a flattened source snapshot (24 files) with no `package.json`, no installed app dependencies, and several imported context, translation, asset, and data modules absent. Because of that, the original React application cannot be bundled or launched from this archive. Playwright/Chromium screenshots below come from a static responsive harness using the edited stylesheets and representative DOM for each lower-page section. They validate CSS/layout behavior, but are not a substitute for testing the full app's real JSX, translation content, live links, or interactions.

## Responsive and motion checks

Playwright/Chromium tested Arabic (RTL) and English (LTR) at 390px, 768px, and 1400px: all 6 cases had `documentElement.scrollWidth`, `body.scrollWidth`, and `#content.scrollWidth` equal to the viewport width (no horizontal overflow). Repeated `#content` background tiles were sampled across the 1500px boundary at five x positions; sampled pixels at y=1499/1500 and y=2999/3000 matched exactly (`#F8FAF5`, per-channel delta 0), so there was no visible tile seam at those sample points.

With `prefers-reduced-motion: reduce`, ticker and blog animations, card entrance animations, map drawing, and citation-rule drawing all resolve to `animation-name: none`. The blog cards wrap into a static layout, the ticker's duplicate track is hidden, and the routine status-bar feedback is opacity-only. There was no horizontal overflow in reduced-motion mode either.

## Contrast checks

WCAG contrast ratios calculated for the specified token colors:

| Foreground | Background | Ratio |
|---|---|---:|
| `#14352B` ink | `#F8FAF5` ivory | 12.70:1 |
| `#4F6D60` muted text | `#F8FAF5` ivory | 5.42:1 |
| `#047857` accent text | `#F8FAF5` ivory | 5.22:1 |
| `#047857` badge text | composited mint chip (`#ECF8EE`) | 5.02:1 |
| `#B45309` gold/warn text | `#F8FAF5` ivory | 4.78:1 |
| `#B45309` warn text | composited 2% warning tint (`#F7F7F0`) | 4.67:1 |
| `#6D28D9` violet text | `#F8FAF5` ivory | 6.76:1 |
| `#E11D48` danger icon | `#F8FAF5` ivory | 4.47:1 (used for icons; above the 3:1 icon target) |
| `#022C22` button text | `#10B981` mint fill | 5.97:1 |

## CSS hygiene counts

Counts across the six edited/added CSS files (`SearchHomePage.css`, `BentoFeaturesSection.css`, `TreasureMapSection.css`, `ScientificCitationsSection.css`, `NewsTicker.css`, `HomeEditorialSections.css`):

- `backdrop-filter` string occurrences: **2** in `SearchHomePage.css`, corresponding to standard + WebKit declarations on the single fixed docked-search surface; **0** in the repeated/animated section styles.
- `!important`: **0**.
- `[style*=` selectors: **0**.
- `:has()` selectors: **0**.
- CSS parse errors: **0** in all six stylesheets.
- JSX syntax transpile errors: **0** in `SearchHomePage.jsx`, `BentoFeaturesSection.jsx`, `TreasureMapSection.jsx`, and `ScientificCitationsSection.jsx`.

## Files changed

- `SearchHomePage.jsx`
- `SearchHomePage.css`
- `BentoFeaturesSection.jsx`
- `BentoFeaturesSection.css` (new)
- `TreasureMapSection.jsx`
- `TreasureMapSection.css`
- `ScientificCitationsSection.jsx`
- `ScientificCitationsSection.css`
- `NewsTicker.css`
- `HomeEditorialSections.css` (new)

## Not verified

The actual React build, runtime import resolution, real translation strings at every breakpoint, the production app's interaction flows, and the existing hero/loader/report/header/docked-search transitions could not be exercised end-to-end from the supplied archive. `useSectionScroll` and `PAGE_TWEEN_MS` were left unchanged. The scroll-progress custom properties were localized to the elements that consume them rather than written on `document.documentElement`.
