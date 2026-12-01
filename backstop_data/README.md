# Configuration visual regression tests

Native Node + BackstopJS + Playwright Chromium; **no Docker, Drupal, or Cypress**.
This checks the fixture-backed standalone app, not its integration with Drupal.
CI workflows and the aggregate `npm test` command are deliberately unchanged.
See the [baseline validation record](VALIDATION.md) for completed checks.
The structure and viewports follow the [acceptance-tests configuration](https://github.com/NCIOCPL/cgov-digital-platform-acceptance-tests/blob/master/backstop.config.js),
but readiness is asserted instead of using a fixed capture delay.

## Setup and everyday use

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
responsive behavior. Matching uses `misMatchThreshold: 0.1` (percent) and
`requireSameDimensions: true`.

Each configuration in `public/index.html` has one explicit scenario module.
Existing results labels and their 18 references are retained; scenarios are added
within those modules, not generated or registered elsewhere.

| File                               | cfg | Configuration       | Plain/interaction keyword  | Scenarios | Captures |
| ---------------------------------- | --- | ------------------- | -------------------------- | --------- | -------- |
| `scenarios/cancer-gov-english.js`  | 0   | Cancer.gov English  | `dceg`                     | 11        | 32       |
| `scenarios/cancer-gov-spanish.js`  | 1   | Cancer.gov Spanish  | `investigación del cáncer` | 11        | 32       |
| `scenarios/dceg-results.js`        | 2   | DCEG                | `cancer`                   | 8         | 23       |
| `scenarios/nci-connect-english.js` | 3   | NCI-Connect English | `tumor`                    | 8         | 23       |
| `scenarios/nci-connect-spanish.js` | 4   | NCI-Connect Spanish | `tumor`                    | 8         | 23       |
| `scenarios/dccps-results.js`       | 5   | DCCPS               | `tumor`                    | 8         | 23       |

Cancer.gov English and Spanish cover all featured-panel combinations alongside
ordinary search results:

| State                    | English      | Spanish                       |
| ------------------------ | ------------ | ----------------------------- |
| Plain, no panels         | `dceg`       | `investigación del cáncer`    |
| Best bets, no definition | `ctep`       | `Medicamentos para el cancer` |
| Definition, no best bets | `metastasis` | `tumor`                       |
| Best bets and definition | `tumor`      | `carcinoma`                   |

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
parameters, rendered result counts, localized summary, and featured panels.
No-results responses must explicitly report zero total results, with no results
summary or pagination. Autosuggest must finish its successful response and render
the matching collection/language fixture, including a hidden completed-empty
listbox for `xyz`. Focus and hover states are asserted before capture.
Requests to disabled featured APIs fail. Required Open Sans and Poppins faces
must load, and finite CSS animations and image decoding finish before capture.
Nonlocal fetch/XHR/API traffic is aborted and fails with the rejected URL.
Production markup, accessibility, analytics, and styling are untouched.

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

## Review and deliberate approval

Folder names are configured in `backstop.config.js`:

- `regression_tests/`: generated screenshots, diffs, and per-run reports (ignored).
- `tests/`: handwritten Node readiness tests (source code).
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
Use the same platform and pinned browser for routine comparisons; establish a
separately reviewed baseline before changing platforms.

For initial generation or an intentional full regeneration:

```sh
npm run backstop:reference
npm run backstop:test
npm run backstop:report
# Review every scenario at every viewport; then repeat unchanged:
npm run backstop:test
```

The HTML report provides reference/test images, mismatch percentage, and diff/
scrubber views. A failed comparison exits nonzero. Review the **whole image**,
including long result lists. Verify
fonts, panel combinations, wrapping, pagination, and the absence of mock shell
content. Do not approve capture errors or unexplained platform differences.

For a deliberate change, prefer a test and filtered approval over blindly
regenerating everything:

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
autosuggest fixtures, and deliberately held empty autosuggest responses for all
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

To copy to another app, copy the root config, `scripts/backstop*.js`, and the
`backstop_data` tooling (not reports or these reference PNGs). Add Backstop and
the npm commands/ignore rules, adapt `app.js`, scenarios, capture root, preview
start command and fixtures, then establish a fresh platform-specific baseline.
Do not publish this as a shared package. CI integration and real Drupal
integration tests remain out of scope.
