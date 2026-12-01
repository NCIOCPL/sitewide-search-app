/**
 * @file Cancer.gov Spanish visual scenarios for the standalone preview's cfg=1.
 * Localized featured-panel combinations, plain/no results, and interactions.
 * Labels and viewport names form reference filenames; keep them stable.
 */

/** @type {import('../engine_scripts/playwright/app').ScenarioDefinition[]} */
module.exports = [
	{
		label: 'Cancer.gov Spanish results',
		testPath: '/?cfg=1&swKeyword=cáncer de mama',
		selectors: ['#NCI-app-root'],
		viewports: [
			{ label: 'desktop', width: 1025, height: 600 },
			{ label: 'tablet', width: 650, height: 900 },
			{ label: 'mobile', width: 320, height: 800 },
		],
		// Fixed preview-shell controls can overlap the app crop.
		removeSelectors: ['body > .jm-wrapper', '.usa-footer__nci-return-to-top'],
		misMatchThreshold: 0.1,
		requireSameDimensions: true,
		panels: { bestBets: false, definition: true },
	},
	{
		label: 'Cancer.gov Spanish plain results',
		testPath: '/?cfg=1&swKeyword=investigación del cáncer',
		selectors: ['#NCI-app-root'],
		viewports: [
			{ label: 'desktop', width: 1025, height: 600 },
			{ label: 'tablet', width: 650, height: 900 },
			{ label: 'mobile', width: 320, height: 800 },
		],
		// Fixed preview-shell controls can overlap the app crop.
		removeSelectors: ['body > .jm-wrapper', '.usa-footer__nci-return-to-top'],
		misMatchThreshold: 0.1,
		requireSameDimensions: true,
		panels: { bestBets: false, definition: false },
	},
	{
		label: 'Cancer.gov Spanish best bets without definition',
		testPath: '/?cfg=1&swKeyword=Medicamentos para el cancer',
		selectors: ['#NCI-app-root'],
		viewports: [
			{ label: 'desktop', width: 1025, height: 600 },
			{ label: 'tablet', width: 650, height: 900 },
			{ label: 'mobile', width: 320, height: 800 },
		],
		// Fixed preview-shell controls can overlap the app crop.
		removeSelectors: ['body > .jm-wrapper', '.usa-footer__nci-return-to-top'],
		misMatchThreshold: 0.1,
		requireSameDimensions: true,
		panels: { bestBets: true, definition: false },
	},
	{
		label: 'Cancer.gov Spanish best bets and definition',
		testPath: '/?cfg=1&swKeyword=carcinoma',
		selectors: ['#NCI-app-root'],
		viewports: [
			{ label: 'desktop', width: 1025, height: 600 },
			{ label: 'tablet', width: 650, height: 900 },
			{ label: 'mobile', width: 320, height: 800 },
		],
		// Fixed preview-shell controls can overlap the app crop.
		removeSelectors: ['body > .jm-wrapper', '.usa-footer__nci-return-to-top'],
		misMatchThreshold: 0.1,
		requireSameDimensions: true,
		panels: { bestBets: true, definition: true },
	},
	{
		label: 'Cancer.gov Spanish no results',
		testPath: '/?cfg=1&swKeyword=xyz',
		selectors: ['#NCI-app-root'],
		viewports: [
			{ label: 'desktop', width: 1025, height: 600 },
			{ label: 'tablet', width: 650, height: 900 },
			{ label: 'mobile', width: 320, height: 800 },
		],
		// Fixed preview-shell controls can overlap the app crop.
		removeSelectors: ['body > .jm-wrapper', '.usa-footer__nci-return-to-top'],
		misMatchThreshold: 0.1,
		requireSameDimensions: true,
		panels: { bestBets: false, definition: false },
		noResults: true,
	},
	{
		label: 'Cancer.gov Spanish input focus',
		testPath: '/?cfg=1&swKeyword=investigación del cáncer',
		selectors: ['#NCI-app-root'],
		viewports: [
			{ label: 'desktop', width: 1025, height: 600 },
			{ label: 'tablet', width: 650, height: 900 },
			{ label: 'mobile', width: 320, height: 800 },
		],
		// Fixed preview-shell controls can overlap the app crop.
		removeSelectors: ['body > .jm-wrapper', '.usa-footer__nci-return-to-top'],
		misMatchThreshold: 0.1,
		requireSameDimensions: true,
		panels: { bestBets: false, definition: false },
		action: 'focus',
	},
	{
		label: 'Cancer.gov Spanish search button hover',
		testPath: '/?cfg=1&swKeyword=investigación del cáncer',
		selectors: ['#NCI-app-root'],
		viewports: [
			{ label: 'desktop', width: 1025, height: 600 },
			{ label: 'tablet', width: 650, height: 900 },
			{ label: 'mobile', width: 320, height: 800 },
		],
		// Fixed preview-shell controls can overlap the app crop.
		removeSelectors: ['body > .jm-wrapper', '.usa-footer__nci-return-to-top'],
		misMatchThreshold: 0.01,
		requireSameDimensions: true,
		panels: { bestBets: false, definition: false },
		action: 'searchHover',
	},
	{
		label: 'Cancer.gov Spanish pagination number hover',
		testPath: '/?cfg=1&swKeyword=investigación del cáncer',
		selectors: ['#NCI-app-root'],
		viewports: [
			{ label: 'desktop', width: 1025, height: 600 },
			{ label: 'tablet', width: 650, height: 900 },
			{ label: 'mobile', width: 320, height: 800 },
		],
		// Fixed preview-shell controls can overlap the app crop.
		removeSelectors: ['body > .jm-wrapper', '.usa-footer__nci-return-to-top'],
		misMatchThreshold: 0.1,
		requireSameDimensions: true,
		panels: { bestBets: false, definition: false },
		action: 'pageHover',
	},
	{
		label: 'Cancer.gov Spanish Next hover',
		testPath: '/?cfg=1&swKeyword=investigación del cáncer',
		selectors: ['#NCI-app-root'],
		// NCIDS hides Next at mobile widths; never force the control visible.
		viewports: [
			{ label: 'desktop', width: 1025, height: 600 },
			{ label: 'tablet', width: 650, height: 900 },
		],
		// Fixed preview-shell controls can overlap the app crop.
		removeSelectors: ['body > .jm-wrapper', '.usa-footer__nci-return-to-top'],
		misMatchThreshold: 0.1,
		requireSameDimensions: true,
		panels: { bestBets: false, definition: false },
		action: 'nextHover',
	},
	{
		label: 'Cancer.gov Spanish autosuggest matching',
		testPath: '/?cfg=1&swKeyword=investigación del cáncer',
		selectors: ['#NCI-app-root'],
		viewports: [
			{ label: 'desktop', width: 1025, height: 600 },
			{ label: 'tablet', width: 650, height: 900 },
			{ label: 'mobile', width: 320, height: 800 },
		],
		// Fixed preview-shell controls can overlap the app crop.
		removeSelectors: ['body > .jm-wrapper', '.usa-footer__nci-return-to-top'],
		misMatchThreshold: 0.1,
		requireSameDimensions: true,
		panels: { bestBets: false, definition: false },
		action: 'suggest',
		suggestion: 'bre',
	},
	{
		label: 'Cancer.gov Spanish autosuggest empty',
		testPath: '/?cfg=1&swKeyword=investigación del cáncer',
		selectors: ['#NCI-app-root'],
		viewports: [
			{ label: 'desktop', width: 1025, height: 600 },
			{ label: 'tablet', width: 650, height: 900 },
			{ label: 'mobile', width: 320, height: 800 },
		],
		// Fixed preview-shell controls can overlap the app crop.
		removeSelectors: ['body > .jm-wrapper', '.usa-footer__nci-return-to-top'],
		misMatchThreshold: 0.1,
		requireSameDimensions: true,
		panels: { bestBets: false, definition: false },
		action: 'suggest',
		suggestion: 'xyz',
	},
];
