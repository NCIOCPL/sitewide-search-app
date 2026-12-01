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
// start-server-and-test runs its test command in a shell. Quote forwarded
// Backstop flags so --filter="English input focus" keeps its normal meaning.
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
