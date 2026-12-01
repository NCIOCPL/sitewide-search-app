/**
 * @file Node-only checks for scenario discovery, capture policy, and explicit
 * fixture coverage. No preview server or browser is needed; temporary scenario
 * modules are created outside the repository to exercise discovery safely.
 */

const assert = require('node:assert/strict');
const { spawnSync } = require('node:child_process');
const { globSync, mkdirSync, mkdtempSync, readFileSync, renameSync, rmSync, writeFileSync } = require('node:fs');
const { tmpdir } = require('node:os');
const { test } = require('node:test');
const path = require('node:path');
const config = require('../../backstop.config');

const cwd = path.resolve(__dirname, '../..');
const files = globSync(process.env.BACKSTOP_SCENARIO_GLOB || 'backstop_data/scenarios/**/*.js', { cwd }).sort();
const sources = files.flatMap((file) => require(path.resolve(cwd, file)));

/**
 * Load configuration in a fresh process so environment overrides affect discovery.
 * @param {Object.<string, string>} env Environment overrides merged with this process.
 * @returns {import('node:child_process').SpawnSyncReturns<string>} Exit details and JSON stdout on success.
 */
const loadConfig = (env) => spawnSync(process.execPath, ['-e', "console.log(JSON.stringify(require('./backstop.config').scenarios))"], { cwd, env: { ...process.env, ...env }, encoding: 'utf8' });

/**
 * Count screenshots from scenario-owned viewports, not the empty shared array.
 * @param {Object[]} scenarios Definitions with a viewports array.
 * @returns {number} Total responsive captures.
 */
const captureCount = (scenarios) => scenarios.reduce((sum, scenario) => sum + scenario.viewports.length, 0);

/**
 * Verify URL expansion preserves every source option and capture, regardless of order.
 * Generic objects allow discovery tests to use arbitrary capture options.
 * @param {Object[]} scenarios Expanded configuration entries with absolute URLs.
 * @param {Object[]} definitions Original scenario definitions before URL expansion.
 * @param {string} baseUrl Local origin used to resolve each testPath.
 * @returns {void}
 * @throws {Error} If labels, options, resolved URLs, or capture counts differ.
 */
function assertExpansion(scenarios, definitions, baseUrl) {
	assert.ok(definitions.length > 0, 'Expected discovered scenario definitions');
	assert.equal(scenarios.length, definitions.length);
	assert.equal(new Set(scenarios.map(({ label }) => label)).size, scenarios.length, 'Expanded labels must be unique');
	const byLabel = new Map(definitions.map((scenario) => [scenario.label, scenario]));
	assert.equal(byLabel.size, definitions.length, 'Source labels must be unique');
	for (const { url, ...options } of scenarios) {
		const source = byLabel.get(options.label);
		assert.ok(source, `Undiscovered scenario: ${options.label}`);
		assert.deepEqual(options, source, 'Root configuration must preserve scenario options');
		assert.equal(url, new URL(source.testPath, baseUrl).href);
	}
	assert.equal(captureCount(scenarios), captureCount(definitions), 'All scenario-owned viewports must be preserved');
}

test('discovered scenario arrays retain their options and capture counts', () => {
	assert.deepEqual(config.viewports, [], 'Backstop requires a shared array; viewport sizes belong to scenarios');
	assertExpansion(config.scenarios, sources, process.env.testBaseUrl || 'http://localhost:3000');
});

test('file glob selects a discovered module and respects the local base URL', () => {
	const file = files.find((file) => require(path.resolve(cwd, file)).length > 0);
	assert.ok(file, 'Expected a nonempty scenario module');
	const result = loadConfig({ BACKSTOP_SCENARIO_GLOB: file, testBaseUrl: 'http://localhost:3005' });
	assert.equal(result.status, 0, result.stderr);
	assertExpansion(JSON.parse(result.stdout), require(path.resolve(cwd, file)), 'http://localhost:3005');
});

test('arbitrary nested filenames and multiple scenarios need no registration, even after renaming', (t) => {
	const directory = mkdtempSync(path.join(tmpdir(), 'sws-scenario-discovery-'));
	t.after(() => rmSync(directory, { recursive: true, force: true }));
	const nested = path.join(directory, 'nested');
	mkdirSync(nested);
	const definitions = [
		{ label: 'Alternate search', testPath: '/?cfg=4&swKeyword=tumor', selectors: ['#alternate'], viewports: [{ label: 'wide', width: 1440, height: 900 }], misMatchThreshold: 0.25, requireSameDimensions: false },
		{
			label: 'Narrow search',
			testPath: '/?cfg=2&swKeyword=cancer',
			selectors: ['#search'],
			viewports: [
				{ label: 'narrow', width: 375, height: 812 },
				{ label: 'medium', width: 768, height: 1024 },
			],
			removeSelectors: ['.preview-only'],
		},
		{ label: 'Another case', testPath: '/?cfg=0&swKeyword=tumor', selectors: ['#other'], viewports: [{ label: 'small', width: 400, height: 700 }] },
	];
	const original = path.join(directory, 'z-descriptive-name.js');
	writeFileSync(original, `module.exports = ${JSON.stringify(definitions.slice(0, 1))};`);
	writeFileSync(path.join(nested, 'a-other-cases.js'), `module.exports = ${JSON.stringify(definitions.slice(1))};`);
	const env = { BACKSTOP_SCENARIO_GLOB: `${directory}/**/*.js`, testBaseUrl: 'http://localhost:3005' };
	/**
	 * Recheck the same temporary definitions before and after renaming a module.
	 * @returns {void}
	 */
	const verify = () => {
		const result = loadConfig(env);
		assert.equal(result.status, 0, result.stderr);
		assertExpansion(JSON.parse(result.stdout), definitions, env.testBaseUrl);
	};
	verify();
	renameSync(original, path.join(directory, 'a-renamed-case.js'));
	verify();
	const result = loadConfig({ ...env, BACKSTOP_SCENARIO_GLOB: path.join(nested, 'a-other-cases.js') });
	assert.equal(result.status, 0, result.stderr);
	assertExpansion(JSON.parse(result.stdout), definitions.slice(1), env.testBaseUrl);
});

test('unmatched glob and nonlocal base URL fail explicitly', () => {
	assert.match(loadConfig({ BACKSTOP_SCENARIO_GLOB: 'backstop_data/scenarios/missing-*.js' }).stderr, /matched no files/);
	assert.match(loadConfig({ testBaseUrl: 'https://www.cancer.gov' }).stderr, /local HTTP preview URL/);
});

// Check the complete ticket contract even when capture discovery is filtered.
// This is an assertion matrix, not a second scenario registration mechanism.
const suite = globSync('backstop_data/scenarios/**/*.js', { cwd }).flatMap((file) => require(path.resolve(cwd, file)));
const expectedCoverage = [
	{
		cfg: '0',
		collection: 'cgov',
		language: 'en',
		site: 'all',
		plain: 'dceg',
		results: [
			['dceg', false, false],
			['cancer risk assessment tools', true, false],
			['breast cancer', false, true],
			['tumor', true, true],
		],
	},
	{
		cfg: '1',
		collection: 'cgov',
		language: 'es',
		site: 'all',
		plain: 'investigación del cáncer',
		results: [
			['investigación del cáncer', false, false],
			['Medicamentos para el cancer', true, false],
			['cáncer de mama', false, true],
			['carcinoma', true, true],
		],
	},
	{ cfg: '2', collection: 'doc', language: 'en', site: 'dceg.cancer.gov', plain: 'cancer', results: [['cancer', false, false]] },
	{ cfg: '3', collection: 'doc', language: 'en', site: 'www.cancer.gov/rare-brain-spine-tumor', plain: 'cancer risk assessment tools', results: [['cancer risk assessment tools', false, false]] },
	{ cfg: '4', collection: 'doc', language: 'es', site: 'www.cancer.gov/rare-brain-spine-tumor', plain: 'cancer risk assessment tools', results: [['cancer risk assessment tools', false, false]] },
	{ cfg: '5', collection: 'doc', language: 'en', site: 'multisite', plain: 'tumor', results: [['tumor', false, false]] },
];

/**
 * Read preview parameters without duplicating scenario-specific keyword fields.
 * @param {Object} scenario Definition containing a relative testPath.
 * @returns {URLSearchParams} Configuration and search parameters.
 */
const paramsFor = (scenario) => new URL(scenario.testPath, 'http://localhost:3000').searchParams;

/**
 * Require an explicit JSON payload instead of accepting the proxy's empty fallback.
 * @param {...string} segments Path segments relative to support/mock-data.
 * @returns {Object|Object[]} Parsed fixture payload.
 * @throws {Error} If a selected fixture is missing or contains invalid JSON.
 */
const readFixture = (...segments) => JSON.parse(readFileSync(path.join(cwd, 'support/mock-data', ...segments), 'utf8'));

test('all six configurations cover the agreed states and responsive capture contract', () => {
	assert.equal(suite.length, 54);
	assert.equal(captureCount(suite), 156);
	assert.equal(new Set(suite.map(({ label }) => label)).size, suite.length);
	for (const { cfg, plain, results } of expectedCoverage) {
		const scenarios = suite.filter((item) => paramsFor(item).get('cfg') === cfg);
		const resultStates = scenarios.filter((item) => !item.action).map((item) => [paramsFor(item).get('swKeyword'), item.panels.bestBets, item.panels.definition, !!item.noResults]);
		const expectedStates = [...results.map((state) => [...state, false]), ['xyz', false, false, true]];
		assert.deepEqual(resultStates.sort(), expectedStates.sort(), `Incorrect result states for cfg=${cfg}`);
		const interactions = scenarios.filter((item) => item.action);
		assert.deepEqual(interactions.map((item) => `${item.action}:${item.suggestion || ''}`).sort(), ['focus:', 'searchHover:', 'pageHover:', 'nextHover:', 'suggest:bre', 'suggest:xyz'].sort());
		for (const item of interactions) {
			assert.equal(paramsFor(item).get('swKeyword'), plain, 'Interactions must independently start on plain results');
			assert.deepEqual(item.panels, { bestBets: false, definition: false });
			assert.equal(!!item.noResults, false);
		}
		for (const item of scenarios) {
			assert.deepEqual(item.selectors, ['#NCI-app-root']);
			assert.deepEqual(item.removeSelectors, ['body > .jm-wrapper', '.usa-footer__nci-return-to-top']);
			assert.equal(item.misMatchThreshold, item.action === 'searchHover' ? 0.01 : 0.1, `Incorrect mismatch threshold: ${item.label}`);
			assert.equal(item.requireSameDimensions, true);
			const viewports = [
				{ label: 'desktop', width: 1025, height: 600 },
				{ label: 'tablet', width: 650, height: 900 },
			];
			if (item.action !== 'nextHover') viewports.push({ label: 'mobile', width: 320, height: 800 });
			assert.deepEqual(item.viewports, viewports, `Incorrect viewports: ${item.label}`);
		}
	}
});

test('every selected endpoint has an explicit, internally consistent local fixture', () => {
	for (const item of suite) {
		const params = paramsFor(item);
		const { cfg, collection, language, site } = expectedCoverage.find((expected) => expected.cfg === params.get('cfg'));
		const keyword = params.get('swKeyword');
		const search = readFixture('Search', collection, language, site, `${site === 'multisite' ? '9_' : ''}${keyword}_0-20.json`);
		assert.equal(search.results.length, Math.min(20, search.totalResults), `Invalid search fixture: ${item.label}`);
		assert.equal(search.totalResults === 0, !!item.noResults);
		if (cfg === '0' || cfg === '1') {
			const bestBets = readFixture('bestbets/v1/BestBets/live', language, `${keyword}.json`);
			const definition = readFixture('glossary/v1/Terms/search/Cancer.gov/Patient', language, `${keyword.toLowerCase()}.json`);
			assert.equal(bestBets.length > 0, item.panels.bestBets);
			assert.equal(definition.results.length > 0, item.panels.definition);
			if (item.panels.definition) {
				assert.equal(definition.results[0].language, language, `Wrong glossary language: ${item.label}`);
				assert.equal(definition.results[0].termName, keyword, `Wrong glossary term: ${item.label}`);
			}
		}
		if (item.action === 'suggest') {
			const suggestions = readFixture('Autosuggest', collection, language, `${item.suggestion}.json`).results;
			assert.equal(suggestions.length, item.suggestion === 'bre' ? 3 : 0);
			assert.ok(suggestions.every(({ term }) => term.startsWith(item.suggestion)));
		}
	}
	for (const collection of ['cgov', 'doc']) {
		assert.deepEqual(
			readFixture('Autosuggest', collection, 'en', 'bre.json').results.map(({ term }) => term),
			['breast cancer', 'breast cancer screening', 'breast reconstruction']
		);
		assert.deepEqual(
			readFixture('Autosuggest', collection, 'es', 'bre.json').results.map(({ term }) => term),
			['brecha aniónica', 'brecha de cobertura', 'brecha de salud']
		);
	}
});

test('updated-ticket synthetic fixtures retain their documented provenance and paging contract', () => {
	for (const [language, keyword, total] of [
		['en', 'breast cancer', 20180],
		['es', 'cáncer de mama', 1520],
	]) {
		const search = readFixture('Search/cgov', language, 'all', `${keyword}_0-20.json`);
		assert.equal(search.totalResults, total);
		assert.equal(search.results.length, 20);
		assert.equal(new Set(search.results.map(({ url }) => url)).size, 20, 'Synthetic result URLs must be unique');
		assert.deepEqual(search.results[0], { title: 'Mock result', url: 'https://www.cancer.gov/mock', contentType: 'cgvArticle', description: 'Mock description' });
		assert.ok(search.results.slice(1).every(({ title }) => title.includes(language === 'en' ? 'mock result' : 'resultado simulado')));
	}
	const definition = readFixture('glossary/v1/Terms/search/Cancer.gov/Patient/en/breast cancer.json').results[0];
	assert.match(definition.definition.text, /synthetic fixture text, not an official NCI definition/);
	assert.equal(definition.definition.html, definition.definition.text);
	assert.equal(definition.pronunciation, null, 'Do not invent audio or pronunciation metadata');
	assert.deepEqual(definition.relatedResources, []);
	assert.deepEqual(definition.media, []);
	const site = 'www.cancer.gov/rare-brain-spine-tumor';
	assert.deepEqual(readFixture('Search/doc/es', site, 'cancer risk assessment tools_0-20.json'), readFixture('Search/doc/es', site, 'tumor_0-20.json'));
	const english = readFixture('Search/doc/en', site, 'cancer risk assessment tools_0-20.json');
	const dceg = readFixture('Search/doc/en/dceg.cancer.gov/cancer risk assessment tools_0-20.json');
	assert.deepEqual(english, { ...dceg, results: dceg.results.slice(0, 20) });
});
