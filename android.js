// Makes the Android project for one app. Usage: npm run android -- sulat
const { execSync } = require('child_process'), fs = require('fs'), id = process.argv[2];
if (!require('./apps.json')[id]) { console.error('Say which app: npm run android -- sulat (or kwenta, palabas)'); process.exit(1); }
fs.rmSync('android', { recursive: true, force: true });
for (const c of [`node build.js ${id}`, 'npx cap add android', `node android-setup.js ${id}`, 'npx cap sync android']) execSync(c, { stdio: 'inherit' });
