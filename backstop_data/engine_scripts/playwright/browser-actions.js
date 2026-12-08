/**
 * @file App-independent Playwright helpers for deterministic Backstop captures:
 * network isolation, fixture responses, required fonts, rendering, and pointer
 * state. Call guardNetwork before navigation to initialize per-page tracking.
 */

const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');

const sessions = new WeakMap();

/**
 * Serve a reviewed local stylesheet at its original URL without rewriting CSS.
 * Non-stylesheet requests fall through to the previously installed network guard.
 * @param {import('playwright').Page} page Capture page with guardNetwork installed.
 * @param {string} url Exact stylesheet URL to intercept.
 * @param {string} filename Local UTF-8 CSS snapshot path.
 * @returns {Promise<void>} Resolves when the route is installed.
 */
async function pinStylesheet(page, url, filename) {
	const body = readFileSync(filename, 'utf8');
	await page.route(url, (route) => {
		// Do not bypass the API fence if application JS fetches this URL.
		if (route.request().resourceType() !== 'stylesheet') return route.fallback();
		return route.fulfill({ status: 200, contentType: 'text/css', body });
	});
}

/**
 * Track API responses and reject nonlocal API traffic for one capture page.
 * Same-origin requests and external Google Fonts assets are allowed; other
 * external resources are blocked. Rejected APIs are retained for explicit
 * failure reporting through assertLocalApis, rather than just timing out.
 * @param {import('playwright').Page} page Page to guard before navigation.
 * @param {string} origin Allowed preview origin, including protocol and port.
 * @returns {Promise<void>} Resolves when tracking and routing are installed.
 */
async function guardNetwork(page, origin) {
	const state = { violations: [], responses: [], requests: [] };
	sessions.set(page, state);
	page.on('request', (request) => {
		if (new URL(request.url()).pathname.startsWith('/api/')) state.requests.push(request.url());
	});
	page.on('response', (response) => {
		if (new URL(response.url()).pathname.startsWith('/api/')) {
			state.responses.push(response);
		}
	});
	await page.route('**/*', (route) => {
		const request = route.request();
		const url = new URL(request.url());
		const api = ['xhr', 'fetch'].includes(request.resourceType()) || /\/api\/|webapis\./i.test(url.href);
		if (url.origin === origin) return route.continue();
		if (api) {
			state.violations.push(`Nonlocal API request rejected: ${url.href}`);
			return route.abort('blockedbyclient');
		}
		if (['fonts.googleapis.com', 'fonts.gstatic.com'].includes(url.hostname)) {
			return route.continue();
		}
		// The mock shell's remote logo is outside the capture region. Do not
		// depend on it (or any other unneeded external shell resource).
		return route.abort('blockedbyclient');
	});
}

/**
 * Fail if the page attempted any nonlocal API requests since guard installation.
 * @param {import('playwright').Page} page Page initialized by guardNetwork.
 * @returns {void}
 * @throws {Error} Lists rejected API URLs when the network fence was violated.
 */
function assertLocalApis(page) {
	const { violations } = sessions.get(page);
	if (violations.length) throw new Error(violations.join('\n'));
}

/**
 * Read the latest recorded response matching an API pathname, ignoring queries.
 * This checks an already-observed response; it does not wait for a future request.
 * @param {import('playwright').Page} page Page initialized by guardNetwork.
 * @param {string} pathname URL-encoded API pathname, without origin or query.
 * @param {Object.<string, string|string[]>} [query={}] Expected query values.
 * @returns {Promise<Object>} Parsed JSON from the matching fixture response.
 * @throws {Error} If APIs escaped the fence, no response exists, or it failed.
 */
async function apiPayload(page, pathname, query = {}) {
	assertLocalApis(page);
	const response = sessions.get(page).responses.findLast((item) => new URL(item.url()).pathname === pathname);
	assert.ok(response, `Expected completed fixture API response: ${pathname}`);
	assert.equal(await response.finished(), null, `API response did not complete: ${pathname}`);
	assert.equal(response.status(), 200, `Fixture API failed: ${pathname}`);
	const params = new URL(response.url()).searchParams;
	for (const [key, value] of Object.entries(query)) {
		assert.deepEqual(params.getAll(key), [].concat(value), `Incorrect API query parameter: ${key}`);
	}
	return response.json();
}

/**
 * Reject requests to disabled APIs, including pending or failed requests.
 * @param {import('playwright').Page} page Capture page with network tracking.
 * @param {string} prefix Disabled API pathname prefix.
 * @returns {void}
 */
function assertNoApiRequests(page, prefix) {
	assert.equal(
		sessions.get(page).requests.some((url) => new URL(url).pathname.startsWith(prefix)),
		false,
		`Disabled API was requested: ${prefix}`
	);
}

/**
 * Fill an input and await its successful API response before reading JSON.
 * Registering the response waiter first avoids missing a fast fixture response.
 * @param {import('playwright').Page} page Capture page containing the input.
 * @param {string} selector Input selector.
 * @param {string} value Replacement input text.
 * @param {string} pathname Expected API pathname; query parameters are ignored.
 * @returns {Promise<Object>} Parsed JSON from the response triggered by the edit.
 * @throws {Error} If the response times out, fails to complete, or is not HTTP 200.
 */
async function replaceAndAwaitResponse(page, selector, value, pathname) {
	const responsePromise = page.waitForResponse((response) => new URL(response.url()).pathname === pathname);
	await page.locator(selector).fill(value);
	const response = await responsePromise;
	assert.equal(await response.finished(), null, `Autosuggest response did not complete: ${pathname}`);
	assert.equal(response.status(), 200, `Autosuggest API failed: ${pathname}`);
	return response.json();
}

/**
 * Load and verify every required font face, refusing fallback-font screenshots.
 * Browser-side loading has a 20-second deadline and waits for font layout updates.
 * @param {import('playwright').Page} page Navigated capture page.
 * @param {string[]} fonts CSS font shorthands, e.g. '600 16px "Open Sans"'.
 * @returns {Promise<void>} Resolves after required faces and font layout are ready.
 * @throws {Error} If any required face is unavailable or loading times out.
 */
async function requireFonts(page, fonts) {
	/**
	 * Validate fonts in the browser, where the CSS Font Loading API is available.
	 * @param {string[]} required Font shorthands passed from the Node-side helper.
	 * @returns {Promise<void>} Resolves once font validation finishes within its deadline.
	 */
	await page.evaluate(async (required) => {
		/**
		 * Explicitly load each face and wait for any resulting layout update.
		 * @returns {Promise<void>} Resolves only when all requested faces are loaded.
		 */
		const load = async () => {
			await document.fonts.ready;
			for (const font of required) {
				let faces;
				try {
					faces = await document.fonts.load(font, 'NCI Search Results');
				} catch (error) {
					throw new Error(`Required font failed to load: ${font} (${error.message})`);
				}
				if (!faces.length || faces.some((face) => face.status !== 'loaded') || !document.fonts.check(font)) {
					throw new Error(`Required font unavailable (refusing fallback capture): ${font}`);
				}
			}
			// Explicit loads can trigger another font/layout update after the first
			// ready promise. Wait for that update too, not just the font downloads.
			await document.fonts.ready;
		};
		let timer;
		try {
			await Promise.race([
				load(),
				new Promise((resolve, reject) => {
					timer = setTimeout(() => reject(new Error('Required fonts did not load within 20 seconds')), 20000);
				}),
			]);
		} finally {
			clearTimeout(timer);
		}
	}, fonts);
}

/**
 * Normalize capture scroll position, decode images, and finish finite animations.
 * Two animation frames let layout/paint updates settle; infinite animations are
 * intentionally excluded so they cannot prevent capture forever.
 * @param {import('playwright').Page} page Capture page after its interaction.
 * @param {string} root Selector for the screenshot region.
 * @returns {Promise<void>} Resolves once the region is ready for capture.
 */
async function settleRendering(page, root) {
	/**
	 * Settle the capture region using browser-only rendering APIs.
	 * @param {Element} element Root element resolved by the Playwright locator.
	 * @returns {Promise<void>} Resolves after image, animation, and frame waits.
	 */
	await page.locator(root).evaluate(async (element) => {
		// Use the same scroll origin for every element capture. Different scroll
		// positions can otherwise change fractional-pixel text rasterization.
		element.scrollIntoView({ block: 'start', behavior: 'instant' });
		await Promise.all(Array.from(element.querySelectorAll('img')).map((img) => img.decode()));
		await Promise.all(
			element
				.getAnimations({ subtree: true })
				.filter((animation) => animation.effect.getTiming().iterations !== Infinity)
				.map((animation) => animation.finished)
		);
		await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
	});
}

/**
 * Reach a visible control with real hover, then preserve :hover through capture
 * scrolling using Chromium's DevTools Protocol (CDP), not application CSS.
 * @param {import('playwright').Page} page Chromium capture page.
 * @param {string} selector Visible target selector, also queried through CDP.
 * @returns {Promise<void>} Resolves after hover is pinned and the pointer is moved away.
 * @throws {Error} If the target cannot be hovered or CDP setup fails.
 */
async function hoverForCapture(page, selector) {
	await page.locator(selector).hover();
	assert.ok(await page.locator(selector).evaluate((element) => element.matches(':hover')), `Hover did not reach ${selector}`);
	// Element screenshots scroll the capture region, which can move the target
	// away from the pointer. Preserve the *browser's* hover state across that
	// scroll without injecting CSS or forcing an interaction on a hidden control.
	const session = await page.context().newCDPSession(page);
	await session.send('DOM.enable');
	await session.send('CSS.enable');
	const { root } = await session.send('DOM.getDocument');
	const { nodeId } = await session.send('DOM.querySelector', { nodeId: root.nodeId, selector });
	await session.send('CSS.forcePseudoState', { nodeId, forcedPseudoClasses: ['hover'] });
	await page.mouse.move(0, 0);
}

/**
 * Hide configured preview-shell overlays that could overlap the capture region.
 * Reapply after full navigation, which recreates elements Backstop removed earlier.
 * @param {import('playwright').Page} page Capture page after any navigation.
 * @param {string[]} selectors Overlay selectors from the Backstop scenario.
 * @returns {Promise<void>} Resolves after all matching overlays are hidden.
 */
async function removeCaptureOverlays(page, selectors) {
	for (const selector of selectors) {
		await page.locator(selector).evaluateAll((elements) => {
			elements.forEach((element) => element.style.setProperty('display', 'none', 'important'));
		});
	}
}

module.exports = { guardNetwork, assertLocalApis, assertNoApiRequests, apiPayload, replaceAndAwaitResponse, requireFonts, settleRendering, hoverForCapture, removeCaptureOverlays, pinStylesheet };
