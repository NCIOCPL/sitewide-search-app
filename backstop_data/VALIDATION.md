# Baseline validation — 2026-12-02

## Descriptive filenames and discovery follow-up

- Renamed the six modules descriptively without changing labels, `testPath`,
  capture options, or the main config's recursive discovery.
- Configuration tests now discover module arrays, match scenarios by label,
  and derive capture counts. Temporary fixtures verify nested arbitrary names,
  multiple scenarios per module, differing capture options, and renaming that
  changes discovery order without requiring registration.
- All **4** configuration checks and **17** browser readiness checks passed.
  The full Backstop comparison passed **18/18** against unchanged references.
- Verified that all **18** reference filenames and SHA-256 hashes are unchanged.
  Targeted ESLint, Prettier, and `git diff --check` passed. No Cypress or Drupal
  tests ran; production code and dependencies are unchanged.

## Original baseline generation

The commands below retain the filenames used when those checks originally ran.
Use the current filenames in the [suite guide](README.md) for new runs.

Environment: [native macOS ARM64, Chromium 159.0.8154.6](reference-environment.json).
Port 3005 was used to avoid an existing preview on 3000.

- Replaced the previous suite with six configuration scenarios (`cfg=0`–`5`),
  each at desktop, tablet, and mobile widths: **18 references**.
- Generated candidate images outside the reference directory, then visually
  reviewed every image in full-height slices before promoting the baseline.
  Confirmed configuration headings, English/Spanish UI, expected featured panels,
  wrapping, full result lists, bottom pagination, and app-only crops without
  mock-shell overlays. The Cancer.gov English images are pixel-identical to the
  previous best-bets-and-definition references at all three widths.
- Two consecutive unchanged full comparisons passed **18/18** each:
  `testBaseUrl=http://localhost:3005 npm run backstop:test`.
- Combined file selection and a label containing spaces passed **3/3**:
  `testBaseUrl=http://localhost:3005 BACKSTOP_SCENARIO_GLOB='backstop_data/scenarios/cfg-4.js' npm run backstop:test -- --filter='^NCI-Connect Spanish results$'`.
- All **3** configuration checks and **17** browser readiness checks passed.
  These cover scenario-owned capture options, file discovery/local URLs, all
  six cfgs, localized summaries, exact site queries (including nine DCCPS values),
  both disabled featured APIs, pinned/missing fonts, incorrect panels, blocked
  live traffic, and waiting for an actual empty autosuggest response.
- Targeted tooling ESLint, Prettier, and `git diff --check` passed. No dependencies
  were installed or upgraded. Backstop 6 requires a root `viewports` array even
  when scenario arrays override it; the empty shared array is intentional.
- Production source, `public/index.html`, proxy behavior, CI workflows, aggregate
  `npm test`, accessibility, analytics, and styling are unchanged. No Cypress or
  Drupal tests ran. Pre-existing uncommitted tooling work was preserved.

The historical record below describes the replaced suite, not current coverage.

# Historical baseline — 2026-12-01 (superseded)

Environment: [native macOS ARM64, Chromium 159.0.8154.6](reference-environment.json).
Port 3005 was used to avoid an existing preview on 3000.

- Generated and visually reviewed all **34** reference images: five English
  results states and seven independent interactions, with the agreed two mobile
  Next omissions. Confirmed app-only crops, featured panels, responsive layout,
  focus/hover states, suggestions, page-two content, and bottom pagination.
- Two consecutive unchanged full comparisons passed **34/34** each. A further
  full comparison after the intentional-difference check also passed **34/34**.
- File selection plus a label containing spaces passed **3/3**:
  `BACKSTOP_SCENARIO_GLOB='backstop_data/scenarios/english-results.js' npm run backstop:test -- --filter='English no results'`.
- All **six** Node-native readiness tests passed: pinned stylesheet content,
  missing stylesheet, missing font binaries, incorrect panels, blocked live API
  traffic, and waiting for the completed empty autosuggest response.
- An external temporary validation hook made the no-results heading red on
  yellow. All three comparisons failed as expected (desktop **17.86%**, tablet
  **15.15%**, mobile **13.62%**). Reviewed the HTML reference/test/diff report.
  The normal hook was then used again; no temporary style exists in repository
  source. Reference PNG hashes were unchanged throughout this smoke test.
- Added JavaScript passed ESLint and Prettier; `git diff --check` passed.
  The modified proxy file retains exactly its **34 pre-existing lint errors**
  (7 unused-variable, 27 formatting), verified against `HEAD`; no new proxy lint
  errors were introduced. Unrelated proxy cleanup was intentionally excluded.
- Test images/reports are Git-ignored; reference PNGs, the font stylesheet
  snapshot, and tooling remain trackable. Prettier ignores generated output and
  preserves the upstream font CSS verbatim.
- No Cypress or Drupal tests ran. CI workflows, aggregate `npm test`, production
  initialization, application markup, analytics, accessibility, and styling were
  not changed.

See the [suite guide](README.md) for reproducible setup, capture, filtering,
approval, safety-test, and regeneration commands.

# Ticket coverage expansion — 2026-12-02

This expands (rather than replaces) the six configuration modules documented
above. Current coverage is **54 scenarios / 156 references**; the 18-reference
configuration-only baseline is now a retained subset.

## Changes and reference review

- Cancer.gov English and Spanish each cover plain, best-bets-only,
  definition-only, combined featured panels, and no results. Microsites retain
  their configured disabled featured APIs and add no-results coverage.
- Each configuration adds independent focus, search-button hover, page-2-button
  hover, Next-hover, matching autosuggest, and empty-autosuggest captures. Normal
  result captures assert no input focus; hover/autosuggest assert no navigation.
  Next-hover excludes mobile because the real control is hidden there. No
  page-two navigation scenarios were added.
- Reused existing fixture keywords and added only local data for missing states;
  see [fixture provenance](../support/mock-data/README.md). Spanish `carcinoma`
  now contains its original first 20 records instead of 21; its total is unchanged.
  Existing English search records within that Spanish fixture remain unchanged;
  the configuration's UI and featured panels are Spanish.
- Generated all 156 candidates outside the reference directory, using the same
  native macOS ARM64 / pinned Chromium environment. Reviewed the 18 new ordinary
  result captures in full-height slices, all 18 no-results captures, and all 102
  interaction capture tops at their applicable widths. Pixel checks confirmed
  every interaction's remaining full-height body and dimensions are identical
  to its corresponding plain-results capture; all changes lie within the top
  280 pixels. Focus outlines, hover treatments, localized suggestions, empty
  dropdowns, featured panels, result wrapping, bottom pagination, and app-only
  crops were checked without injecting application CSS.
- All 18 previously reviewed reference PNGs are byte-identical to their
  candidates, with original SHA-256 hashes verified before and after promotion.
  Only the 138 new reviewed PNGs were added; the original references were not
  rewritten. Existing 320px numbered-pager overflow remains visible, as in the
  unchanged baseline; no production layout fixes or screenshot-only masks were
  introduced. The suite guide and environment capture counts are updated.

## Completed checks

- All **6 configuration checks** passed, both normally and with
  `BACKSTOP_SCENARIO_GLOB='backstop_data/scenarios/nci-connect-spanish.js'`.
  These cover discovery/filtering, unique labels, the complete state/viewport
  matrix, and explicit fixture availability/content for every enabled endpoint.
- All **71 browser readiness checks** passed against the local preview on port
  3005, using `node --test backstop_data/tests/readiness.test.js`. They include
  every scenario, original network/font/panel/site-filter safeguards, nonzero
  no-results totals, wrong-language suggestions, unknown autosuggest routes,
  and held empty responses for all four collection/language combinations.
- Two consecutive unchanged full comparisons passed **156/156**, each with
  **0.00% maximum mismatch**:

  ```sh
  testBaseUrl=http://localhost:3005 npm run backstop:test
  testBaseUrl=http://localhost:3005 npm run backstop:test
  ```

  Reports: `regression_tests/20261202-163226/report.json` and
  `regression_tests/20261202-163423/report.json` (generated/ignored).

- Targeted tooling ESLint, Prettier, and `git diff --check` passed. The proxy
  retains exactly its **34 pre-existing lint errors** (27 formatting and 7
  unused-variable errors), checked against `HEAD`; no unrelated cleanup was made.
  Reports/test screenshots remain ignored and reference PNGs remain trackable.
- No Cypress, Drupal, or aggregate `npm test` commands ran. Production application
  source, preview cfg settings, styling, accessibility, analytics, dependency
  manifests/lockfile, and CI workflows are unchanged. No packages were installed
  or upgraded. The development proxy's only logic change is accepting the
  additional local autosuggest collection/language combinations.
