/**
 * @file Backstop's post-navigation hook: verify fixture-backed results, perform
 * the scenario interaction, and settle rendering before the app screenshot.
 */

const assert = require('node:assert/strict');
const { assertLocalApis, requireFonts, settleRendering, hoverForCapture, removeCaptureOverlays } = require('./browser-actions');
const { selectors, waitForResults, autosuggest, requiredFonts } = require('./app');

/**
 * Prepare the requested UI state, failing rather than capturing incomplete data.
 * Requires onBefore to have installed network tracking and preview parameters.
 * @param {import('playwright').Page} page Navigated capture page supplied by Backstop.
 * @param {import('./app').CaptureScenario} scenario Expected content and optional action.
 * @returns {Promise<void>} Resolves when the app is ready for its screenshot.
 * @throws {Error} Reports rejected API URLs, or labels other readiness failures.
 */
module.exports = async (page, scenario) => {
	try {
		await waitForResults(page, scenario);
		await requireFonts(page, requiredFonts);
		// Start each independent interaction without accidental pointer hover.
		await page.mouse.move(0, 0);
		await page.locator(selectors.input).blur();
		const initialUrl = page.url();
		let hoverTarget;
		switch (scenario.action) {
			case 'focus':
				await page.locator(selectors.input).focus();
				break;
			case 'searchHover':
				hoverTarget = selectors.search;
				break;
			case 'pageHover':
				hoverTarget = selectors.pageTwo;
				break;
			case 'nextHover':
				hoverTarget = selectors.next;
				break;
			case 'next':
				await Promise.all([page.waitForURL((url) => url.searchParams.get('page') === '2'), page.locator(selectors.next).click()]);
				await waitForResults(page, scenario, 2);
				await requireFonts(page, requiredFonts);
				await page.mouse.move(0, 0);
				break;
			case 'suggest':
				await autosuggest(page, scenario.suggestion);
				break;
			default:
				if (scenario.action) throw new Error(`Unknown scenario action: ${scenario.action}`);
		}
		if (hoverTarget) await hoverForCapture(page, hoverTarget);
		// Backstop removes these before onReady, but a full Next navigation
		// recreates the mock shell. Reapply only its configured overlay exclusions.
		await removeCaptureOverlays(page, scenario.removeSelectors || []);
		await settleRendering(page, selectors.root);
		if (scenario.action !== 'next') assert.equal(page.url(), initialUrl, 'Capture interaction must not navigate');
		assert.equal(await page.locator(selectors.input).evaluate((input) => input === document.activeElement), ['focus', 'suggest'].includes(scenario.action), 'Incorrect search input focus state');
		if (hoverTarget) assert.ok(await page.locator(hoverTarget).evaluate((element) => element.matches(':hover')), 'Hover state was lost before capture');
		assertLocalApis(page);
	} catch (error) {
		// Prefer the actionable rejected URL over a downstream readiness timeout.
		assertLocalApis(page);
		throw new Error(`[${scenario.label}] Capture readiness failed: ${error.message}`, { cause: error });
	}
};
