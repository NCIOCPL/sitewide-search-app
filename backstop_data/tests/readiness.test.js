// Run against an already-running local preview; see backstop_data/README.md.
const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { before, after, test } = require('node:test');
const { createRequire } = require('node:module');
const fromBackstop = createRequire(require.resolve('backstopjs/package.json'));
const { chromium } = fromBackstop('playwright');
const config = require('../../backstop.config');
const onBefore = require('../engine_scripts/playwright/onBefore');
const onReady = require('../engine_scripts/playwright/onReady');
const { autosuggest, waitForResults, fontStylesheet, selectors } = require('../engine_scripts/playwright/app');
const { assertLocalApis } = require('../engine_scripts/playwright/browser-actions');

function scenarioByLabel(label) {
	const found = config.scenarios.find((item) => item.label === label);
	assert.ok(found, `Required safety-test scenario was not discovered: ${label}`);
	return found;
}

const scenario = scenarioByLabel('Cancer.gov English results');
let browser;
before(async () => {
	browser = await chromium.launch({ args: config.engineOptions.args });
});
after(async () => {
	await browser?.close();
});

async function withPage(run, captureScenario = scenario) {
	const { width, height } = captureScenario.viewports[0];
	const page = await browser.newPage({ viewport: { width, height }, ignoreHTTPSErrors: true });
	try {
		await onBefore(page, captureScenario);
		await run(page);
	} finally {
		await page.context().close();
	}
}

test('Google stylesheet uses the reviewed snapshot, not a changing live response', async () => {
	await withPage(async (page) => {
		const responsePromise = page.waitForResponse((response) => new URL(response.url()).hostname === 'fonts.googleapis.com');
		await page.goto(scenario.url);
		const response = await responsePromise;
		assert.equal(response.url(), fontStylesheet.url, 'Preview font URL changed; review the font snapshot configuration');
		assert.equal(await response.text(), readFileSync(fontStylesheet.filename, 'utf8'), 'Font stylesheet was not pinned');
	});
});

test('missing Google Fonts refuses fallback capture', async () => {
	await withPage(async (page) => {
		await page.route(/https:\/\/fonts\.(googleapis|gstatic)\.com\//, (route) => route.abort());
		await page.goto(scenario.url);
		await assert.rejects(onReady(page, scenario), /Required font (unavailable|failed to load)/);
	});
});

test('missing Google font binaries refuses fallback capture', async () => {
	await withPage(async (page) => {
		await page.route('https://fonts.gstatic.com/**', (route) => route.abort());
		await page.goto(scenario.url);
		await assert.rejects(onReady(page, scenario), /Required font (unavailable|failed to load)/);
	});
});

test('incorrect featured-panel combination fails explicitly', async () => {
	await withPage(async (page) => {
		await page.goto(scenario.url);
		await assert.rejects(onReady(page, { ...scenario, panels: { bestBets: false, definition: false } }), /Incorrect featured-panel combination: bestBets expected false/);
	});
});

test('accidental live API traffic is blocked and reports the URL', async () => {
	await withPage(async (page) => {
		await page.goto(scenario.url);
		await waitForResults(page, scenario);
		await page.evaluate(async () => {
			try {
				await fetch('https://webapis.cancer.gov/sitewidesearch/v1/Search/cgov/en/tumor');
			} catch (error) {
				/* Deliberately blocked. */
			}
		});
		await assert.rejects(onReady(page, scenario), /Nonlocal API request rejected: https:\/\/webapis\.cancer\.gov/);
	});
});

for (const label of ['Cancer.gov English plain results', 'Cancer.gov Spanish plain results', 'NCI-Connect English results', 'NCI-Connect Spanish results']) {
	const captureScenario = scenarioByLabel(label);
	test(`${label}: empty autosuggest waits for the completed response, not just a hidden listbox`, async () => {
		await withPage(async (page) => {
			await page.goto(captureScenario.url);
			await waitForResults(page, captureScenario);
			let requested;
			let release;
			const requestStarted = new Promise((resolve) => {
				requested = resolve;
			});
			const responseAllowed = new Promise((resolve) => {
				release = resolve;
			});
			await page.route('**/Autosuggest/*/*/xyz?*', async (route) => {
				requested();
				await responseAllowed;
				await route.continue();
			});
			let captured = false;
			const capture = autosuggest(page, 'xyz').then(() => {
				captured = true;
			});
			await Promise.race([requestStarted, capture]);
			try {
				assert.equal(captured, false, 'Capture must not finish before the empty API response');
			} finally {
				release();
			}
			await capture;
			assertLocalApis(page);
		}, captureScenario);
	});
}

const expectedConfigs = [
	{ language: 'en', searchCollection: 'cgov', title: 'NCI Search Results', siteCount: 1 },
	{ language: 'es', searchCollection: 'cgov', title: 'Resultados', siteCount: 1 },
	{ language: 'en', searchCollection: 'doc', title: 'DCEG Search Results', siteCount: 1 },
	{ language: 'en', searchCollection: 'doc', title: 'NCI-Connect Search Results', siteCount: 1 },
	{ language: 'es', searchCollection: 'doc', title: 'NCI-Connect Resultados', siteCount: 1 },
	{ language: 'en', searchCollection: 'doc', title: 'DCCPS Search Results', siteCount: 9 },
];

for (const captureScenario of config.scenarios) {
	test(`${captureScenario.label} preserves cfg settings and renders fixture-backed results`, async () => {
		await withPage(async (page) => {
			await page.goto(captureScenario.url);
			await onReady(page, captureScenario);
			assert.equal(page.url(), captureScenario.url, 'Visual interactions must not navigate');
			assert.equal(await page.locator(selectors.input).evaluate((input) => input === document.activeElement), ['focus', 'suggest'].includes(captureScenario.action));
			const index = Number(new URL(captureScenario.url).searchParams.get('cfg'));
			const { original, overrides } = await page.evaluate(() => ({ original: window.APP_PARAMS, overrides: window.INT_TEST_APP_PARAMS }));
			const { siteCount, ...expected } = expectedConfigs[index];
			for (const [key, value] of Object.entries(expected)) assert.equal(original[key], value);
			assert.equal([].concat(original.searchSiteFilter).length, siteCount);
			assert.deepEqual(Object.keys(overrides).sort(), ['apiBaseEndpoint', 'baseHost', 'bestbetsEndpoint', 'glossaryEndpoint', 'searchEndpoint']);
			assert.equal(overrides.baseHost, new URL(captureScenario.url).origin);
			for (const key of ['searchEndpoint', 'bestbetsEndpoint', 'glossaryEndpoint']) {
				assert.equal(overrides[key], original[key] ? original[key].replace('https://webapis.cancer.gov/', `${overrides.baseHost}/api/`) : null);
			}
		}, captureScenario);
	});
}

test('incorrect site query fails readiness even when a valid fixture was returned', async () => {
	await withPage(async (page) => {
		await page.goto(scenario.url);
		await waitForResults(page, scenario);
		await page.evaluate(() => {
			window.APP_PARAMS.searchSiteFilter = 'wrong.cancer.gov';
		});
		await assert.rejects(waitForResults(page, scenario), /Incorrect API query parameter: site/);
	});
});

for (const api of ['bestbets', 'glossary']) {
	test(`disabled ${api} API must not be requested`, async () => {
		const microsite = scenarioByLabel('DCEG results');
		await withPage(async (page) => {
			await page.goto(microsite.url);
			await waitForResults(page, microsite);
			await page.evaluate((endpoint) => fetch(endpoint), api === 'bestbets' ? '/api/bestbets/v1/BestBets/live/en/tumor' : '/api/glossary/v1/Terms/search/Cancer.gov/Patient/en/tumor');
			await assert.rejects(waitForResults(page, microsite), new RegExp(`Disabled API was requested: /api/${api}/`));
		}, microsite);
	});
}

test('DCCPS validates actual site values, not only the number of filters', async () => {
	const dccps = scenarioByLabel('DCCPS results');
	await withPage(async (page) => {
		await page.goto(dccps.url);
		await waitForResults(page, dccps);
		await page.evaluate(() => {
			window.APP_PARAMS.searchSiteFilter[8] = 'wrong.cancer.gov';
		});
		await assert.rejects(waitForResults(page, dccps), /Incorrect API query parameter: site/);
	}, dccps);
});

test('Spanish readiness rejects an English results summary', async () => {
	const spanish = scenarioByLabel('Cancer.gov Spanish results');
	await withPage(async (page) => {
		await page.goto(spanish.url);
		await waitForResults(page, spanish);
		await page.locator('#NCI-app-root .sws-results__count h4').evaluate((element) => {
			element.textContent = 'Results 1-20 of 771 for: tumor';
		});
		await assert.rejects(waitForResults(page, spanish), /Wrong results page/);
	}, spanish);
});

test('no-results readiness rejects a nonzero API total even with an empty result array', async () => {
	const empty = scenarioByLabel('Cancer.gov English no results');
	await withPage(async (page) => {
		await page.route('**/Search/cgov/en/xyz?*', (route) => route.fulfill({ json: { results: [], totalResults: 1 } }));
		await page.goto(empty.url);
		await assert.rejects(onReady(page, empty), /No-results fixture must explicitly report zero total results/);
	}, empty);
});

test('Spanish autosuggest rejects an English response instead of capturing it', async () => {
	const spanish = scenarioByLabel('Cancer.gov Spanish plain results');
	await withPage(async (page) => {
		await page.goto(spanish.url);
		await waitForResults(page, spanish);
		await page.route('**/Autosuggest/cgov/es/bre?*', (route) => route.fulfill({ json: { results: [{ term: 'breast cancer' }] } }));
		await assert.rejects(autosuggest(page, 'bre'), /Incorrect autosuggest fixture/);
	}, spanish);
});

test('unknown autosuggest terms, collections, and languages return 404 locally', async () => {
	await withPage(async (page) => {
		for (const endpoint of ['cgov/en/missing', 'unknown/en/bre', 'cgov/fr/bre']) {
			const response = await page.request.get(new URL(`/api/sitewidesearch/v1/Autosuggest/${endpoint}`, scenario.url).href);
			assert.equal(response.status(), 404, endpoint);
			assert.deepEqual(await response.json(), { error: 'Autosuggest fixture not found' });
		}
	});
});
