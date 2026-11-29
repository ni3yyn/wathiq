# Homepage scroll-performance patch — QA report

## Changes applied

- The hero-to-content tween now reads the content boundary through the existing cache during animation, instead of forcing a new layout measurement on every animation frame. The 640 ms tween and easing are preserved.
- Non-passive `wheel` and `touchmove` listeners are armed only at the hero/content snap edge or during the tween. Once native content scrolling is underway, those listeners are removed so touch scrolling and momentum are browser-driven.
- Snap-settle timers are only scheduled when the scroll position is actually between the hero and content snap points.
- Scroll-progress work stops scheduling animation frames once the hero progress has saturated at the content boundary. The handler resumes when the user scrolls back into the hero, so the entrance effects and return transition still work.
- React state changes and fallback inline styles are guarded so they update only when a value changes. The modern CSS scroll-timeline path remains responsible for its own interpolation.
- The fixed aurora keeps the original gradient layers, colors, sizing, and viewport anchoring, but is now represented as a fixed paint layer instead of `background-attachment: fixed` on the long page wrapper.
- The global header scroll handler no longer reads `getComputedStyle()` on each scroll event and updates its React state only when the scrolled threshold changes.

## Validation performed

- JavaScript/JSX syntax pass: all 12 included `.js`/`.jsx` files parsed without diagnostics.
- CSS parse pass: all 11 included `.css` files parsed without errors.
- Manual source audit confirmed that the hero tween no longer passes `measureTop` into the per-frame target calculation and that normal below-hero scrolling no longer schedules the progress rAF or snap-settle timers.

## Remaining test limitation

The supplied ZIP is a source snapshot rather than a runnable project: it has no `package.json` and omits multiple imported app modules, including context, asset, translation/data and route dependencies. Therefore a complete React build, end-to-end interaction test, and real-device mobile performance comparison could not be performed from this archive. Please test the resulting files inside the full project on the affected mobile browser before production release.
