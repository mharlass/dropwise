# [Open Dropwise · Coffee water calculator ↗](https://mharlass.github.io/dropwise/)

> **Collin Arneson created the original concentrate recipes and the [Dropper Concentrate Ion Calculator and Recipe Creator](https://docs.google.com/spreadsheets/d/1dU1Dx_KdGDZWtbQS4Q8RnI9QnLpDdtMg11umFWD_FVU/edit?usp=sharing).** Dropwise adapts his work for the web so you can weigh a bottle, calibrate your dropper and compare drinks.
>
> Original recipe sheets · [Round 2 DIY](https://docs.google.com/spreadsheets/d/1Vm07yCvY7J1NCYsAK5FaaKn7W0HO7HAwCE0bjrQ2QBg/edit?gid=1237149400#gid=1237149400) · [Anhydrous](https://docs.google.com/spreadsheets/d/1FXHO8cKcH5fmxyr_mFow8VGQnaoAA36OeuMwPhhdC40/edit)

[Weigh a bottle](https://mharlass.github.io/dropwise/#calculator) · [Compare drinks](https://mharlass.github.io/dropwise/#mixer) · [Read the guide](https://mharlass.github.io/dropwise/#guide)

## How much water goes in the bottle?

**Weigh the distilled water once.** Tare the empty bottle, add the listed water, then weigh in each ingredient. The finished mix already includes the water, minerals and any prepared solutions. Leave room to shake the bottle.

For **Laurentide v8.4 (Round 2 DIY)**, choose the row that matches your goal.

| Your goal | Distilled water | Minerals | Finished concentrate |
| --- | ---: | ---: | ---: |
| Make Collin’s original batch | 90.000 g | 4.756 g | **94.756 g** |
| Make 90 g of finished concentrate | 85.482 g | 4.518 g | **90.000 g** |
| Make half the original batch | 45.000 g | 2.378 g | **47.378 g** |

Under **Bottle size**, enter **Distilled water** or tap the pencil beside **Finished mix** to set a final weight. Either choice scales the entire recipe and preserves the dose per drop. The totals use full precision, so rounded ingredient weights can differ slightly when added up.

**Why recipes differ.** Collin’s presets start with 80, 85 or 90 g of water. Those amounts set the batch size. Each blend also needs a different weight of ingredients. A prepared stock already contains water, and some salts contain water in their crystals. **Edit → Swap form** accounts for that water to keep the finished weight and dose steady.

## What are the 300 mL and 60 mL for?

These are two **drink sizes**. Keep both out of the concentrate bottle. In Laurentide, a nominal drop targets 5 ppm per recipe unit in a 300 mL cup. In a 60 mL cup the same drop gives 25 ppm per unit because it is diluted in one fifth as much liquid.

- **Reference cup** and **Target per drop** set how strong to make the concentrate. Changing either recalculates the ingredient weights.
- **Second cup** previews the dose from your measured drop. Change this to compare cup sizes while keeping the bottle recipe intact.
- **Drink mixer** lets you add drops to your actual brewing water and see hardness and alkalinity. Its base water applies to the drinks only.

## Start mixing

1. Choose a recipe. The 16 presets include eight original recipes, four Round 2 DIY blends with Epsom salt and four anhydrous variants. New browsers open on Laurentide v8.4.
2. Select your exact ingredients under **My minerals**. The recipe menu shows what is missing and can filter to recipes you can make.
3. Set the bottle size and choose **Start mixing**. Each large weight is for one ingredient. The running total applies if you tared only the empty bottle.
4. Choose **Save profile** to keep a recipe. Use **Calibrate** to measure your dropper, then **Use in drink** to try a dose.

Profiles stay in the current browser on this site. To move them, save your working recipes and drinks, use **Profiles → Export all**, then **Import → Choose file** on the new device or site. Keep personal backups out of a public repository.

The moon or sun toggles appearance. **Settings** includes system appearance, weight units, precision, drop step, zero rows, new-recipe defaults and global chemistry. **Workbook** is the default for ion estimates. **Adjusted** changes selected ion calculations only. See the [calculation notes](https://mharlass.github.io/dropwise/#guide/math) and [math audit](MATH-AUDIT.md) for numerical comparisons and limitations.

## Host your own copy

Dropwise uses plain HTML, CSS and JavaScript with local SVGs and fonts. There is no build step, backend, login, telemetry or external runtime dependency.

1. Copy the contents of this repository, including `.nojekyll`, `fonts/` and `tests/`, to the root of your GitHub repository. Commit everything to `main`.
2. Open **Settings → Pages**. Under **Build and deployment**, choose **Deploy from a branch**. Select **main** and **/(root)**, then save.
3. Open the URL GitHub shows after deployment. The app uses relative paths and hash navigation so it also works in a project subdirectory. See [GitHub’s instructions](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site).

## Run locally

From the repository root, run `python3 -m http.server 8000 --bind 127.0.0.1` and open [Dropwise on this computer](http://127.0.0.1:8000). Use an HTTP server because browsers restrict JavaScript modules opened directly from disk. In a developer checkout that has a `dist/` directory, add `--directory dist` to the command.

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

This web adaptation of the Dropper Concentrate Ion Calculator and Recipe Creator by Collin Arneson (copyright © 2025) was last modified on 26 December 2026. Changes include the interface and illustrations, direct mass solver, merged recipe collections, mineral inventory, guided weighing, scaling by finished weight, form swaps, adjusted estimates and profile management.

The application is distributed without warranty under the [GNU Affero General Public License, version 3](LICENSE.txt). Keep the license, attribution and access to corresponding source available when hosting the app. DM Sans is included under the [SIL Open Font License](fonts/OFL.txt).

