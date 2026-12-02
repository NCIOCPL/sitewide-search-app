/**
 * @file Backstop's pre-navigation hook: isolate traffic, pin the font stylesheet,
 * and inject same-origin fixture configuration before the preview app starts.
 */

const { guardNetwork, pinStylesheet } = require('./browser-actions');
const { parameters, fontStylesheet } = require('./app');

/**
 * Prepare each capture page before Backstop navigates to the scenario URL.
 * @param {import('playwright').Page} page New capture page supplied by Backstop.
 * @param {import('./app').CaptureScenario} scenario Scenario with a local preview URL.
 * @returns {Promise<void>} Resolves when routing and the init script are installed.
 */
module.exports = async (page, scenario) => {
	page.setDefaultTimeout(15000);
	await guardNetwork(page, new URL(scenario.url).origin);
	await pinStylesheet(page, fontStylesheet.url, fontStylesheet.filename);
	/**
	 * Set preview overrides in the browser before application initialization.
	 * Playwright serializes this function, so it must not capture Node-side values.
	 * @param {Object.<string, string>} params Same-origin app configuration.
	 * @returns {void}
	 */
	await page.addInitScript((params) => {
		// This script runs before the inline cfgs script. Resolve optional APIs
		// when src/index.jsx reads the overrides, after APP_PARAMS has been set.
		Object.defineProperty(window, 'INT_TEST_APP_PARAMS', {
			get: () => ({
				...params,
				bestbetsEndpoint: window.APP_PARAMS.bestbetsEndpoint ? params.bestbetsEndpoint : null,
				glossaryEndpoint: window.APP_PARAMS.glossaryEndpoint ? params.glossaryEndpoint : null,
			}),
		});
	}, parameters(scenario.url));
};
