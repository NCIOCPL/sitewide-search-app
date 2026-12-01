/**
 * @file NCI-Connect Spanish visual scenarios for the standalone preview's cfg=4.
 * Spanish plain/no results and interactions; featured APIs stay disabled.
 * Labels and viewport names form reference filenames; keep them stable.
 */

/** @type {import('../engine_scripts/playwright/app').ScenarioDefinition[]} */
module.exports = [
	{
		label: 'NCI-Connect Spanish results',
		testPath: '/?cfg=4&swKeyword=cancer risk assessment tools',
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
		label: 'NCI-Connect Spanish no results',
		testPath: '/?cfg=4&swKeyword=xyz',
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
		label: 'NCI-Connect Spanish input focus',
		testPath: '/?cfg=4&swKeyword=cancer risk assessment tools',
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
		label: 'NCI-Connect Spanish search button hover',
		testPath: '/?cfg=4&swKeyword=cancer risk assessment tools',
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
		label: 'NCI-Connect Spanish pagination number hover',
		testPath: '/?cfg=4&swKeyword=cancer risk assessment tools',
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
		label: 'NCI-Connect Spanish Next hover',
		testPath: '/?cfg=4&swKeyword=cancer risk assessment tools',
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
		label: 'NCI-Connect Spanish autosuggest matching',
		testPath: '/?cfg=4&swKeyword=cancer risk assessment tools',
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
		label: 'NCI-Connect Spanish autosuggest empty',
		testPath: '/?cfg=4&swKeyword=cancer risk assessment tools',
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
