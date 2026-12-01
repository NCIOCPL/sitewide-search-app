/**
 * @file DCCPS multisite visual scenarios for the standalone preview's cfg=5.
 * Nine-site plain/no results and interactions; featured APIs stay disabled.
 * Labels and viewport names form reference filenames; keep them stable.
 */

/** @type {import('../engine_scripts/playwright/app').ScenarioDefinition[]} */
module.exports = [
	{
		label: 'DCCPS results',
		testPath: '/?cfg=5&swKeyword=tumor',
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
		label: 'DCCPS no results',
		testPath: '/?cfg=5&swKeyword=xyz',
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
		label: 'DCCPS input focus',
		testPath: '/?cfg=5&swKeyword=tumor',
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
		label: 'DCCPS search button hover',
		testPath: '/?cfg=5&swKeyword=tumor',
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
		label: 'DCCPS pagination number hover',
		testPath: '/?cfg=5&swKeyword=tumor',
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
		label: 'DCCPS Next hover',
		testPath: '/?cfg=5&swKeyword=tumor',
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
		label: 'DCCPS autosuggest matching',
		testPath: '/?cfg=5&swKeyword=tumor',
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
		label: 'DCCPS autosuggest empty',
		testPath: '/?cfg=5&swKeyword=tumor',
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
