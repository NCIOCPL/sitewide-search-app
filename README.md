# sitewide-search-app

React application for NCI Sitewide Search results pages.

## Prerequisites

- Node.js **26.7.0**, pinned in [`.nvmrc`](.nvmrc). Use `nvm` to install and
  select it, or use another Node version manager.
- npm **11 or 12**, as required by [`package.json`](package.json).
- GitHub Packages credentials with access to the `@nciocpl` dependencies.
  [`.npmrc`](.npmrc) configures the registry but does not include credentials.
  Keep authentication tokens in your user-level npm configuration, not this repo.

## Set up and run

From the repository root:

```bash
nvm install
nvm use
npm ci
npm start
```

The development server opens a browser at `http://localhost:3000`. To start it
without opening a browser, use `npm run start:silent` instead. Stop the server
with `Ctrl+C`.

Open a URL with a search term to see the results UI:

- [English results](http://localhost:3000/?swKeyword=tumor)
- [Spanish results](http://localhost:3000/?cfg=1&swKeyword=tumor)

The `swKeyword` parameter supplies the search term, and `cfg=1` selects the Spanish
preview configuration. Opening `/` without a keyword does not show the results
search box.

If installation fails with an engine error, check `node --version` and
`npm --version` against the requirements above. For GitHub Packages authentication
or access errors, check your npm credentials and package permissions.


## Build and checks

```bash
npm run build       # Generate production assets in build/
npm run lint:src    # Lint application source
npm run unit-tests  # Run Jest unit tests
```

`npm test` runs the full suite, including accessibility checks and Cypress; it is
not necessary to start or develop the app.

## Visual regression testing

[Backstop visual regression setup and reference review](backstop_data/README.md).
