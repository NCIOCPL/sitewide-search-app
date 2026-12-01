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

# Updated-ticket term alignment — 2026-12-03

## Coverage and fixture changes

- Retained **six explicit modules / 54 scenarios / 156 captures**, all labels,
  capture options, responsive exclusions, and hover-only pagination behavior.
- Updated English best bets to `cancer risk assessment tools`, English definition
  to `breast cancer`, Spanish definition to `cáncer de mama`, and both NCI-Connect
  languages' result/interaction states to `cancer risk assessment tools`.
  Their `xyz` no-results cases are unchanged. DCEG `cancer`, DCCPS/multisite
  `tumor`, combined-panel terms, and Spanish best bets already matched.
- Kept Cancer.gov's plain-result cases and interaction starting states as
  **supplemental**, not ticket-specified keywords. The updated ticket leaves
  plain-result terms unspecified.
- Added only the missing explicit featured responses and documented synthetic
  data. Both breast-cancer search fixtures retain their original placeholder
  record and totals, adding 19 unique-URL mock records; added Spanish records
  are localized. English glossary text is visibly marked nonclinical mock data,
  with no invented pronunciation/audio. Existing Spanish glossary data is
  unchanged. English NCI-Connect preserves its risk-assessment fixture's first
  20 records and total 1,652; Spanish maps the literal query to a copy of its
  existing Spanish `tumor` payload. See [provenance](../support/mock-data/README.md).
  Unused older fixtures and unrelated later-page data were not changed.
- Retained the original English risk-assessment data's text-encoding artifacts
  and DCEG-based microsite records rather than silently cleaning or replacing
  their content. The fixture payloads do not prove production search relevance.

## Checks and reference review

- **7 configuration checks** passed normally and with the Spanish NCI-Connect
  module filter. Updated assertions require the new term matrix, explicit fixture
  files, glossary language/identity, and documented synthetic fixture contracts.
- **75 browser readiness checks** passed using
  `node --test backstop_data/tests/readiness.test.js` against port 3005. Definition
  readiness checks API language/term and rendered term, with negative checks for
  each mismatch. The Spanish wrong-language summary check uses the new keyword
  and total, so only localization is wrong. The English mock definition's initial
  text and toggle are checked; existing font/network/focus/hover safeguards remain.
- Generated all candidates outside the reference directory. Verified the expected
  **49 affected captures**, reviewing 15 full-height result captures in slices and
  34 interaction capture tops. Pixel checks show all 34 interaction bodies and
  dimensions match their corresponding result baseline outside the reviewed top
  280px. Checked terms, panel combinations, localized chrome, mock text, long-query
  wrapping, focus, hover, suggestions, bottom pagination, and app-only crops.
- **46 reference PNGs changed; 110 remained byte-identical**, verified by SHA-256.
  All 107 out-of-scope captures are unchanged. The other three are Spanish
  matching-autosuggest captures: the dropdown covers the changed query/summary,
  while input `bre`, suggestions, result body, and geometry are unchanged. Their
  new starting API query is still checked before typing. These references were
  reviewed but not needlessly rewritten. No screenshot-only styling was added;
  the previously recorded mobile pager overflow remains unchanged.
- Two consecutive unchanged full comparisons passed **156/156**, with **0.00%
  maximum mismatch** each:

  ```sh
  testBaseUrl=http://localhost:3005 npm run backstop:test
  testBaseUrl=http://localhost:3005 npm run backstop:test
  ```

  Reports: `regression_tests/20261203-132711/report.json` and
  `regression_tests/20261203-132910/report.json` (generated/ignored).

- Targeted tooling ESLint, Prettier, and `git diff --check` passed. Existing native
  macOS ARM64 / pinned Chromium and font resources were retained; reference
  metadata records this update date. No packages were installed or upgraded.

## Explicit remaining gap

**Actual Drupal-hosted captures are not covered.** This update validates standalone
preview configurations, not Drupal host markup, attached assets, or theme styles.
That updated-ticket requirement remains a separate follow-up by agreement; do not
report this suite as completing Drupal integration coverage.

No production application source, preview cfg settings, development proxy,
dependency manifests/lockfile, CI workflows, or Drupal repository files changed.
No Cypress, Drupal, or aggregate `npm test` commands ran. Previous validation
records above are preserved as history.

# Desktop-UA migration and mobile label fix — 2026-12-08 (superseded capture policy)

## Implementation and baseline regeneration

- Management selected a fixed desktop Chrome HTTP UA header with live Google
  Fonts. Removed stylesheet interception, its helper, the snapshot, and its
  refresh instructions. `onBefore.js` uses `page.setExtraHTTPHeaders()` before
  navigation with Chrome/159.0.8154.6. Navigator UA and client hints remain the
  headless browser defaults. Network fencing, API fixtures, required-font
  readiness, hover state, viewports, dimensions policy, and mismatch thresholds
  are unchanged.
- Preserved pre-existing edits in `public/__nci-dev__common.css`, `public/index.css`,
  and `src/styles/ncids-application-page.scss` byte-for-byte. The references include
  those font-smoothing and pager changes; they are not a UA-only visual update.
- Review found Spanish mobile results-per-page label clipping from the existing
  pager edits. At the user's explicit request, fixed it in the owning component's
  `search-results-list.scss`: allow the translated text to wrap and prevent the
  select from shrinking. No markup/translation changes, DOM manipulation, or
  screenshot-only styling were used. New browser checks verify the select and
  text fit every configured viewport in all six configurations.
- Regenerated and replaced **all 156 reference PNGs**, after the clipping fix.
  All baseline stylesheet responses matched SHA-256
  `6afb009db1361ce3b058d362da2175e23fbbe63c816331252ed3ec2b36e74950`;
  all 138 sampled result descriptions rendered OpenSans-Regular at computed
  weight 400. The 18 no-results captures have no description element. The live
  response and three font-binary hashes are recorded in the reference environment
  as observations, **not pins**.
- Generated candidates outside the repository before promotion. Reviewed result
  tops/bottoms across configurations and viewports, all no-results states, and the
  fixed Spanish mobile label. Pixel checks of all 156 post-fix images confirm
  they are identical to the initial regular-font candidates outside the final
  300px; no-results images are entirely identical. The promoted candidates
  contain no sampled OpenSans-Light fonts. All 156 PNG file hashes changed from
  the previous baseline. Failed comparison images were not promoted.

## Important counterevidence: UA alone does not prevent font variability

- The December 7 and December 8 90-capture header-only experiments passed in both
  default and desktop-UA arms. Those earlier results were inconclusive because
  the original issue did not reproduce in the search-hover subset.
- An expanded **full 156-capture diagnostic comparison failed: 149 passed /
  7 failed**, before the clipping fix. Nine captures received alternate CSS
  SHA-256 `05ddb17b2f764b97f4aa4f3c15305623764177cdc8d10b50b4fe441f69a05de6`;
  seven rendered OpenSans-Light descriptions at computed weight 400 and failed
  with 0.76%–1.41% mismatch. The other two alternate-CSS responses were no-results
  captures, which passed. All reference/test dimensions matched.
- All 624 Google CSS/font request headers per diagnostic run used the desktop UA.
  Chromium outgoing wire-header events also confirmed the exact desktop UA on
  **each failing stylesheet request**. Both stylesheet variants had the same
  recorded UA and client-hint request headers. This demonstrates that the HTTP
  UA header alone does not eliminate external font variability.
- Failures: Cancer.gov Spanish combined panels (tablet), Cancer.gov Spanish
  input focus (desktop), DCCPS results (tablet), DCCPS Next hover (desktop), DCEG
  Next hover (tablet), NCI-Connect English input focus (tablet), and NCI-Connect
  English empty autosuggest (mobile).
- A separate readiness validation overlapped that diagnostic comparison. The final
  normal Backstop comparison ran with no concurrent browser checks and still
  failed, as recorded below. Keep the diagnostic failures as counterevidence even if later runs
  pass; do not approve alternate-font diffs or call the UA a guaranteed fix.

## Final verification

- All **7 configuration + 81 browser readiness checks passed (88 total)** after
  the mobile fix. The live-font check requires a real Google stylesheet response,
  verifies desktop headers on CSS/font requests, and checks that navigator UA
  and client hints remain headless defaults. Missing-font and blocked-API
  negative checks remain. Six new checks cover results-per-page layout at all
  three viewports for all configurations.
- Final **normal full Backstop run failed: 151 passed / 5 failed**, with no
  concurrent browser checks. All 156 capture dimensions matched their new
  references; maximum mismatch was 1.38%. Failures were Cancer.gov Spanish plain
  results (tablet), combined panels (desktop), matching autosuggest (desktop),
  empty autosuggest (desktop), and DCCPS Next hover (desktop). The second planned
  normal comparison was not run after this failure; there was no retry-to-green.
  Command: `testBaseUrl=http://localhost:3005 npm run backstop:test` (via the normal
  managed runner). Report: `regression_tests/20261208-120737/report.json`.
- All 156 promoted reference hashes remained unchanged during the normal
  comparison. No failed differences were approved and no thresholds relaxed.
  **The requested source/reference changes are present, but the visual suite is
  not green.** Management's selected UA policy remains in the working tree;
  pinning was not silently restored. The earlier instrumented failures demonstrate
  that this policy cannot be described as a complete fix for font variability.
- Tooling ESLint, changed-JavaScript/docs Prettier checks, and `git diff --check`
  passed. Node 26.7.0 and existing Playwright Chromium 159.0.8154.6 were retained.
  No packages, API fixtures, scenarios, mismatch thresholds, or CI workflows
  were changed. No Cypress, Drupal, or aggregate `npm test` commands ran.
- The earlier Drupal integration gap remains. These are fixture-backed standalone
  captures, not Drupal-hosted pages. No Drupal repository files were changed.

Temporary diagnostics:
`/private/tmp/sws-ua-rollout-bb1vz3zl/rollout-summary.json`, `evidence.jsonl`,
`assets/`, `promoted-references.json`, `post-fix-review.json`,
`candidate-report/index.html`, and `post-fix.log`. These machine-local assets are
not committed fixtures. The normal report is `backstop_data/html-report/index.html`.

# Font pin restored — 2026-12-08

At the user's request, restored the reviewed Google Fonts stylesheet pin and
removed the desktop-UA override after the full-suite failures recorded above.
This supersedes the desktop-UA capture policy, not the mobile layout fix or the
refreshed reference images.

- Restored `pinStylesheet`, its `onBefore.js` call, the original `fontStylesheet`
  configuration, snapshot/provenance files, and the snapshot's formatter exclusion.
  These capture-policy files are byte-identical to the original committed versions.
- Removed `captureUserAgent`, `fontStylesheetUrl`, and the HTTP header override.
  The browser uses its default UA; navigator UA and client hints are not modified.
- Updated the readiness regression to assert the stylesheet response is exactly
  the pinned snapshot and CSS/font request headers match the browser's default
  navigator UA. Retained the six responsive results-per-page checks and the
  component CSS fix for the Spanish mobile label.
- The restored snapshot SHA-256 is
  `6afb009db1361ce3b058d362da2175e23fbbe63c816331252ed3ec2b36e74950`, identical to
  the live CSS used for the 156 refreshed regular-font references. References
  were retained, not regenerated or approved again. Font binaries still load
  live from `fonts.gstatic.com`; required-font checks and network fencing remain.
- All **88 configuration/readiness checks passed** with pinning restored.
- Two consecutive full normal Backstop comparisons passed **156/156 each**
  (**312/312 visual captures**, **0.00% maximum mismatch**), with no concurrent
  browser checks. The managed local preview was started once; readiness and each
  comparison completed before the next browser run began. Reports for both
  comparisons are preserved in the temporary restoration directory.
- Verified all **156 refreshed reference PNG hashes remained unchanged** before
  and after validation. The mobile component fix and the three pre-existing
  style edits also retain their pre-restoration hashes. No new references or
  failed screenshots were approved during this restoration.
- Targeted tooling ESLint, changed-file Prettier checks, and `git diff --check`
  passed. Node 26.7.0, dependencies, browser version, and thresholds are unchanged.
- No Cypress, Drupal, or aggregate `npm test` commands, dependency changes, API
  fixture changes, threshold changes, or Drupal repository changes are involved.

Temporary restoration reports:
`/private/tmp/sws-restore-font-pin-e_2gr8on/`; the latest normal HTML report remains
`backstop_data/html-report/index.html`. Earlier failed-UA reports remain in
`/private/tmp/sws-ua-rollout-bb1vz3zl/` for comparison and are not approved baselines.
