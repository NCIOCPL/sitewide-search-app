/**
 * @file Cancer.gov English visual scenarios for the standalone preview's cfg=0.
 * Featured-panel combinations, plain/no results, and independent interactions.
 * Labels and viewport names form reference filenames; keep them stable.
 */

/** @type {import('../engine_scripts/playwright/app').ScenarioDefinition[]} */
module.exports = [
	{
		label: 'Cancer.gov English results',
		testPath: '/?cfg=0&swKeyword=tumor',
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
		label: 'Cancer.gov English plain results',
		testPath: '/?cfg=0&swKeyword=dceg',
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
		label: 'Cancer.gov English best bets without definition',
		testPath: '/?cfg=0&swKeyword=cancer risk assessment tools',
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
		label: 'Cancer.gov English definition without best bets',
		testPath: '/?cfg=0&swKeyword=breast cancer',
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
		label: 'Cancer.gov English no results',
		testPath: '/?cfg=0&swKeyword=xyz',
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
		label: 'Cancer.gov English input focus',
		testPath: '/?cfg=0&swKeyword=dceg',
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
		label: 'Cancer.gov English search button hover',
		testPath: '/?cfg=0&swKeyword=dceg',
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
		label: 'Cancer.gov English pagination number hover',
		testPath: '/?cfg=0&swKeyword=dceg',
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
		label: 'Cancer.gov English Next hover',
		testPath: '/?cfg=0&swKeyword=dceg',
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
		label: 'Cancer.gov English autosuggest matching',
		testPath: '/?cfg=0&swKeyword=dceg',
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
		label: 'Cancer.gov English autosuggest empty',
		testPath: '/?cfg=0&swKeyword=dceg',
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
