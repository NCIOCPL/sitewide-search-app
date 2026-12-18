# Configuration visual regression tests

Native Node + BackstopJS + Playwright Chromium; **no Docker, Drupal, or Cypress**.
This checks the fixture-backed standalone app, not its integration with Drupal.
PRs use the shared Backstop workflow; the aggregate `npm test` command is unchanged.
The Linux baseline migration is **pending review**: committed references are still
macOS ARM64. See [PR testing and Linux baseline approval](#pr-testing-and-linux-baseline-approval).
The structure and viewports follow the [acceptance-tests configuration](https://github.com/NCIOCPL/cgov-digital-platform-acceptance-tests/blob/master/backstop.config.js),
but readiness is asserted instead of using a fixed capture delay.

## Setup and local diagnostics

The existing local commands remain available. With Linux CI as the target baseline
authority, native macOS comparisons may differ; do not replace Linux references
with locally recaptured macOS images. During migration, the existing PNGs still
describe the macOS environment in [reference-environment.json](reference-environment.json).

Use the Node/npm versions required by `package.json` (`nvm use` reads `.nvmrc`):

```sh
nvm use
npm ci
npm run backstop:install
npm run backstop:test
npm run backstop:report
```

`backstop:install` resolves Playwright **from Backstop's dependency tree**, then
installs that version's Chromium. Do not substitute a global Playwright or your
system Chrome. On Linux, Playwright may also require its documented OS browser
dependencies. Browser downloads live in Playwright's user cache.

Backstop eagerly imports its Puppeteer engine even when using Playwright. The
scoped `overrides.backstopjs.puppeteer` pins the repository's existing Puppeteer
version: Backstop's older dependency crashes on Node 26 via `yargs/yargs`.
Puppeteer is **not** the capture engine. Recheck the override when upgrading Backstop.

Reference and test commands start `start:silent`, wait for the preview, run
Backstop, and stop the server using the existing `start-server-and-test` package.
They need a **free port**; they do not reuse an existing preview server. Default:
`http://localhost:3000`. An alternative local HTTP origin sets the preview port too:

```sh
testBaseUrl=http://localhost:3005 npm run backstop:test
```

Keep the preview's default `HOST` configuration. `testBaseUrl` must use localhost
or a loopback IP, not a live deployment. All capture APIs are local fixtures.
Google Fonts binaries are allowed and required, so captures need internet access
to `fonts.gstatic.com`. The selected Google `@font-face` stylesheet is pinned in
[`fixtures/google-fonts.css`](fixtures/google-fonts.css); see its [provenance](fixtures/README.md).
Missing font faces are errors,
not a reason to approve fallback typography. Other external shell assets are
blocked; the mock header, breadcrumb, and footer are outside the captured region.

## Coverage and capture contract

Captures include the **entire `#NCI-app-root`**, including content below
the viewport, at desktop **1025×600**, tablet **650×900**, and mobile **320×800**.
Backstop's automatic document-sized viewport resize is disabled to preserve
responsive behavior. Matching uses `misMatchThreshold: 0.1` (percent), except
search-button hover scenarios use `0.01` to detect small styling differences
that can fall below the default full-app capture threshold. All captures use
`requireSameDimensions: true`.

Each configuration in `public/index.html` has one explicit scenario module.
Scenario labels are retained across ticket updates; references for intentionally
changed terms are reviewed and replaced selectively. Scenarios remain explicit
within those modules, not generated or registered elsewhere.

| File                               | cfg | Configuration       | Plain/interaction keyword      | Scenarios | Captures |
| ---------------------------------- | --- | ------------------- | ------------------------------ | --------- | -------- |
| `scenarios/cancer-gov-english.js`  | 0   | Cancer.gov English  | `dceg`                         | 11        | 32       |
| `scenarios/cancer-gov-spanish.js`  | 1   | Cancer.gov Spanish  | `investigación del cáncer`     | 11        | 32       |
| `scenarios/dceg-results.js`        | 2   | DCEG                | `cancer`                       | 8         | 23       |
| `scenarios/nci-connect-english.js` | 3   | NCI-Connect English | `cancer risk assessment tools` | 8         | 23       |
| `scenarios/nci-connect-spanish.js` | 4   | NCI-Connect Spanish | `cancer risk assessment tools` | 8         | 23       |
| `scenarios/dccps-results.js`       | 5   | DCCPS               | `tumor`                        | 8         | 23       |

Cancer.gov English and Spanish cover all featured-panel combinations alongside
ordinary search results:

| State                    | English                        | Spanish                       |
| ------------------------ | ------------------------------ | ----------------------------- |
| Plain, no panels         | `dceg`                         | `investigación del cáncer`    |
| Best bets, no definition | `cancer risk assessment tools` | `Medicamentos para el cancer` |
| Definition, no best bets | `breast cancer`                | `cáncer de mama`              |
| Best bets and definition | `tumor`                        | `carcinoma`                   |

The updated ticket specifies the three featured-panel terms above in each
language, DCEG `cancer`, multisite/DCCPS `tumor`, and rare-brain/spine
`cancer risk assessment tools`. The latter literal query is tested in **both**
NCI-Connect languages by agreement. The ticket leaves plain-result keywords
unspecified: `dceg` and `investigación del cáncer` remain **supplemental** Cancer.gov
coverage and the starting states for its independent interaction captures.

Synthetic data fills the new-term fixture gaps; these are not authentic API
snapshots. The English breast-cancer definition is visibly marked nonclinical
mock text without invented pronunciation/audio. The English risk-assessment
microsite fixture reuses DCEG records, and the Spanish one reuses that microsite's
Spanish `tumor` records. Correct request filtering is asserted; these payloads do
not establish production search relevance. See the fixture provenance below.

The four microsite configurations cover plain results only: their featured APIs
remain disabled. All six also cover `xyz` no results and six independent
interactions starting on plain results: input focus, search-button hover,
page-2-button hover, Next hover, `bre` suggestions, and `xyz` empty suggestions.
Normal result captures verify the input is **unfocused**. Suggestions preserve
focus and never submit; hover never navigates. Pagination coverage is hover-only,
not page-two navigation. Next-hover excludes mobile because NCIDS hides that
control at 320px; all other scenarios use all three widths.

Total: **54 scenarios / 156 screenshots**. Each module owns its `testPath`,
selectors, viewports, overlay exclusions, mismatch threshold, dimension
requirements, expected `panels`, and optional `action`, `suggestion`, and
`noResults`. The root config only expands the local URL and supplies shared
engine/report settings.

The fixed preview-only `.jm-wrapper` switcher and mock footer's return-to-top
control are removed from capture pages so they cannot overlap the app crop.
Neither participates in app layout. Hidden app controls are never forced or restyled.

`public/index.html` remains the source of application settings: the scenario's
`cfg` selects the language, collection, title, dictionary, and site filters.
`onBefore.js` installs a lazy `window.INT_TEST_APP_PARAMS` getter before app
initialization. It resolves after the inline preview script assigns `APP_PARAMS`,
redirecting only transport settings to same-origin fixture APIs. Disabled
best-bets/glossary endpoints stay `null`; no language or content settings are
overridden. It never sets `window.Cypress` or changes production initialization.

Data comes from `support/mock-data` through `support/src/setupProxy.js`;
no live APIs are used. Every selected enabled endpoint has an explicit fixture,
including empty search/best-bets/glossary responses. Configuration tests fail if
one is missing, rather than treating the proxy's missing-file fallback as valid
empty data. Autosuggest supports `bre` and `xyz` for `cgov`/`doc` and `en`/`es`;
unknown terms, collections, and languages return 404. See the
[search fixture provenance](../support/mock-data/README.md) for synthetic additions.
DCCPS uses the existing nine-site fixture, and readiness checks all nine actual
request filters, not just the fixture server's site count.

Readiness verifies the selected configuration and heading, completed successful
responses for enabled APIs, collection/language paths, site filters, paging
parameters, rendered result counts, localized summary, featured panels, glossary
language/term identity, and the displayed definition term.
No-results responses must explicitly report zero total results, with no results
summary or pagination. Autosuggest must finish its successful response and render
the matching collection/language fixture, including a hidden completed-empty
listbox for `xyz`. Focus and hover states are asserted before capture.
Requests to disabled featured APIs fail. Required Open Sans and Poppins faces
must load, and finite CSS animations and image decoding finish before capture.
Browser safety checks also require the results-per-page select and its translated
text to fit the app crop at every configured viewport; the label may wrap.
Nonlocal fetch/XHR/API traffic is aborted and fails with the rejected URL.
Production markup, accessibility, analytics, and styling are untouched.

## Fixtures: what they are and when to update them

A **fixture** is a saved response used instead of a live API request. For example,
`support/mock-data/Search/cgov/en/all/tumor_0-20.json` supplies the first 20 English
results for `tumor`. The preview proxy serves it locally, making repeated captures
predictable. Fixtures are inputs; `reference/` PNGs are the reviewed visual output.

There are two fixture locations:

- **API data:** [`support/mock-data/`](../support/mock-data/README.md) contains
  search, best-bets, glossary, and autosuggest JSON. A scenario's `testPath` selects
  the cfg and keyword; `public/index.html` supplies collection, language, and site.
- **Font stylesheet:** [`fixtures/google-fonts.css`](fixtures/README.md) pins the
  selected Google Fonts CSS response. It is not API data, and font binaries still
  download from Google. Follow that directory's refresh instructions only when
  deliberately changing fonts or reviewing a new font revision.

**Update API fixtures when** adding a scenario, changing its keyword/panel state,
or adapting to an intentional response-contract change—not merely because live
search results changed or a screenshot failed.

1. Locate the payloads using these paths relative to `support/mock-data/`:

   - Search: `Search/<collection>/<language>/<site>/<term>_0-20.json`.
     Multisite uses `Search/<collection>/<language>/multisite/<site-count>_<term>_0-20.json`.
   - Best bets: `bestbets/v1/BestBets/<collection>/<language>/<term>.json`.
   - Glossary: `glossary/v1/Terms/search/<dictionary>/<audience>/<language>/<lowercase-term>.json`.
   - Autosuggest: `Autosuggest/<collection>/<language>/<lowercase-input>.json`.

   Spaces and accents remain literal in filenames. Check the selected cfg's API
   settings: not all endpoints use the same collection, and microsites disable
   featured APIs.

2. Provide explicit payloads for every enabled endpoint, including empty states.
   Keep result counts/totals, language, term identity, and expected `panels`
   consistent. Do not rely on missing-file empty fallbacks. New autosuggest inputs
   also require updating the proxy's allowlist and related readiness expectations.
3. Record synthetic/copied data and its source in the
   [API fixture notes](../support/mock-data/README.md). These are deterministic UI
   examples, not evidence of current search relevance or official clinical text.
   Update the coverage assertions only when the agreed scenario contract changes.
4. Run the configuration checks, then compare affected scenarios:

   ```sh
   node --test backstop_data/tests/config.test.js
   npm run backstop:test -- --filter='Cancer.gov English results'
   ```

   Substitute the affected label/filter and run readiness checks as described
   below. If pixels intentionally change, use reviewed Linux CI artifacts as
   described under [PR approval](#pr-testing-and-linux-baseline-approval).
   Do not regenerate or approve references just to hide a failure.

## Deferred Drupal integration gap

These captures exercise `public/index.html` preview configurations, **not actual
Drupal-hosted pages**. Matching a Drupal configuration does not validate its
rendered host markup, attached assets, or theme styles. The updated ticket's
Drupal integration requirement is deferred to a separate follow-up; this suite
must not be reported as completing that requirement. No Drupal repository or
production initialization changes are part of this update.

## Filtering

The config and configuration tests recursively discover `scenarios/**/*.js`;
there is no file list to maintain. Use descriptive filenames and export an array
of one or more scenarios from each module. Renaming or nesting a module needs no
config/test registration; preserve its labels and capture options to keep using
existing reference images. `cfg` is selected by `testPath`, not the filename.
Application-specific readiness expectations remain in the readiness tests.

Select files with an environment glob (quote it so the shell does not expand it);
Backstop label regex filtering remains available:

```sh
BACKSTOP_SCENARIO_GLOB='backstop_data/scenarios/nci-connect-spanish.js' npm run backstop:test
npm run backstop:test -- --filter='Cancer.gov English results'
npm run backstop:reference -- --filter='NCI-Connect Spanish results'
```

An unmatched file glob fails explicitly. Keep labels unique and stable: they
form reference filenames. Use the same `testBaseUrl` and selection for capture
and comparison when overriding them.

## PR testing and Linux baseline approval

The caller uses `react-app-workflows@ticket/3-visual-regression-workflow` during
the pilot. Opening/updating a PR runs the shared visual job alongside build/tests;
the job discovers `backstop.config.js` automatically. Ordinary push/tag builds do
not run Backstop. Promotion of the shared workflow to `workflow/v3` is deferred.

CI uses `ubuntu-24.04` x64, `.nvmrc`, `npm ci`, and Chromium installed from
Backstop's own locked Playwright dependency. It manages the local preview on port
3000, runs this app's configuration/readiness safety tests, then the full
**54-scenario / 156-capture** comparison. Any safety/capture/comparison failure
blocks preview deployment; CI never approves or commits references.

### Reviewing an intentional UI change

1. Push the UI/scenario change to the PR. A new visible control or intentional
   color change can correctly fail comparison against old references. Add explicit
   scenarios if a new control needs additional open/focused/selected-state coverage.
2. Download the run's `backstop-results-<app-path-key>-<run-id>-<attempt>` artifact
   from GitHub Actions. Unzip it and extract its tar.gz into an empty review
   directory, **not over this checkout**. Keep the `backstop_data/` structure intact.
3. Open `backstop_data/html-report/index.html` there. Review all affected full-height
   reference/test/diff images, across all configurations and widths. Reject missing
   fonts/content, clipping, capture errors, and unexpected changes. The bundled
   `reference/` directory contains the old baseline, not approval candidates.
4. Check `backstop_data/ci/runner-environment.txt`, `capture-environment.json`, and
   `input-hashes.txt` against the PR code/environment you reviewed. Logs are in the
   same directory; setup failures may have no report. Use a clean checkout matching
   the tested code and ensure its `regression_tests/` contains **only** the chosen
   artifact's timestamp directory. Move any existing local runs aside first.
5. Copy that artifact's `regression_tests/<timestamp>/` into this checkout's
   `backstop_data/regression_tests/`, then promote **only reviewed changes**:

   ```sh
   # Example subset; the filter matches sanitized filenames, not scenario labels.
   npm run backstop:approve -- --filter='Cancergov_English_results'
   # Or, ONLY after reviewing every changed capture in the run:
   npm run backstop:approve
   git diff --stat -- backstop_data/reference/
   ```

   Approval copies Linux images and does not launch a browser, so it works on a
   Mac too. Do not run `backstop:reference` to recreate them on macOS. Check the
   promoted filenames, review their PNGs in Git, and ensure every expected changed
   image was promoted; broad UI changes may affect many configurations.

6. Commit approved `backstop_data/reference/` PNGs with the UI change. Update
   `reference-environment.json` whenever platform/browser/font provenance changes,
   using actual artifact metadata. Include the run URL and review context in the PR.
   Push again and require green CI before deployment. GitHub PR approval is separate
   from updating these visual references.

Do not approve stale runs or unexplained differences. Backstop approval operates
on the most recent local run and promotes changed/missing images, not necessarily
all 156. New scenarios without references also require explicit review. Removed
scenarios may leave obsolete reference PNGs; delete only files confirmed unused.

### Initial Linux migration: still pending

All committed PNGs and the original baseline metadata remain **macOS ARM64** until
reviewed Linux candidates are promoted. The new `ciMigration` field records this
pending state, not a completed Linux baseline. The first Linux run may fail and
block deployment; that is expected evidence, not a reason to relax thresholds.

Review **all 156** Linux candidates, including any that already pass. Promote the
reviewed differences (verify any unchanged reference is byte-identical to its
Linux candidate, or manually copy that reviewed candidate too). Update the
baseline record with the artifact's actual OS/image version, architecture, Node,
Backstop, Playwright/Chromium revision, font hash, capture counts, run URL, and
promotion date. Mark
`ciMigration.status` complete only after review and **two consecutive unchanged
full 156/156 Linux CI comparisons**. Re-run jobs against unchanged code for the
second comparison; do not capture again on macOS.

The pilot must also demonstrate an intentional visible regression producing red
CI, usable evidence, and blocked deployment, then restoration without approval and
a successful deployment gate. Hosted acceptance/run links are pending until those
runs actually occur. Native macOS captures are no longer the target authority.

## Local capture mechanics (diagnostic use)

Folder names are configured in `backstop.config.js`:

- `regression_tests/`: generated screenshots, diffs, and per-run reports (ignored).
- `tests/`: handwritten Node configuration and browser readiness tests (source code).
- `reference/`: reviewed baseline PNGs (kept in Git).

Reference PNGs in `reference/` belong in Git. Test images and HTML/CI reports do
not. The committed native **macOS ARM64** baseline is not assumed interchangeable
with Linux or Intel Mac captures. See [reference environment](reference-environment.json).
OS text rasterization, Chromium upgrades, and Google Fonts changes can alter images.
The Google stylesheet is pinned because identical live CSS URLs returned two
different Open Sans font binary sets during validation, producing noisy diffs
despite identical computed styles and layout. This freezes resource selection,
not app styling; the actual WOFF2 files are still downloaded from Google and
must load successfully. No special font-rendering launch flags are used.
The December 8 desktop-UA alternative was reverted after full runs reproduced
alternate CSS and OpenSans-Light despite verified desktop request headers. The
browser now uses its default UA with the reviewed stylesheet pin restored. The
mobile label fix and refreshed references are retained.
Use the same platform and pinned browser for like-for-like diagnostics. Authoritative
baseline changes use the Linux artifact process above, not macOS regeneration.

For local diagnostics (do not regenerate reviewed Linux references):

```sh
npm run backstop:test
npm run backstop:report
```

The HTML report provides reference/test images, mismatch percentage, and diff/
scrubber views. A failed comparison exits nonzero. Review the **whole image**,
including long result lists. Verify
fonts, panel combinations, wrapping, pagination, and the absence of mock shell
content. Do not approve capture errors or unexplained platform differences.

The retained local commands also support targeted diagnostic comparisons and
promotion; use the artifact process above for authoritative Linux changes:

```sh
npm run backstop:test -- --filter='Cancer.gov English results'
npm run backstop:report
# Only after reviewing the latest test images/diffs:
npm run backstop:approve -- --filter='Cancergov_English_results'
npm run backstop:test
```

Backstop's approval filter operates on **filenames** (spaces become underscores;
punctuation such as the dot in `Cancer.gov` is removed),
whereas test/reference filtering operates on labels. Approval promotes from the
most recent run under `regression_tests/`, not any older report you happen to have open. Review
`git diff` and the PNG changes; include updated environment metadata when changing
browser/platform. Never approve solely to make the test green.

## Safety checks

The Node-native readiness tests exercise all six configurations, localized summaries,
site-query validation, disabled APIs, missing fonts, incorrect panels, blocked live
API traffic, nonzero no-results totals, incorrect-language suggestions, unknown
autosuggest fixtures, wrong glossary language/term, incorrect displayed definition
terms, and deliberately held empty autosuggest responses for all
four collection/language combinations. Every scenario runs through the capture hook.
They do not run Cypress or Drupal tests. Against an already running preview:

```sh
# In one terminal:
npm run start:silent
# In another (match testBaseUrl if using another port):
node --test backstop_data/tests/*.test.js
```

The configuration-only checks need no preview server. They verify discovery,
the full coverage matrix (even when capture selection is filtered), responsive
exclusions, and explicit fixture availability/content:

```sh
node --test backstop_data/tests/config.test.js
```

Lint the tooling separately from application source:

```sh
npx eslint backstop.config.js scripts/backstop*.js backstop_data/engine_scripts/playwright/*.js backstop_data/scenarios/*.js backstop_data/tests/*.js
git diff --check
git ls-files -ci --exclude-standard
git check-ignore backstop_data/regression_tests/example.png backstop_data/html-report/index.html
# Must NOT be ignored:
git check-ignore backstop_data/reference/example.png
```

To smoke-test a visual failure without touching production files, start a local
preview, temporarily add a conspicuous `page.addStyleTag` in `onReady.js`, and
run one filtered comparison. Check the nonzero exit and visible diff in the
report, **restore the hook without approving**, then rerun unchanged. Do not leave
the temporary style or failed captures in references.

## Adding scenarios or copying the tooling

Keep JSDoc file headers on handwritten Backstop JavaScript and document named
helpers with parameters, return values, and relevant failure conditions. Scenario
arrays use the `ScenarioDefinition` type documented in `app.js`; generated reports
are not handwritten tooling.

1. Add an array-exporting module under `scenarios/`, or extend an existing one.
   Specify a stable label, `testPath` selecting `cfg` and `swKeyword`, capture
   options, and expected `panels`. Derive the keyword from the URL, not a second field.
2. Add deterministic fixture data before capturing. Check each enabled endpoint:
   a keyword can have search results independently of featured panels.
3. Keep application settings in the preview cfgs and capture options in scenarios.
   Keep transport overrides, app selectors, fonts, and readiness in
   `engine_scripts/playwright/app.js`. Do not change production DOM/styles for screenshots.
4. Keep `browser-actions.js` independent of app components; it contains the
   reusable network fence, response waiting, font validation, and rendering waits.
5. Generate and review every applicable viewport, then run two unchanged comparisons.

For another app, adapt the root config, app-specific hooks, fixtures, scenarios,
and ignore rules; do not copy these reference PNGs or generated reports. Supply
the shared workflow's local-preview/Backstop path contract, then establish a
fresh reviewed Linux baseline. The shared workflow does not require copying
`scripts/backstop*.js`; those remain optional local conveniences. Do not publish
the app's test harness as a shared package. Real Drupal integration remains out
of scope.
