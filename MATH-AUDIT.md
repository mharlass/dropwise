# Dropwise calculation audit

**27 December 2026 · 16 presets · 30 workbook forms plus malic acid for preparation**

For all 16 presets, the finished compound weights match the stored worksheet results to their exported precision. The in-bottle option converts the malate weights into reactants as described [below](#in-bottle-preparation). The audit found **zero unexpected mismatches**. Four spreadsheet solubility formulas need special treatment, and there are three optional ion adjustments. Those differences are listed below. The checks verify calculations, not the suitability of a recipe for consumption.

## Which spreadsheet?

| Source | Version found | Use in Dropwise |
| --- | --- | --- |
| [General calculator](https://docs.google.com/spreadsheets/d/1Qiz5WXyqBfuQq1VjiA-6fQUrcgUPvdt069-fBKrQmDw/edit?usp=sharing) | v1.5.13 | Eight original recipes, 29 forms, reference calculations |
| [Legacy calculator](https://docs.google.com/spreadsheets/d/1dU1Dx_KdGDZWtbQS4Q8RnI9QnLpDdtMg11umFWD_FVU/edit) | v1.5.11 | Version comparison. The master used 122.063 in BP10, while v1.5.13 uses 212.137 for Na₂SiO₃·5H₂O. |
| [Round 2 DIY](https://docs.google.com/spreadsheets/d/1Vm07yCvY7J1NCYsAK5FaaKn7W0HO7HAwCE0bjrQ2QBg/edit?gid=1237149400#gid=1237149400) | v1.5.13 | Four additional presets with Epsom salt, identical numeric formulas to the supplied sheet |
| [Round 2 anhydrous](https://docs.google.com/spreadsheets/d/1FXHO8cKcH5fmxyr_mFow8VGQnaoAA36OeuMwPhhdC40/edit) | v1.5.11 | Four variants with 120.37 for MgSO₄ in R10. These do not use metasilicate. |

Version numbers identify the calculator. Recipe numbers such as Laurentide v8.4 identify a particular blend. The anhydrous workbook assigns 0.0760 g/drop to Tethys and 0.0727 to Espresso. The DIY file reverses these. The app preserves each sheet's values, including the anhydrous Espresso ratio in Q13, which has an extra decimal place compared with the exported recipe string.

### Version checks on 30 December 2026

All 1,150 formula cells and stored values in the two visible sheets of Collin’s linked v1.5.13 export matched the earlier v1.5.13 file. The legacy v1.5.11 workbook uses 122.063 in the shared BP10:BP19 metasilicate formula. Dropwise retains that value only for legacy calculations. The other changes in the two exports concern example inputs, labels, and recipe text. In particular, the colloidal silica input in BS19 changed from 1 to 2, giving 4.381 g and 9.270 g respectively with 80 g water. The calculation selector preserves ratios in the selected recipe.

The audit below covers the default v1.5.13 calculations. Run `node version.test.mjs` for additional tests covering legacy weights, pinned calculations, mixed profiles and backups.

## How to read the results

The independent checks use cached XLSX results, extracted formula text and formula-unit counts. The second check solves the circular spreadsheet by iteration. Dropwise uses a direct algebraic solution. Synthetic cases were evaluated with the included formula reader, without an Excel or Google Sheets session. The extracted numeric formulas were also checked for consistency across all ten recipe slots.

| Comparison | Numeric checks | Largest scaled error | Tolerance |
| --- | ---: | ---: | ---: |
| Stored workbook inputs and results | 2,287 | 4.75 × 10⁻¹⁰ | 10⁻⁸ |
| Evaluated formulas and reference constants | 6,201,320 | 5.12 × 10⁻¹³ | 10⁻¹⁰ |
| Ingredient mass balance and adjusted ions | 2,370,850 | 1.91 × 10⁻¹⁴ | 10⁻¹⁰ |

The scaled error is `abs(app − reference) / max(1, abs(reference))`. The higher tolerance for saved values allows for rounded numbers in the XLSX exports. The table counts numeric comparisons, including zeros. Separate assertions check the displayed ratios, round trips, conversions, above-limit flags and invalid inputs.

- **32,450 synthetic batches** include 30 singles, 435 pairs, 4,060 triples, 27,405 four-ingredient sets and 520 seeded mixtures of 5–30 forms. Every subset through size four is covered at one set of test inputs. Larger subsets and all possible numeric inputs are sampled.
- **33,808 two-drink comparisons** include the three stored examples, each synthetic batch in two drinks, every pair drawn from 16 presets and 30 individual stocks (1,035 pairs), and 320 multi-stock examples with 3–10 rows. Both columns use independently specified doses.
- **30 additional stress cases** approach 98% of the theoretical mass ceiling. A further increase is rejected. This tests solver behavior only.
- **10 directed form conversions** are tested both with and without the destination form already present, with dose and total mass held fixed.

Tests vary nominal and measured drop mass, water, reference and second volumes, target, binding parameters, silica concentration, dose count, source water and reverse-osmosis rejection. They compare every ingredient weight, batch and addition totals, unit concentration, strength at the second volume, correction, moles, all three ratio sums, all 12 component ratios and mg/drop, drink dose weights, mg added, raw ppm, CaCO₃ equivalents, GH, KH and four ratios.

## Laurentide v8.4 worked comparison

Round 2 DIY uses 90 g water, 5 ppm per nominal drop in 300 mL and 0.0757 g per drop. The totals below use unrounded additions.

| Form | DIY cell | Stored g | Dropwise g |
| --- | --- | ---: | ---: |
| MgCl₂·6H₂O | P10 | 0.381403701 | 0.381403701 |
| MgSO₄·7H₂O | R10 | 1.849557506 | 1.849557506 |
| NaCl | V10 | 0.182719586 | 0.182719586 |
| KCl | AB10 | 0.093235758 | 0.093235758 |
| NaHCO₃ | AF10 | 0.787973555 | 0.787973555 |
| NaNO₃ | AN10 | 0.053149178 | 0.053149178 |
| CaCO₃ (slurry) | BJ10 | 1.408244666 | 1.408244666 |
| **Additions** | CP22 | **4.756283949** | **4.756283949** |
| **Final batch** | CD10 | **94.75628395** | **94.75628395** |

Six nominal drops in 300 mL of zero-mineral water weigh 0.4542 g. Calculator B15 and B16 give GH 37.49855825 and KH 30.00088307 ppm as CaCO₃. The 5 ppm target is one recipe unit. The GH ratio is 1.25, so one drop adds approximately 6.25 ppm GH.

For a 1% sodium nitrate stock, 0.053149178 g dry salt corresponds to 5.314917756 g of prepared solution. Added water falls to 84.738231422 g. This is a replacement for the dry addition. The same calculation works in reverse. The stock concentration is a mass fraction.

## Preset totals

| Recipe | g/drop | Water g | Additions g | Stored total g | Dropwise total g |
| --- | ---: | ---: | ---: | ---: | ---: |
| AIO slurry 5:4 | 0.0740 | 90 | 2.8056062 | 92.80560616 | 92.80560616 |
| Nordic Filter CaSiO3 | 0.0782 | 85 | 5.4137022 | 90.41370216 | 90.41370216 |
| GH: Mg | 0.0740 | 90 | 1.9161809 | 91.91618086 | 91.91618086 |
| GH: Ca | 0.0740 | 90 | 1.3276788 | 91.32767878 | 91.32767878 |
| GH: Ca slurry | 0.0740 | 90 | 1.4222229 | 91.42222292 | 91.42222292 |
| KH: HCO3 | 0.0740 | 90 | 1.2901949 | 91.29019491 | 91.29019491 |
| KH: malate | 0.0740 | 90 | 1.9353009 | 91.93530087 | 91.93530087 |
| Silica | 0.0740 | 80 | 9.2696582 | 89.26965821 | 89.26965821 |
| Laurentide (v8.4) | 0.0757 | 90 | 4.7562839 | 94.75628395 | 94.75628395 |
| Nordic (v2.1) | 0.0756 | 90 | 3.3240302 | 93.32403018 | 93.32403018 |
| Espresso (v2.6) | 0.0760 | 90 | 4.0942291 | 94.09422914 | 94.09422914 |
| Tethys (v6.4) | 0.0727 | 90 | 3.6724779 | 93.67247793 | 93.67247793 |
| Laurentide v8.4 · anhydrous | 0.0757 | 90 | 3.7703255 | 93.77032554 | 93.77032554 |
| Nordic v2.1 · anhydrous | 0.0756 | 90 | 2.7231046 | 92.72310459 | 92.72310459 |
| Tethys v6.4 · anhydrous | 0.0760 | 90 | 3.2658260 | 93.26582602 | 93.26582602 |
| Espresso v2.6 · anhydrous | 0.0727 | 90 | 3.7357784 | 93.73577844 | 93.73577844 |

## Each ingredient in isolation

The following synthetic inputs stress the formulas and are **not mixing instructions**. Each ingredient has a ratio of 0.05, 90 g water, a 5 ppm target at 300 mL and 0.0757 g per drop. In the solution rows, the weight includes the stock water. The last column lists the nonzero workbook outputs, which can include modeled equivalents.

| Input → grams | Ingredient | Formula g | App g | Nonzero outputs |
| --- | --- | ---: | ---: | --- |
| O → P | MgCl₂·6H₂O | 0.1814949 | 0.1814949 | Mg²⁺, Cl⁻ |
| Q → R | MgSO₄·7H₂O | 0.2201270 | 0.2201270 | Mg²⁺, SO₄²⁻ |
| S → T | CaCl₂·2H₂O | 0.1311626 | 0.1311626 | Ca²⁺, Cl⁻ |
| U → V | NaCl | 0.1042494 | 0.1042494 | Na⁺, Cl⁻ |
| W → X | NaCl (10% solution) | 1.0534766 | 1.0534766 | Na⁺, Cl⁻ |
| Y → Z | Na₂SO₄ | 0.1267221 | 0.1267221 | Na⁺, SO₄²⁻ |
| AA → AB | KCl | 0.1330301 | 0.1330301 | K⁺, Cl⁻ |
| AC → AD | KCl (10% solution) | 1.3482361 | 1.3482361 | K⁺, Cl⁻ |
| AE → AF | NaHCO₃ | 0.1499336 | 0.1499336 | Na⁺, HCO₃⁻ |
| AG → AH | KHCO₃ | 0.1787399 | 0.1787399 | K⁺, HCO₃⁻ |
| AI → AJ | Na₂HPO₄ anh. | 0.0843936 | 0.0843936 | Na⁺, PO₄³⁻ |
| AK → AL | Na₂HPO₄ anh. (1% solution) | 9.3029803 | 9.3029803 | Na⁺, PO₄³⁻ |
| AM → AN | NaNO₃ | 0.1517000 | 0.1517000 | Na⁺, NO₃⁻ |
| AO → AP | NaNO₃ (1% solution) | 18.2084358 | 18.2084358 | Na⁺, NO₃⁻ |
| AQ → AR | Mg(malate) (low sol.) | 0.1966534 | 0.1966534 | Mg²⁺, Malate²⁻ |
| AS → AT | Na₂(malate) | 0.2239720 | 0.2239720 | Na⁺, Malate²⁻ |
| AU → AV | K₂(malate) | 0.2646212 | 0.2646212 | K⁺, Malate²⁻ |
| AW → AX | Mg₃(citrate)₂ (low sol.) | 0.2457328 | 0.2457328 | Mg²⁺, Citrate³⁻ |
| AY → AZ | Na₃(citrate) | 0.2812609 | 0.2812609 | Na⁺, Citrate³⁻ |
| BA → BB | K₃(citrate) | 0.3341186 | 0.3341186 | K⁺, Citrate³⁻ |
| BC → BD | Mg(OH)₂ (slurry) | 0.0519875 | 0.0519875 | Mg²⁺ |
| BE → BF | Ca(OH)₂ (slurry) | 0.0660555 | 0.0660555 | Ca²⁺ |
| BG → BH | MgCO₃ (slurry) | 0.0751748 | 0.0751748 | Mg²⁺, HCO₃⁻ |
| BI → BJ | CaCO₃ (slurry) | 0.0892590 | 0.0892590 | Ca²⁺, HCO₃⁻ |
| BK → BL | CaSO₄·2H₂O (slurry) | 0.1536487 | 0.1536487 | Ca²⁺, SO₄²⁻ |
| BM → BN | CaSiO₃ (slurry) | 0.1036065 | 0.1036065 | Ca²⁺, SiO₂ |
| BO → BP | Na₂SiO₃·5H₂O | 0.1893913 | 0.1893913 | Na⁺, SiO₂ |
| BQ → BR | SiO₂ (fumed) | 0.0535609 | 0.0535609 | SiO₂ |
| BS → BT | SiO₂ (colloidal) | 0.2863967 | 0.2863967 | SiO₂ |
| Q → R (anhydrous) | MgSO₄ anh. | 0.1073660 | 0.1073660 | Mg²⁺, SO₄²⁻ |

## Calculation method

1. Set unit concentration to `reference mL × target ppm per drop / nominal g per drop`. Divide by `1,000,000 × 100.0869` to obtain the per-gram factor.
2. Form each coefficient using its ratio and the spreadsheet mass factor, including valence, hydration, stock dilution and binding assumptions. Multiply the coefficient sum by the per-gram factor to get the mass fraction of additions.
3. Solve `final g = water g / (1 − fraction)`. Each weight is the coefficient times the per-gram factor times final grams. Measured drop mass changes the dose delivered after mixing.
4. Calculate raw drink ppm as `source mg/L + 1,000 × total added mg / drink mL`. Apply workbook equivalence factors. GH sums Mg and Ca equivalents. KH sums bicarbonate, malate and citrate equivalents and the phosphate term weighted by AC4. The spreadsheet uses slightly different conversion constants in its water-only preview.
5. The reference reader iterates CJ10 using all 29 weight formulas until successive CJ10 results differ by less than 10⁻¹⁴ of the new value. The original workbook allows one sulfate hydrate in Q. The additional app slot uses the second workbook’s R10 formula. When both forms appear together, the test adds their masses separately and combines Q ratios for ion outputs. Custom mixtures always use the v1.5.13 BP10 factor.

## Deliberate differences and limits

**Workbook** is the default. **Adjusted** preserves all weights and changes the following ion calculations only.

| Issue | Worksheet behavior | Adjusted mode |
| --- | --- | --- |
| Chloride | F51 counts each chloride twice by using 70.90 after the ion multiplier. Calculator B21/F21 use 0.70585. | Halve added Cl⁻, keep measured water chloride and use 1.4117 for the equivalent conversion. |
| Citrate metals | B51, D51 and E51 return 1.5 times the metal amount implied by the weighed salts in AX10, AZ10 and BB10. | Count Mg, Na and K from the salt formula units. This can affect GH. |
| Malate | K51 uses 133.08 g/mol, and B26/F26 use 0.7521 before the binding adjustment. | Use 132.07 for malate²⁻ and 100.0869 / 132.07 for its equivalent factor before binding. This can affect KH. |

Chemistry references are [CIAAW chlorine](https://ciaaw.org/chlorine.htm) and PubChem entries for [malate](https://pubchem.ncbi.nlm.nih.gov/compound/160434), [magnesium citrate](https://pubchem.ncbi.nlm.nih.gov/compound/6099959), [trisodium citrate](https://pubchem.ncbi.nlm.nih.gov/compound/6224) and [tripotassium citrate](https://pubchem.ncbi.nlm.nih.gov/compound/13344).

**Both modes** use dry-equivalent solubility checks. CV10, CZ10 and DF10 omit the 10% NaCl, 10% KCl and 1% disodium phosphate stock contributions. DH10 uses the dry nitrate ratio AM10 in place of its gram cell AN10 and omits the 1% stock. The app sums matching dry equivalents before dividing by added water. Each duplicate row reports the combined value. Colloidal silica uses the configured solids fraction. Fumed and colloidal silica have no workbook limit. The two magnesium sulfate forms retain separate workbook limits.

The RO and slurry models are estimates. Both modes retain the workbook’s treatment of carbonate as bicarbonate equivalents, phosphate as PO₄, and hydroxide outside KH. Ratio denominators of zero receive a readable 1:0 or 0:1. Both quantities zero give a dash. The calculations do not model pH, precipitation, interactions or the share of suspended solids delivered by a physical dropper.

## In-bottle preparation

Dropwise treats the workbook’s MgCO₃ and CaCO₃ rows as **dry weights**. The word “slurry” in the v2 keys identifies a suspension in the bottle. The table values assume uniform dispersion after shaking.

The workbook specifies neutral malates. The preparation calculation in `preparation.js` starts with each target salt mass after the workbook's proton-binding correction. Dividing by the listed molar mass gives moles of salt. One mole of malic acid (134.0874 g) supplies one mole of each salt.

| Salt | Target g/mol | Reactant per mole of acid | CO₂ released | Water formed |
| --- | ---: | --- | ---: | ---: |
| Magnesium malate | 156.38 | 1 × 84.31 g MgCO₃ | 1 mol | 1 mol |
| Disodium malate | 178.05 | 2 × 84.007 g NaHCO₃ | 2 mol | 2 mol |
| Dipotassium malate | 210.27 | 2 × 100.115 g KHCO₃ | 2 mol | 2 mol |

1. Sum the acid for all targets. The workbook mass coefficients for both bicarbonates already represent two formula units each. A separately specified carbonate or bicarbonate remains a distinct portion for after the reaction.
2. Multiply moles of CO₂ by 44.0095 g/mol. To close the balance despite the workbook's rounded masses, compute retained water as `acid + reacting minerals − malate salts − released CO₂`. The implied water mass differs from 18.01528 g/mol by less than 0.008 g/mol for each route.
3. Subtract the retained water from the workbook water to get the weight to pour. If the user enters a poured weight, solve for the corresponding workbook water using the poured fraction for a unit batch.
4. Check `poured water + all weighed ingredients − released CO₂ = workbook finished mass`. Only the finished compounds enter the ion, GH, KH and solubility calculations. This avoids counting the reacting minerals or applying the binding adjustment twice.

| Preset | Pour (g) | Malic acid (g) | NaHCO₃ (g) | KHCO₃ (g) | Water formed (g) | CO₂ released (g) | Final with remaining ingredients (g) |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Original KH malate | 89.622037 | 1.406547 | 1.409943 | 0.420074 | 0.377963 | 0.923300 | 91.935301 |
| DIY Espresso v2.6 | 89.882291 | 0.438029 | 0.548859 | 0 | 0.117709 | 0.287536 | 94.094229 |
| Anhydrous Espresso v2.6 | 89.877417 | 0.456168 | 0.571587 | 0 | 0.122583 | 0.299442 | 93.735778 |

The conversion assumes pure compounds, complete reaction, full gas release and no liquid lost. The magnesium route is a stoichiometric estimate for anhydrous MgCO₃. Basic or hydrated powder requires its own composition. The tests verify calculations only. They do not measure reaction completion, pH or the actual dose from a suspension.

References include [Collin Arneson’s recipe notes](https://decentespresso.com/dcamp/bookmarks#/message/582?c=6583), [NIST malic acid](https://webbook.nist.gov/cgi/cbook.cgi?Name=malic+acid), [NIST carbon dioxide](https://webbook.nist.gov/cgi/cbook.cgi?ID=C124389), the [carboxylic acid reactions with carbonates and bicarbonates](https://chem.libretexts.org/Bookshelves/Organic_Chemistry/Supplemental_Modules_%28Organic_Chemistry%29/Carboxylic_Acids/Reactivity_of_Carboxylic_Acids/Simple_Reactions_of_Carboxylic_Acids_as_Acids) and the [FAO magnesium carbonate specification](https://www.fao.org/fileadmin/user_upload/jecfa_additives/docs/Monograph1/Additive-257.pdf).

## Reproduce the audit

Run `npm test` from the extracted project with Node.js 22 or later. No package installation is required. The numeric references and formulas are in `tests/`. To refresh them with the same three exports, use Python 3.10 or later and run `python3 tests/extract.py general.xlsx round2-diy.xlsx round2-anhydrous.xlsx`. A changed source workbook may fail the version-difference assertions. Review the changed cells before accepting new fixtures.

The formula reader in `tests/reference.mjs` supports the numeric expressions needed by these workbooks. It does not execute spreadsheet macros or general spreadsheet code. `tests/audit.mjs` drives the seeded comparisons. `tests/verify.mjs` covers the original regression cases, form swaps, parsing, calibration and migration of saved profiles. `preparation.test.mjs` covers both preparation methods for every preset and 672 additional mixtures. It combines seven malate selections with 16 subsets of spare carbonate and bicarbonate powders, three binding values and two ion modes.
