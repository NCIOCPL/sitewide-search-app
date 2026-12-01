/**
 * @file Install Chromium through Backstop's own Playwright dependency.
 * Uses the current Node executable and inherited output; installation failures
 * propagate to the caller. Does not regenerate or approve reference images.
 */

const { execFileSync } = require('node:child_process');
const { createRequire } = require('node:module');
const path = require('node:path');

// Resolve from Backstop, not the application's potentially different Playwright.
const fromBackstop = createRequire(require.resolve('backstopjs/package.json'));
const playwrightPackage = fromBackstop.resolve('playwright/package.json');
execFileSync(process.execPath, [path.join(path.dirname(playwrightPackage), 'cli.js'), 'install', 'chromium'], { stdio: 'inherit' });
