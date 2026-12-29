# Sulat, Kwenta and Palabas

Three separate offline Android apps built from this one folder.

| App | For | Opens and saves |
| --- | --- | --- |
| Sulat | documents | .docx |
| Kwenta | spreadsheets | .xlsx (also opens .csv) |
| Palabas | presentations | .pptx |

## Build the APKs with GitHub

1. Create one **private** repository. (The signing key is inside this folder, so do not make it public.)
2. Upload everything in this folder, including `.github`. If `.github` does not upload, use *Add file > Create new file*, name it `.github/workflows/build-apk.yml`, and paste that file's contents.
3. Open the **Actions** tab, wait for *Build APKs* to turn green and open the run.
4. Download **Sulat-APK**, **Kwenta-APK** and **Palabas-APK**. Unzip each one, copy the `.apk` to the tablet and open it.

Later builds install over the old ones and keep your files. Keep `signing/opisina.jks`.

## Moving files from Opisina

In Opisina use *Settings > Back up all*. Restore that same backup file in each new app; each one takes only its own kind of file.

## Files

- `apps.json` names, colours and file types of the three apps
- `src/doc.js`, `src/docx.js`, `src/rib-doc.js` Sulat
- `src/sheet.js`, `src/calc.js`, `src/xlsx.js`, `src/rib-sheet.js` Kwenta
- `src/deck.js`, `src/pptx.js`, `src/rib-deck.js` Palabas
- `src/app.js`, `src/ribbon.js`, `src/math.js`, `src/shared.js` shared by all three

`npm ci && npm run build` makes the three pages in `preview/`, which open in any browser.
