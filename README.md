# Footprint Risk Scanner

## Run in VS Code
1. Unzip, then **File > Open Folder** and pick `footprint-scanner`.
2. Install the **Live Server** extension (by Ritwick Dey).
3. Right-click `index.html` > **Open with Live Server**.

Double-clicking `index.html` also works. An internet connection is needed for the fonts and the PDF library.

## Files
| File | Contents |
|---|---|
| index.html | Page markup |
| css/styles.css | All styling |
| js/data.js | Demo profiles |
| js/platform-risk.js | Platform reputation and risk scoring |
| js/storage.js | Saving, loading and deleting data |
| js/clustering.js | Features and k-means |
| js/visualization.js | PCA and cluster chart |
| js/ui.js | Scan and risk report display |
| js/delete.js | Delete dialogs and selection |
| js/render-result.js | Result panel |
| js/pdf-report.js | PDF export |
| js/main.js | Event wiring and startup |

The scripts share global variables, so keep their order in `index.html`.
