# Compact trackers and deeper ink-blue polish

## Overview
Refine the Quran, Skills, and Finance experiences for faster mobile use, and tune the app palette toward the darker blue shown in the reference image without changing existing data.

## Quran tracker
- Add a horizontal, scrollable Juz selector for all 30 ajza, with compact progress counts on each selection.
- Organize the 114-surah tracker by the surahs contained in the selected Juz, using accurate canonical Juz-to-surah coverage; surahs spanning multiple ajza remain linked to the same saved progress.
- Place the surah rows inside a fixed-height, vertically scrollable tracker so the full list no longer expands the page.
- Preserve search, reading/revision/memorisation filters, ayah progress, and all current saved Quran records.

## Skills and abilities
- Convert category filters into a single horizontal scrolling rail instead of a wrapping wall of pills.
- Put both the skill-library suggestions and tracked skills inside compact, bounded vertical scrolling regions.
- Keep adding, deleting, practice checks, category filtering, and level sliders unchanged while tightening mobile dimensions.

## Finance accounts
- Rebuild each account row as a responsive editor: clear labels, full-width account name, balanced type/balance fields, and a stable icon delete control.
- Prevent overflow and compressed controls on phone widths while keeping a denser single-row layout where space allows.
- Polish the add-account action and correct the overview’s safe-to-spend calculation so displayed planning totals remain consistent.

## Theme and reliability
- Replace the current bright light-blue accent with a deeper muted steel/periwinkle blue inspired by the attached screenshot, while retaining ink navy, cool grey surfaces, and accessible contrast in both themes.
- Apply the revised semantic tokens consistently to selected tabs, controls, focus rings, charts, and schedule accents.
- Resolve the authenticated-shell hydration mismatch without changing navigation or saved theme behavior.

## Validation
- Verify type safety and test Quran, Skills, and Finance interactions at the current mobile viewport plus desktop width.
- Confirm the scrolling regions remain usable, account fields do not overflow, theme contrast is clear, saved progress still updates, and no hydration/runtime errors remain.

## Technical details
- Keep persistence keys and data shapes unchanged.
- Store canonical Juz coverage as static Quran metadata and derive Juz completion from existing per-surah progress.
- Use existing semantic Tailwind tokens and shared controls; no uploaded screenshot will be embedded in the app.
