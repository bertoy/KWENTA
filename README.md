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
4. Download **Sulat-v4-APK**, **Kwenta-v4-APK** and **Palabas-v4-APK**. Unzip each one, copy the `.apk` to the tablet and open it.

Later builds install over the old ones and keep your files. Keep `signing/opisina.jks`.

## Moving files from Opisina

In Opisina use *Settings > Back up all*. Restore that same backup file in each new app; each one takes only its own kind of file.

## Which version do I have?

The version and date are under the app name on the first screen. The number comes from `package.json`. To update, replace **all** files in the repository, then check that the new run in **Actions** makes files with the new number.

## Printing

*File > Print*, the printer button, or Ctrl+P. Choose the Android print screen (any printer Android knows), or *Find Wi-Fi printers* to print directly with copies, paper, sides, colour and quality. Direct printing uses IPP, the standard behind Mopria and AirPrint. The code is in `src/print.js` and `android-src/`.

## Fonts

Android has no Office fonts, so the apps carry free ones under the Office names: Carlito for Calibri, Caladea for Cambria, Arimo for Arial, Tinos for Times New Roman and Cousine for Courier New have the same letter widths. The others are the nearest free match. Files keep the Office font name, so Microsoft Office uses the real font. You can add your own licensed .ttf or .otf files in *Settings and backup > Fonts*. The bundled fonts come from Fontsource under the SIL Open Font License or Apache License 2.0; `fonts.json` lists them.

## Files

- `fonts.json` the font list
- `src/pages.js` page layout, `src/ruler.js` rulers, `src/draw.js` shapes and drawings, `src/media.js` and `src/emf.js` picture formats

- `apps.json` names, colours and file types of the three apps
- `src/doc.js`, `src/docx.js`, `src/rib-doc.js` Sulat
- `src/sheet.js`, `src/calc.js`, `src/xlsx.js`, `src/rib-sheet.js` Kwenta
- `src/deck.js`, `src/pptx.js`, `src/rib-deck.js` Palabas
- `src/app.js`, `src/ribbon.js`, `src/math.js`, `src/shared.js` shared by all three

`npm ci && npm run build` makes the three pages in `preview/`, which open in any browser.
