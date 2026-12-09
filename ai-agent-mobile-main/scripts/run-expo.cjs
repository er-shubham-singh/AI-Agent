const path = require('node:path');

const polyfillPath = path.resolve(__dirname, 'polyfill-node.cjs');
const reqFlag = `--require=${polyfillPath.includes(' ') ? `"${polyfillPath}"` : polyfillPath}`;
process.env.NODE_OPTIONS = [process.env.NODE_OPTIONS, reqFlag].filter(Boolean).join(' ');

require(polyfillPath);

const expoCli = path.resolve(__dirname, '../node_modules/expo/bin/cli');
process.argv = [process.argv[0], expoCli, ...process.argv.slice(2)];
require(expoCli);
