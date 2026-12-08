/**
 * @file DCEG visual scenarios for the standalone preview's cfg=2.
 * Plain/no results and independent interactions; featured APIs stay disabled.
 * Labels and viewport names form reference filenames; keep them stable.
 */

/** @type {import('../engine_scripts/playwright/app').ScenarioDefinition[]} */
module.exports = [
	{
		label: 'DCEG results',
		testPath: '/?cfg=2&swKeyword=cancer',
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
		label: 'DCEG no results',
		testPath: '/?cfg=2&swKeyword=xyz',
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
		label: 'DCEG input focus',
		testPath: '/?cfg=2&swKeyword=cancer',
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
		label: 'DCEG search button hover',
		testPath: '/?cfg=2&swKeyword=cancer',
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
		label: 'DCEG pagination number hover',
		testPath: '/?cfg=2&swKeyword=cancer',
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
		label: 'DCEG Next hover',
		testPath: '/?cfg=2&swKeyword=cancer',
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
		label: 'DCEG autosuggest matching',
		testPath: '/?cfg=2&swKeyword=cancer',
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
		label: 'DCEG autosuggest empty',
		testPath: '/?cfg=2&swKeyword=cancer',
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
