/**
 * @file Browser checks for fixture-backed rendering and capture safety, including
 * deliberate failure cases. Run against an already-running local preview; see
 * backstop_data/README.md. These are Node tests, not Cypress or Drupal tests.
 */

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

/**
 * Find a required safety-test scenario among the discovered configuration entries.
 * @param {string} label Exact scenario label; filtering must retain required cases.
 * @returns {import('../engine_scripts/playwright/app').CaptureScenario} Expanded scenario.
 * @throws {Error} If the selected scenario set omits the requested label.
 */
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

/**
 * Give one check an isolated browser context with capture routing installed.
 * The callback owns navigation; the context is closed even when assertions fail.
 * @param {function(import('playwright').Page): Promise<void>} run Browser assertions to execute.
 * @param {import('../engine_scripts/playwright/app').CaptureScenario} [captureScenario=scenario] Scenario supplying the first viewport and local URL.
 * @returns {Promise<void>} Resolves after the check and browser-context cleanup.
 */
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

test('Google stylesheet is pinned and font requests keep the browser default UA', async () => {
	await withPage(async (page) => {
		const requests = [];
		page.on('request', (request) => {
			if (['fonts.googleapis.com', 'fonts.gstatic.com'].includes(new URL(request.url()).hostname)) requests.push(request);
		});
		const responsePromise = page.waitForResponse((response) => new URL(response.url()).hostname === 'fonts.googleapis.com');
		await page.goto(scenario.url);
		const response = await responsePromise;
		assert.equal(response.url(), fontStylesheet.url, 'Preview font URL changed; review the font snapshot configuration');
		assert.equal(await response.text(), readFileSync(fontStylesheet.filename, 'utf8'), 'Font stylesheet was not pinned');
		await onReady(page, scenario);
		const browserUA = await page.evaluate(() => navigator.userAgent);
		assert.ok(
			requests.some((request) => new URL(request.url()).hostname === 'fonts.gstatic.com'),
			'Expected live font binary requests'
		);
		for (const request of requests) assert.equal((await request.allHeaders())['user-agent'], browserUA, `Font request must use the browser default UA: ${request.url()}`);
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

for (const label of ['Cancer.gov English plain results', 'Cancer.gov Spanish plain results', 'DCEG results', 'DCCPS results', 'NCI-Connect English results', 'NCI-Connect Spanish results']) {
	const captureScenario = scenarioByLabel(label);

	test(`${label}: results-per-page control and translated text fit every viewport`, async () => {
		for (const viewport of captureScenario.viewports) {
			await withPage(async (page) => {
				await page.setViewportSize({ width: viewport.width, height: viewport.height });
				await page.goto(captureScenario.url);
				await onReady(page, captureScenario);
				const fits = await page.locator('.sws-results__viewby').evaluate((element) => {
					const root = element.closest('#NCI-app-root').getBoundingClientRect();
					const select = element.querySelector('select').getBoundingClientRect();
					const textRects = Array.from(element.childNodes)
						.filter((node) => node.nodeType === Node.TEXT_NODE && node.textContent.trim())
						.flatMap((node) => {
							const range = document.createRange();
							range.selectNodeContents(node);
							return Array.from(range.getClientRects());
						});
					return [select, ...textRects].every((rect) => rect.left >= root.left - 1 && rect.right <= root.right + 1);
				});
				assert.ok(fits, `${label}: results-per-page text or select overflows at ${viewport.label}`);
			}, captureScenario);
		}
	});
}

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
			element.textContent = 'Results 1-20 of 1520 for: cáncer de mama';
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

test('English breast cancer renders the marked mock definition with its toggle', async () => {
	const definition = scenarioByLabel('Cancer.gov English definition without best bets');
	await withPage(async (page) => {
		await page.goto(definition.url);
		await onReady(page, definition);
		assert.equal(await page.locator(`${selectors.definition} .sws-results__definition-term-description`).innerText(), 'Mock definition of breast cancer for visual regression testing.');
		assert.equal(await page.locator(selectors.definition).getByRole('button', { name: 'Show full definition', exact: true }).count(), 1);
	}, definition);
});

for (const [field, value, message] of [
	['termName', 'metastasis', 'Wrong glossary term'],
	['language', 'es', 'Wrong glossary language'],
]) {
	test(`definition readiness rejects the wrong glossary ${field}`, async () => {
		const definition = scenarioByLabel('Cancer.gov English definition without best bets');
		await withPage(async (page) => {
			const fixture = JSON.parse(readFileSync(require.resolve('../../support/mock-data/glossary/v1/Terms/search/Cancer.gov/Patient/en/breast cancer.json'), 'utf8'));
			fixture.results[0][field] = value;
			await page.route('**/Terms/search/Cancer.gov/Patient/en/breast%20cancer?*', (route) => route.fulfill({ json: fixture }));
			await page.goto(definition.url);
			await assert.rejects(onReady(page, definition), new RegExp(message));
		}, definition);
	});
}

test('definition readiness rejects an incorrect displayed term even with the correct API response', async () => {
	const definition = scenarioByLabel('Cancer.gov English definition without best bets');
	await withPage(async (page) => {
		await page.goto(definition.url);
		await waitForResults(page, definition);
		await page.locator(selectors.definitionTerm).evaluate((element) => {
			element.textContent = 'metastasis';
		});
		await assert.rejects(waitForResults(page, definition), /Wrong displayed definition term/);
	}, definition);
});
