/**
 * @file Run Backstop reference/test with a managed local preview server.
 * Uses testBaseUrl's port, waits for HTTP readiness, and stops the server after
 * Backstop exits. Remaining CLI arguments are forwarded without changing labels.
 */

const { startAndTest } = require('start-server-and-test');
const path = require('node:path');

const [command, ...args] = process.argv.slice(2);
if (!['reference', 'test'].includes(command)) {
	throw new Error('Expected reference or test.');
}
const config = require('../backstop.config');
const url = new URL(config.scenarios[0].url);
process.env.PORT = url.port || '80';
if (url.hostname === '[::1]') process.env.HOST = '::1';

/**
 * Escape one argument for the shell used by start-server-and-test.
 * Preserves spaces and embedded quotes in flags such as Backstop's label filter.
 * @param {string} value One CLI argument, executable path, or config flag.
 * @returns {string} Single-quoted shell argument with embedded quotes escaped.
 */
const quote = (value) => `'${value.replace(/'/g, "'\\''")}'`;
const cli = path.join(path.dirname(require.resolve('backstopjs/package.json')), 'cli/index.js');
startAndTest({
	services: [{ start: 'npm run start:silent', url: url.origin }],
	test: [process.execPath, cli, command, '--config=backstop.config.js', ...args].map(quote).join(' '),
	namedArguments: { expect: 200 },
}).catch((error) => {
	console.error(error.message || error);
	process.exitCode = 1;
});
