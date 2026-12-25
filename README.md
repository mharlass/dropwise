# Dropwise

A coffee-water concentrate calculator with a weighing checklist, mineral inventory, dropper calibration, drink comparison and local profiles. The app includes eight original recipes, four Round 2 DIY blends and four anhydrous variants. It uses plain HTML, CSS and JavaScript with local SVGs and fonts. There is no build step, backend, login, telemetry or external runtime dependency.

## Publish on GitHub Pages

1. Extract the GitHub Pages ZIP. Copy **the contents** to the root of your GitHub repository. The files `index.html`, `app.js`, `model.js`, `.nojekyll` and the folder `fonts/` should all be at that level. Commit everything to `main`. Do not upload only the ZIP itself.
2. Open **Settings → Pages** in the repository. Under **Build and deployment**, choose **Deploy from a branch**. Select **main** and **/(root)**, then save.
3. When the Pages deployment finishes, open the URL shown there. An ordinary project site is available at `https://<account>.github.io/<repository>/`. The app uses relative paths and hash navigation so it also works in a project subdirectory.
4. On your previous Dropwise site, open **Profiles → Export all**. On your new site, choose **Import → Choose file** and import that JSON. Save any working recipe or drink as a profile before exporting. Profiles stay in each browser’s local storage and do not sync across hosts or devices.

Keep personal profile backups out of a public repository. All deployment files can be served publicly. GitHub documents the [Pages publishing source](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site).

## Run locally

From the extracted folder, run `python3 -m http.server 8000 --bind 127.0.0.1` and open [Dropwise on this computer](http://127.0.0.1:8000). Use an HTTP server because browsers restrict JavaScript modules opened directly from disk. In a developer checkout that has a `dist/` directory, add `--directory dist` to the command.

## Use the calculator

- Open the recipe selector and choose **Round 2 DIY** for Epsom salt or **Anhydrous** for MgSO₄ without crystal water. The guide explains the recipe versions. New browsers open on Laurentide v8.4. Existing browsers keep the current working recipe.
- Under **My minerals**, select the forms available to you. The recipe selector highlights missing ingredients and can filter to recipes you can make.
- **Edit → Swap form** handles supported stock dilutions and hydrates, adjusting the water weight. Use **Start mixing** to check off individual weights.
- The moon or sun toggles appearance. **Settings** includes system appearance, weight units, precision, drop step, zero rows, new-recipe defaults and global chemistry. **Workbook** is the default for ion estimates. **Adjusted** changes selected ion calculations only.
- **Drink mixer → Examples** loads the two original or Round 2 example drinks. Choose distilled, known or estimated reverse-osmosis water.
- **Guide** contains the instructions, source workbooks, assumptions and chemical references. [MATH-AUDIT.md](MATH-AUDIT.md) gives the full numerical comparisons and limitations.

## Verify and maintain

Run `npm test` with Node.js 22 or newer, or run `node tests/verify.mjs` and `node tests/audit.mjs` separately. No dependency installation is needed. The test data is a numerical subset of the workbooks and contains no profile backups. Run `python3 package-source.py` after edits to refresh the **Source code** download. This script uses the Python standard library. Commit the new source archive together with the edits.

| File | Purpose |
| --- | --- |
| `index.html` | Entry point, theme initialization, navigation shell |
| `app.js` | Calculator, drink mixer, weighing steps, inventory, profiles and settings |
| `model.js` | Mass solver, per-drop and drink calculations, v2 strings, form swaps |
| `recipes.js` | All 16 built-in recipe codes |
| `preferences.js` | Saved settings, defaults and compatibility with older data |
| `guide.js` | Standalone in-app documentation |
| `styles.css`, `theme.css`, `art.js`, SVGs, `fonts/` | Layout, themes, icons, graphics and fonts |
| `tests/` | Workbook fixtures, reference formula reader, regression tests and audit |
| `Dropwise-source.zip` | Copy of the editable files provided for site visitors, excluding the archive itself |

## Credits and license

This web adaptation of the Dropper Concentrate Ion Calculator and Recipe Creator by Collin Arneson (copyright © 2025) was modified on 25 December 2026. Changes include the interface and illustrations, direct mass solver, merged recipe collections, mineral inventory, guided weighing, form swaps, adjusted estimates and profile management.

The application is distributed without warranty under the [GNU Affero General Public License, version 3](LICENSE.txt). Keep the license, attribution and access to corresponding source available when hosting the app. DM Sans is included under the [SIL Open Font License](fonts/OFL.txt).

