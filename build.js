// Builds one app: node build.js sulat | kwenta | palabas. With no name it builds all three previews.
const fs = require('fs'), path = require('path'), { build } = require('esbuild'), A = require('./apps.json');
async function one(id) {
  const kind = A[id].kind, dir = 'www'; fs.rmSync(dir, { recursive: true, force: true }); fs.mkdirSync(dir); fs.mkdirSync('preview', { recursive: true });
  const o = { bundle: true, minify: true, target: ['chrome94'], legalComments: 'none', logLevel: 'warning', logOverride: { 'duplicate-object-key': 'silent' }, platform: 'browser', external: ['node:*', 'fs', 'https'], loader: { '.woff2': 'dataurl' }, define: { global: 'globalThis' }, plugins: [{ name: 'kind', setup(b) { b.onResolve({ filter: /^\.\/kind\.js$/ }, () => ({ path: path.resolve('src', `kind-${kind}.js`) })); } }] };
  await build({ ...o, entryPoints: ['src/app.js'], outfile: dir + '/app.js', format: 'iife' }); await build({ ...o, entryPoints: ['src/style.css'], outfile: dir + '/style.css' }); const page = fs.readFileSync('src/index.html', 'utf8').replace('<title>App<', `<title>${A[id].name}<`); fs.writeFileSync(dir + '/index.html', page);
  const js = fs.readFileSync(dir + '/app.js', 'utf8').replace(/<\/script/gi, '<\\/script').replace(/<!--/g, '<\\!--'); fs.writeFileSync(`preview/${A[id].name}.html`, page.replace('<link rel="stylesheet" href="style.css">', () => '<style>' + fs.readFileSync(dir + '/style.css', 'utf8') + '</style>').replace('<script src="app.js"></script>', () => '<script>' + js + '</script>'));
  fs.writeFileSync('capacitor.config.json', JSON.stringify({ appId: A[id].appId, appName: A[id].name, webDir: 'www', backgroundColor: '#f2f4f7', android: { adjustMarginsForEdgeToEdge: 'auto' } }, null, 2)); console.log('Built', A[id].name);
}
(async () => { const l = process.argv[2] ? [process.argv[2]] : Object.keys(A); for (const id of l) { if (!A[id]) throw new Error('Unknown app ' + id); await one(id); } })().catch(e => { console.error(e); process.exit(1); });
