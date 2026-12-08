/**
 * @file Sitewide Search's Backstop selectors, local preview configuration, and
 * fixture-backed readiness assertions. Keep app-specific capture details here;
 * reusable Playwright helpers belong in browser-actions.js.
 */

const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const path = require('node:path');
const { apiPayload, assertNoApiRequests, replaceAndAwaitResponse } = require('./browser-actions');

/**
 * Expected featured-panel visibility for a results page.
 * @typedef {Object} FeaturedPanels
 * @property {boolean} bestBets Whether exactly one best-bets panel is expected.
 * @property {boolean} definition Whether exactly one definition is expected.
 */

/**
 * Responsive browser viewport; the full app crop may extend below its height.
 * @typedef {Object} CaptureViewport
 * @property {string} label Stable viewport name used in reference filenames.
 * @property {number} width Browser viewport width in CSS pixels.
 * @property {number} height Browser viewport height in CSS pixels.
 */

/**
 * Source scenario exported by a module in backstop_data/scenarios.
 * Capture policy belongs to each scenario, not the shared Backstop config.
 * @typedef {Object} ScenarioDefinition
 * @property {string} label Human-readable label included in readiness errors.
 * @property {string} testPath Preview path selecting cfg and swKeyword.
 * @property {string[]} selectors Regions to capture, normally the entire app root.
 * @property {CaptureViewport[]} viewports Responsive widths included in this state.
 * @property {number} misMatchThreshold Allowed mismatched pixels as a percentage.
 * @property {boolean} requireSameDimensions Whether image dimensions must match.
 * @property {FeaturedPanels} panels Expected panels on the first results page.
 * @property {boolean} [noResults=false] Whether the search fixture has no results.
 * @property {'focus'|'searchHover'|'pageHover'|'nextHover'|'next'|'suggest'} [action]
 *   Optional interaction to perform before capture.
 * @property {string} [suggestion] Input text required by the suggest action.
 * @property {string[]} [removeSelectors] Preview-shell overlays to hide.
 */

/**
 * Scenario after backstop.config.js resolves its absolute local preview URL.
 * @typedef {ScenarioDefinition & {url: string}} CaptureScenario
 */

const root = '#NCI-app-root';
const selectors = {
	root,
	input: `${root} #sws-results-search`,
	search: `${root} .nci-autocomplete__submit`,
	listbox: `${root} #sws-results-search-listbox`,
	options: `${root} .nci-autocomplete__option`,
	bestBets: `${root} .best-bet`,
	definition: `${root} .sws-results__definition`,
	definitionTerm: `${root} .sws-results__definition .sws-results__pronunciation-term`,
	results: `${root} .sws-results__list-item`,
	summary: `${root} .sws-results__count h4`,
	topPager: `${root} .sws-results__summary:not(.pager__bottom) .usa-pagination`,
};
selectors.pageTwo = `${selectors.topPager} [aria-label="Page 2"]`;
selectors.next = `${selectors.topPager} [aria-label="Next page"]`;

/**
 * Transport-only overrides; content settings stay in public/index.html's cfgs.
 * onBefore resolves optional endpoints after APP_PARAMS is assigned.
 * @param {string} url Absolute preview URL; only its origin is used.
 * @returns {Object.<string, string>} Same-origin transport settings.
 */
function parameters(url) {
	const origin = new URL(url).origin;
	return {
		baseHost: origin,
		apiBaseEndpoint: `${origin}/api/`,
		searchEndpoint: `${origin}/api/sitewidesearch/v1/`,
		bestbetsEndpoint: `${origin}/api/bestbets/v1/`,
		glossaryEndpoint: `${origin}/api/glossary/v1/`,
	};
}

/**
 * Read the selected preview configuration, not a second hardcoded app config.
 * @param {import('playwright').Page} page Initialized preview page.
 * @returns {Promise<Object>} The original cfg and its selected index.
 */
async function previewConfiguration(page) {
	return page.evaluate(() => ({ ...window.APP_PARAMS, cfg: window.currentConfig }));
}

/**
 * Assert exact featured-panel counts, including the absence of unwanted panels.
 * @param {import('playwright').Page} page Initialized capture page.
 * @param {FeaturedPanels} expected Expected panel visibility.
 * @returns {Promise<void>} Resolves when both panel counts match.
 * @throws {Error} If a featured panel is missing, duplicated, or unexpected.
 */
async function assertPanels(page, expected) {
	for (const key of ['bestBets', 'definition']) {
		assert.equal(await page.locator(selectors[key]).count(), Number(expected[key]), `Incorrect featured-panel combination: ${key} expected ${expected[key]}`);
	}
}

/**
 * Verify rendered results against completed fixture responses before capture.
 * Later pages must show the correct summary and no featured panels. Install
 * guardNetwork before navigation so apiPayload can inspect recorded responses.
 * @param {import('playwright').Page} page Navigated capture page.
 * @param {CaptureScenario} scenario Preview URL, results, and expected panels.
 * @param {number} [currentPage=1] One-based results page, with 20 items per page.
 * @returns {Promise<void>} Resolves when the expected result state is verified.
 * @throws {Error} If API responses or rendered content fail readiness checks.
 */
async function waitForResults(page, scenario, currentPage = 1) {
	const url = new URL(scenario.url);
	const keyword = url.searchParams.get('swKeyword');
	const config = await previewConfiguration(page);
	const { language, searchCollection, searchSiteFilter, title } = config;
	assert.equal(config.cfg, url.searchParams.get('cfg'), 'Wrong preview configuration');
	assert.equal(await page.locator(`${root} h1`).innerText(), title, 'Wrong configuration title');
	const { noResults = false } = scenario;
	if (noResults) {
		const heading = language === 'es' ? 'No hay resultados' : '0 results found for';
		await page
			.locator(root)
			.getByRole('heading', { name: `${heading}: ${keyword}`, exact: true })
			.waitFor();
	} else {
		await page.locator(selectors.results).first().waitFor();
	}
	const search = await apiPayload(page, `/api/sitewidesearch/v1/Search/${searchCollection}/${language}/${encodeURIComponent(keyword)}`, {
		site: [].concat(searchSiteFilter),
		from: String((currentPage - 1) * 20),
		size: '20',
	});
	assert.equal(search.results.length, noResults ? 0 : Math.min(20, search.totalResults - (currentPage - 1) * 20), `Unexpected fixture result count for ${keyword}`);
	assert.equal(await page.locator(selectors.results).count(), search.results.length, 'Rendered result count differs from API');
	if (noResults) {
		assert.equal(search.totalResults, 0, 'No-results fixture must explicitly report zero total results');
		assert.equal(await page.locator(`${root} .usa-pagination`).count(), 0, 'No-results page must not render pagination');
		assert.equal(await page.locator(selectors.summary).count(), 0, 'No-results page must not render a results summary');
	} else {
		const from = (currentPage - 1) * 20 + 1;
		const to = from + search.results.length - 1;
		const summary = language === 'es' ? `Resultados ${from}-${to} de ${search.totalResults} para: ${keyword}` : `Results ${from}-${to} of ${search.totalResults} for: ${keyword}`;
		assert.equal((await page.locator(selectors.summary).innerText()).trim(), summary, 'Wrong results page');
	}
	if (!config.bestbetsEndpoint) assertNoApiRequests(page, '/api/bestbets/');
	if (!config.glossaryEndpoint) assertNoApiRequests(page, '/api/glossary/');
	let definition;
	if (currentPage === 1) {
		if (config.bestbetsEndpoint) await apiPayload(page, `/api/bestbets/v1/BestBets/${config.bestbetsCollection}/${language}/${encodeURIComponent(keyword)}`);
		if (config.glossaryEndpoint) definition = await apiPayload(page, `/api/glossary/v1/Terms/search/${config.dictionaryName}/${config.dictionaryAudience}/${language}/${encodeURIComponent(keyword)}`);
	}
	await assertPanels(page, currentPage === 1 ? scenario.panels : { bestBets: false, definition: false });
	// The app requests matchType=Exact; a visible panel for another term or
	// language must not satisfy the scenario just because its shape is correct.
	if (currentPage === 1 && scenario.panels.definition) {
		assert.equal(definition.results[0].language, language, 'Wrong glossary language');
		assert.equal(definition.results[0].termName, keyword, 'Wrong glossary term');
		assert.equal((await page.locator(selectors.definitionTerm).innerText()).trim(), keyword, 'Wrong displayed definition term');
	}
}

/**
 * Replace the search input without submitting, then verify the fixture response
 * and dropdown state. Waiting for the response matters for empty suggestions:
 * the loading and completed-empty dropdowns are both hidden.
 * @param {import('playwright').Page} page Ready results page.
 * @param {string} term Fixture input: 'bre' expects three matches; 'xyz' is empty.
 * @returns {Promise<void>} Resolves after suggestions and unchanged URL are checked.
 * @throws {Error} If the response, dropdown, input, or navigation state is wrong.
 */
async function autosuggest(page, term) {
	const url = page.url();
	const { searchCollection, language } = await previewConfiguration(page);
	const payload = await replaceAndAwaitResponse(page, selectors.input, term, `/api/sitewidesearch/v1/Autosuggest/${searchCollection}/${language}/${encodeURIComponent(term)}`);
	const fixture = JSON.parse(readFileSync(path.resolve(__dirname, '../../../support/mock-data/Autosuggest', searchCollection, language, `${term}.json`), 'utf8'));
	const expected = fixture.results.map((item) => item.term);
	assert.deepEqual(
		payload.results.map((item) => item.term),
		expected,
		`Incorrect autosuggest fixture: ${term}`
	);
	await page.waitForFunction(
		/**
		 * Poll in the browser until NCIDS finishes updating dropdown visibility.
		 * @param {Object} state Selectors and expected suggestion count.
		 * @param {string} state.input Search input selector.
		 * @param {string} state.listbox Dropdown selector.
		 * @param {string} state.options Suggestion option selector.
		 * @param {number} state.count Expected number of suggestions.
		 * @returns {boolean|null} Truthy only when the dropdown matches the response.
		 */
		({ input, listbox, options, count }) => {
			const field = document.querySelector(input);
			const list = document.querySelector(listbox);
			return field.getAttribute('aria-expanded') === 'true' && list && document.querySelectorAll(options).length === count && (count ? getComputedStyle(list).display !== 'none' : getComputedStyle(list).display === 'none');
		},
		{ ...selectors, count: expected.length }
	);
	assert.deepEqual(await page.locator(selectors.options).allTextContents(), expected, 'Dropdown did not render fixture suggestions');
	assert.equal(page.url(), url, 'Autosuggest must not submit a search');
	assert.equal(await page.locator(selectors.input).inputValue(), term);
}

module.exports = {
	selectors,
	parameters,
	waitForResults,
	autosuggest,
	requiredFonts: ['400 16px "Open Sans"', '600 16px "Open Sans"', '700 16px "Open Sans"', '600 20px "Poppins"'],
	fontStylesheet: {
		url: 'https://fonts.googleapis.com/css2?family=Open+Sans:ital,wght@0,300;0,400;0,600;0,700;1,300;1,400;1,600;1,700&family=Poppins:ital,wght@0,300;0,400;0,500;0,600;1,300;1,400;1,500;1,600&family=Roboto+Mono:ital,wght@0,300;0,400;0,700;1,300;1,400;1,700&display=swap',
		filename: path.resolve(__dirname, '../../fixtures/google-fonts.css'),
	},
};
