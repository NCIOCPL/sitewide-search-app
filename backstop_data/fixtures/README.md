# Google Fonts stylesheet snapshot

`google-fonts.css` is the unmodified Google Fonts CSS response selected for this
suite on **2026-12-01**, using Chromium 159.0.8154.6 on macOS ARM64. The source URL
is `fontStylesheet.url` in [`app.js`](../engine_scripts/playwright/app.js), matching
the font link in [`public/index.html`](../../public/index.html).

The response defines Open Sans, Poppins, and Roboto Mono (all preview-requested
weights/styles/subsets). **No font binaries are vendored.** The font URLs still
load directly from Google's `fonts.gstatic.com` CDN. Readiness explicitly requires
the faces used by the app; missing stylesheet/font binaries fail rather than
capturing fallback fonts.

Why pin just the stylesheet? During repeated captures, the identical Google CSS
request returned both `/s/opensans/v44/*.woff2` and `/l/font?kit=...` resource sets.
Chromium reported OpenSans-Regular for the selected response and OpenSans-Light
for the alternate response at the same computed weight. This changed pixels but
not layout. Serial capture and browser rendering flags did not resolve it.
Pinning the selected response removes that external variability without changing
the application, its CSS, or its font declarations.

## Deliberate refresh

Only refresh when intentionally updating the preview's fonts or reviewing a new
Google Fonts revision. For example, fetch a fresh response with Chromium's UA:

```sh
curl --fail --location \
  --user-agent 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36' \
  "$(node -p "require('./backstop_data/engine_scripts/playwright/app').fontStylesheet.url")" \
  --output backstop_data/fixtures/google-fonts.css
```

Review the CSS diff, font URLs, and rendered font faces in browser DevTools. Do
not automatically approve a different resource set. Then regenerate/review all
references and pass two unchanged comparisons as described in the parent README.
Update the snapshot SHA-256 in `reference-environment.json`:

```sh
shasum -a 256 backstop_data/fixtures/google-fonts.css
```

The stylesheet stays verbatim (do not run a CSS formatter over it). When copying
this tooling, adapt the stylesheet URL and snapshot to the destination app.
