# [Open Dropwise · Coffee water calculator ↗](https://mharlass.github.io/dropwise/)

> **Collin Arneson created the original concentrate recipes and the [Dropper Concentrate Ion Calculator and Recipe Creator](https://docs.google.com/spreadsheets/d/1Qiz5WXyqBfuQq1VjiA-6fQUrcgUPvdt069-fBKrQmDw/edit?usp=sharing).** Dropwise adapts his work for the web so you can weigh a bottle, calibrate your dropper and compare drinks.
>
> Original recipe sheets · [Round 2 DIY](https://docs.google.com/spreadsheets/d/1Vm07yCvY7J1NCYsAK5FaaKn7W0HO7HAwCE0bjrQ2QBg/edit?gid=1237149400#gid=1237149400) · [Anhydrous](https://docs.google.com/spreadsheets/d/1FXHO8cKcH5fmxyr_mFow8VGQnaoAA36OeuMwPhhdC40/edit)

[Weigh a bottle](https://mharlass.github.io/dropwise/#calculator) · [Compare drinks](https://mharlass.github.io/dropwise/#mixer) · [Read the guide](https://mharlass.github.io/dropwise/#guide)

## How much water goes in the bottle?

**Weigh the distilled water once.** Tare the empty bottle, add the listed water, then weigh in each ingredient. The finished weight includes the water, minerals and prepared solutions, less any CO₂ released when making malates. Leave room to shake the bottle.

For **Laurentide v8.4 (Round 2 DIY)**, choose the row that matches your goal.

| Your goal | Distilled water | Minerals | Finished concentrate |
| --- | ---: | ---: | ---: |
| Make Collin’s original batch | 90.000 g | 4.756 g | **94.756 g** |
| Make 90 g of finished concentrate | 85.482 g | 4.518 g | **90.000 g** |
| Make half the original batch | 45.000 g | 2.378 g | **47.378 g** |

Under **Bottle**, enter **Distilled water** or tap the pencil beside **Finished mix** to set a final weight. Either choice scales the entire recipe and preserves the dose per drop. The totals use full precision, so rounded ingredient weights can differ slightly when added up.

**Why recipes differ.** Collin’s presets use 80, 85 or 90 g of recipe water, including any water formed in the bottle. Those amounts set the batch size. Each blend also needs a different weight of ingredients. A prepared stock already contains water, and some salts contain water in their crystals. **Edit recipe → Swap form** accounts for that water to keep the finished weight and dose steady.

## Carbonate powders and malic acid

**Weigh magnesium carbonate and calcium carbonate dry.** The “slurry” in a workbook code is the suspension that forms in the bottle. Shake before each dose.

For a malate recipe, **In bottle** shows the malic acid and mineral weights. **Ready-made** shows the finished salts if you already have them. The choice also updates **My minerals** and the recipe picker. For custom recipes, search for “malic acid” in **Add mineral** and choose the salt you want to make.

| Finished salt | What to weigh with malic acid |
| --- | --- |
| Disodium malate | Sodium bicarbonate (baking soda) |
| Dipotassium malate | Potassium bicarbonate |
| Magnesium malate | Pure anhydrous magnesium carbonate (MgCO₃). Basic and hydrated powders require different weights. |

For **Round 2 DIY Espresso v2.6**, pour **89.882 g water**, dissolve **0.438 g malic acid** and slowly add **0.549 g baking soda** in small portions. **Keep the bottle open and leave room for foam.** The reaction supplies about 0.118 g water and releases about 0.288 g of CO₂. Once fizzing stops, add the remaining ingredients, including 1.625 g dry calcium carbonate. The finished target is **94.094 g**.

The calculation assumes complete reaction and CO₂ release. Saved recipes and v2 codes still use the original water and finished malate ratios. See the [mixing guide](https://mharlass.github.io/dropwise/#guide/malates) and [mass balance](MATH-AUDIT.md#in-bottle-preparation).

## From bottle to cup

1. **Bottle** — Set the water or finished weight. Use **Calibrate** if you’ve measured your dropper. Settings you edit carry over when you browse presets. **Reset** restores the selected recipe’s defaults.
2. **Recipe** — Tap the name in the colored banner to choose from 16 presets. Four Round 2 DIY blends use Epsom salt, four use anhydrous magnesium sulfate and eight come from the original collection. The Round 2 recipes include tasting notes and suggested drinks. Tap a dropper bottle in the banner or recipe list to animate it. Set up **My minerals** to check what’s missing.
3. **Mineral weights** — Tick off each ingredient or choose **Start mixing**. The large weight is for one ingredient. Use the running total if you tared only the empty bottle. For in-bottle malates, weigh each portion separately because escaping gas changes the scale reading.
4. **Drink impact** — Choose the base water, enter the volume you’re drinking and adjust the drops. The hardness (GH) and alkalinity (KH) include your water. **Ion breakdown** shows what the concentrate adds. **Send to mixer** lets you compare two drinks.

## What changes when I make a smaller drink?

One drop from the original Laurentide DIY bottle delivers the same minerals to either drink. In a smaller volume those minerals are more concentrated.

| One 0.0757 g drop in distilled water | Hardness (ppm as CaCO₃) | Alkalinity (ppm as CaCO₃) |
| --- | ---: | ---: |
| 300 mL drink | 6.25 | 5 |
| 60 mL drink | 31.25 | 25 |

**Change Drink volume for the cup in front of you.** The bottle still weighs 94.756 g in both examples. The old second cup was a dilution preview. Side-by-side comparisons live in the [Drink mixer](https://mharlass.github.io/dropwise/#mixer).

**Bottle strength** contains the spreadsheet’s calibration volume and target per nominal drop. These define the concentration of each recipe unit. Change them only when you want to recalculate the mineral weights for a different strength.

## Dropwise releases and spreadsheet versions

[Dropwise changelog](CHANGELOG.md) · [Spreadsheet history](https://mharlass.github.io/dropwise/#guide/versions)

The banner identifies the spreadsheet used for the current calculation. **Settings → Calculations** lets you follow the latest verified spreadsheet or fix a specific version. The legacy option reproduces an older sodium metasilicate calculation. Switching versions preserves the recipe ratios. A saved profile keeps the specific calculation revision and chemistry used to create it. You can try different settings on a copy.

## Profiles and settings

**Save profile** stores a recipe with its bottle settings, or both drinks together in the mixer. Loading a recipe uses its saved bottle settings. Profiles stay in the current browser on this site. To move them, save your working recipes and drinks, use **Profiles → Export all**, then **Import → Choose file** on the new device or site. Keep personal backups out of a public repository.

The moon or sun toggles appearance. **Settings** includes system appearance, malate preparation, weight units, precision, drop step, zero rows, new-recipe defaults and chemistry defaults. **Workbook** is the default for ion estimates. **Adjusted** changes selected ion calculations only. See the [calculation notes](https://mharlass.github.io/dropwise/#guide/math) and [math audit](MATH-AUDIT.md) for numerical comparisons and limitations.

## Host your own copy

Dropwise uses plain HTML, CSS and JavaScript with local SVGs and fonts. There is no build step, backend, login, telemetry or external runtime dependency.

1. Copy the contents of this repository, including `.nojekyll`, `fonts/` and `tests/`, to the root of your GitHub repository. Commit everything to `main`.
2. Open **Settings → Pages**. Under **Build and deployment**, choose **Deploy from a branch**. Select **main** and **/(root)**, then save.
3. Open the URL GitHub shows after deployment. The app uses relative paths and hash navigation so it also works in a project subdirectory. See [GitHub’s instructions](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site).

## Run locally

From the repository root, run `python3 -m http.server 8000 --bind 127.0.0.1` and open [Dropwise on this computer](http://127.0.0.1:8000). Use an HTTP server because browsers restrict JavaScript modules opened directly from disk. In a developer checkout that has a `dist/` directory, add `--directory dist` to the command.

## Verify and maintain

Run `npm test` with Node.js 22 or newer, or run `node tests/verify.mjs`, `node tests/audit.mjs` and `node preparation.test.mjs` separately. No dependency installation is needed. The test data is a numerical subset of the workbooks and contains no profile backups.
The **Source code** links in the footer and guide open the [Dropwise repository](https://github.com/mharlass/dropwise). If you host a modified fork, point these links in `index.html` and `guide.js` at the repository for your version.

When releasing an app update, add the entry in `versions.js`, match the package version and run `node version.test.mjs --write` to refresh the changelog. Run `python3 package-source.py` after edits to refresh the optional source archive. This script uses the Python standard library. Commit the new archive together with the edits.

| File | Purpose |
| --- | --- |
| `index.html` | Entry point, theme initialization, navigation shell |
| `app.js` | Calculator, drink mixer, weighing steps, inventory, profiles and settings |
| `versions.js`, `version.test.mjs` | Spreadsheet revisions, saved settings, release history and version tests |
| `model.js` | Mass solver, per-drop and drink calculations, v2 strings, form swaps |
| `preparation.js`, `preparation.test.mjs` | Ingredient lists, malate reactions, water and CO₂ balance, preparation tests |
| `recipes.js` | All 16 built-in recipe codes |
| `preferences.js` | Saved settings, defaults and compatibility with older data |
| `flasks.js` | Recipe pairings, inline dropper bottle characters and five randomized reactions |
| `guide.js` | Standalone in-app documentation |
| `styles.css`, `theme.css`, `art.js`, SVGs, `fonts/` | Layout, themes, icons, graphics and fonts |
| `tests/` | Workbook fixtures, reference formula reader, regression tests and audit |
| `Dropwise-source.zip` | Optional snapshot of the editable files, excluding the archive itself |

## Credits and license

This web adaptation of the Dropper Concentrate Ion Calculator and Recipe Creator by Collin Arneson (copyright © 2025) was last modified on 30 December 2026. Changes include the interface and illustrations, direct mass solver, merged recipe collections, mineral inventory, guided weighing, in-bottle malate preparation, scaling by finished weight, form swaps, adjusted estimates and profile management.

The application is distributed without warranty under the [GNU Affero General Public License, version 3](LICENSE.txt). Keep the license, attribution and access to corresponding source available when hosting the app. DM Sans is included under the [SIL Open Font License](fonts/OFL.txt).

