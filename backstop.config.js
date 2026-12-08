/**
 * @file Discover scenario arrays and resolve their paths against a local preview.
 * Scenario modules own capture options; this config supplies shared Chromium,
 * hook, and report settings. testBaseUrl changes the local origin and
 * BACKSTOP_SCENARIO_GLOB limits discovery without maintaining a registration list.
 */

const { globSync } = require('node:fs');
const path = require('node:path');

const baseUrl = new URL(process.env.testBaseUrl || 'http://localhost:3000');
if (baseUrl.protocol !== 'http:' || !['localhost', '127.0.0.1', '[::1]'].includes(baseUrl.hostname)) {
	throw new Error('testBaseUrl must be a local HTTP preview URL.');
}

const files = globSync(process.env.BACKSTOP_SCENARIO_GLOB || 'backstop_data/scenarios/**/*.js', { cwd: __dirname }).sort();
if (!files.length) throw new Error('BACKSTOP_SCENARIO_GLOB matched no files.');

module.exports = {
	id: 'sitewide_search',
	// Backstop 6 requires this array even when each scenario owns its viewports.
	viewports: [],
	scenarios: files.flatMap((file) =>
		require(path.resolve(__dirname, file)).map((scenario) => {
			const url = new URL(scenario.testPath, baseUrl);
			if (url.origin !== baseUrl.origin) throw new Error('Scenario testPath must use the local preview origin.');
			return { ...scenario, url: url.href };
		})
	),
	onBeforeScript: 'playwright/onBefore.js',
	onReadyScript: 'playwright/onReady.js',
	paths: {
		bitmaps_reference: 'backstop_data/reference',
		bitmaps_test: 'backstop_data/regression_tests',
		engine_scripts: 'backstop_data/engine_scripts',
		html_report: 'backstop_data/html-report',
		ci_report: 'backstop_data/ci-report',
	},
	engine: 'playwright',
	engineOptions: { browser: 'chromium' },
	// Backstop otherwise enlarges the viewport to the whole document before
	// element captures. Keep the specified responsive viewport; Playwright can
	// capture the entire (tall) app element without that resize.
	useBoundingBoxViewportForSelectors: false,
	asyncCaptureLimit: 1,
	asyncCompareLimit: 10,
	report: ['browser'],
	openReport: false,
	resembleOutputOptions: { usePreciseMatching: true },
};
