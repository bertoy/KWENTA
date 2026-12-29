// Runs after "npx cap add android": icons, permissions, version and signing. Usage: node android-setup.js sulat
const fs = require('fs'), path = require('path'), A = 'android/app/', R = A + 'src/main/res/';
const id = process.argv[2], app = require('./apps.json')[id]; if (!app) throw new Error('Say which app: sulat, kwenta or palabas');
const edit = (f, pairs) => { let s = fs.readFileSync(f, 'utf8'); for (const [a, b] of pairs) { if (!s.includes(a)) throw new Error(`${f}: could not find "${a}"`); s = s.replace(a, () => b); } fs.writeFileSync(f, s); };
fs.cpSync('android-res/' + id, R, { recursive: true });
fs.writeFileSync(R + 'values/ic_launcher_background.xml', '<?xml version="1.0" encoding="utf-8"?>\n<resources>\n    <color name="ic_launcher_background">' + app.color + '</color>\n</resources>\n');
for (const d of fs.readdirSync(R)) if (d.startsWith('drawable')) fs.rmSync(path.join(R, d, 'splash.png'), { force: true });
fs.writeFileSync(R + 'drawable/splash.xml', '<?xml version="1.0" encoding="utf-8"?>\n<shape xmlns:android="http://schemas.android.com/apk/res/android" android:shape="rectangle">\n    <solid android:color="#F2F4F7" />\n</shape>\n');
const perm = (n, x = '') => `    <uses-permission android:name="android.permission.${n}"${x} />\n`;
edit(A + 'src/main/AndroidManifest.xml', [
  ['android:allowBackup="true"', 'android:allowBackup="false"\n        android:requestLegacyExternalStorage="true"'],
  ['android:launchMode="singleTask"', 'android:launchMode="singleTask"\n            android:windowSoftInputMode="adjustResize"'],
  ['            </intent-filter>', `            </intent-filter>
            <intent-filter android:label="${app.name}">
                <action android:name="android.intent.action.VIEW" />
                <category android:name="android.intent.category.DEFAULT" />
                <data android:scheme="content" />
                <data android:scheme="file" />
${app.types.map(t => `                <data android:mimeType="${t}" />
`).join('')}            </intent-filter>`],
  ['</manifest>', perm('READ_EXTERNAL_STORAGE', ' android:maxSdkVersion="29"') + perm('WRITE_EXTERNAL_STORAGE', ' android:maxSdkVersion="29"') + perm('ACCESS_WIFI_STATE') + perm('CHANGE_WIFI_MULTICAST_STATE') + (app.mic ? perm('RECORD_AUDIO') + perm('MODIFY_AUDIO_SETTINGS') + '    <uses-feature android:name="android.hardware.microphone" android:required="false" />\n' : '') + '</manifest>'],
]);
// Printing code
const J = A + 'src/main/java/' + app.appId.replace(/\./g, '/') + '/'; for (const f of fs.readdirSync('android-src')) fs.writeFileSync(J + f, fs.readFileSync('android-src/' + f, 'utf8').replace('package PKG;', `package ${app.appId};`));
fs.writeFileSync(J + 'MainActivity.java', `package ${app.appId};\n\nimport android.os.Bundle;\nimport com.getcapacitor.BridgeActivity;\n\npublic class MainActivity extends BridgeActivity {\n    @Override\n    public void onCreate(Bundle state) {\n        registerPlugin(PrinterPlugin.class);\n        super.onCreate(state);\n    }\n}\n`);
const V = require('./package.json').version, run = parseInt(process.env.GITHUB_RUN_NUMBER || '1', 10), n = 1000 * parseInt(V, 10) + run;
edit(A + 'build.gradle', [
  ['versionCode 1', 'versionCode ' + n], ['versionName "1.0"', `versionName "${V}.${run}"`],
  ['    buildTypes {\n        release {', `    lint {\n        checkReleaseBuilds false\n        abortOnError false\n    }\n    signingConfigs {\n        opisina {\n            storeFile file('../../signing/opisina.jks')\n            storePassword 'opisinaapp'\n            keyAlias 'opisina'\n            keyPassword 'opisinaapp'\n        }\n    }\n    buildTypes {\n        release {\n            signingConfig signingConfigs.opisina`],
]);
console.log(app.name + ' Android project ready, version ' + V + '.' + run);
