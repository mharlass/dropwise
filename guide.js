import {workbooks,latest,versionName,releases,releaseNote} from './versions.js?v=20261230a'
import {icon} from './art.js'
const sources={
 calculator:workbooks[latest].source,
 diy:'https://docs.google.com/spreadsheets/d/1Vm07yCvY7J1NCYsAK5FaaKn7W0HO7HAwCE0bjrQ2QBg/edit?gid=1237149400#gid=1237149400',
 anhydrous:'https://docs.google.com/spreadsheets/d/1FXHO8cKcH5fmxyr_mFow8VGQnaoAA36OeuMwPhhdC40/edit',
 notes:'https://decentespresso.com/dcamp/bookmarks#/message/582?c=6583'
}

export function guide(){return `
<div class="page-top"><h1>Guide</h1><a class="btn secondary" href="#calculator">Calculator</a></div>
<div class="guide">
 <aside class="card">
  ${[['bottle','Water & final weight'],['malates','Powders & malates'],['cups','Drink impact'],['recipes','Collections & swaps'],['ratios','Recipe ratios'],['calibrate','Calibrate a dropper'],['compare','Compare drinks'],['water','Base water & RO'],['math','Calculation notes'],['save','Profiles & backups'],['versions','Spreadsheet versions'],['changelog','Dropwise changelog'],['credits','Acknowledgements and sources']].map(([id,t])=>`<button data-action="jump:${id}">${t}</button>`).join('')}
 </aside>
 <article class="card reading">
  <section id="bottle">
   <h2>${icon('flask')}How much water goes in the bottle?</h2>
   <p><b>Weigh the distilled water once.</b> For most recipes the finished weight is that water plus every ingredient you add. When you <a href="#guide/malates">make malates in the bottle</a>, some weight leaves as CO₂. Dropwise already deducts it. For Laurentide v8.4 with Epsom salt, 90 g of distilled water and 4.756 g of minerals give you 94.756 g of concentrate. You’re done once all the ingredients are in.</p>
   <div class="table-wrap"><table aria-label="Two ways to size a Laurentide batch"><thead><tr><th>Set this weight</th><th>Water</th><th>Minerals</th><th>Finished mix</th></tr></thead><tbody>
    <tr><th>90 g water</th><td>90.000 g</td><td>4.756 g</td><td>94.756 g</td></tr>
    <tr><th>90 g finished</th><td>85.482 g</td><td>4.518 g</td><td>90.000 g</td></tr>
   </tbody></table></div>
   <p><b>Why the numbers vary.</b> The original presets use 80, 85 or 90 g of water to set the batch size. Any water formed while making malates counts toward that amount. Pour only the weight in <b>Distilled water</b>. Even with the same starting water, different blends require different weights of salts or stock solutions. A stock already contains water. Weigh the whole solution as listed.</p>
   <p><b>To make a smaller bottle</b>, change <b>Distilled water</b> or tap the pencil beside <b>Finished mix</b> in the <a href="#calculator">calculator</a>. Either choice scales all ingredient weights together and keeps each drop the same strength. If you enter a water weight, the finished weight can change with the recipe. If you set a finished weight instead, Dropwise adjusts the water to hit it.</p>
   <p>The <b>Bottle</b> settings you edit carry over when you choose a new preset. Other fields follow that preset. <b>Reset</b> restores the selected recipe and its bottle settings. Loading a saved profile or a recipe code uses the settings in that recipe.</p>
   <ol>
   <li>Select the exact forms you have under <a href="#minerals">My minerals</a>. The recipe menu shows missing ingredients and can filter to recipes you can make.</li>
   <li>Choose <b>Start mixing</b>. Tare the empty bottle, add the listed water and weigh in each ingredient. The large number gives the individual weight. When a running total appears, it assumes you tared only the empty bottle. For recipes that release CO₂, weigh each ingredient separately.</li>
   <li>Leave room to shake. The scale measures grams and the bottle’s capacity is in milliliters. Concentrate density varies, so the numbers can differ.</li>
   </ol>
   <p><b>Check the label.</b> MgSO₄·7H₂O is Epsom salt. The water bound in that crystal affects the weight. A row marked 1% or 10% gives the weight of that prepared solution. Weighing the same amount of dry material would give 100 or 10 times as much salt.</p>
   <p><b>Rounding.</b> Dropwise calculates with full precision. Rounded rows can add up to a slightly different total. Use <b>Settings → Gram decimals</b> for more detail. Small ingredients under ten display increments appear in milligrams. Check your scale’s resolution before weighing.</p>
   <p><b>Suspended powders settle.</b> Shake a closed bottle before each dose. For <a href="#guide/malates">malate recipes</a>, let the CO₂ escape before fitting the dropper. The solubility check compares individual ingredients with the sheet’s limits. It cannot predict reactions or precipitation in a mixture.</p>
   <p>Use ingredients intended for food use and a scale that can resolve the indicated weights. Check the original units before mixing. The calculator models additions to a drink and does not establish safety for consumption or compatibility with an espresso machine. Never drink the concentrate directly.</p>
  </section>
  <section id="malates">
   <h2 tabindex="-1">${icon('flask')}Carbonate powders and malic acid</h2>
   <h3>Which form do I weigh?</h3>
   <p><b>Magnesium carbonate (MgCO₃) and calcium carbonate (CaCO₃) go in dry.</b> Weigh the powder directly. The word “slurry” in a spreadsheet code describes the suspension that forms in the bottle. The powder can settle, so shake before each dose. The dose estimate assumes even dispersion.</p>
   <p>For malate recipes, <b>In bottle</b> gives the weights of malic acid and the mineral that reacts with it. If you have the finished salts, choose <b>Ready-made</b> instead. The setting applies to all recipes, including the list of missing ingredients in <a href="#minerals">My minerals</a>.</p>
   <h3>How to make the malates</h3>
   <ol>
    <li>Pour the listed distilled water and dissolve the malic acid. <b>Keep the bottle open and leave room for foam.</b></li>
    <li>Weigh the other powder in the first group separately and add it in small portions. If there are several, add them one at a time. The malic acid weight covers all of them.</li>
    <li>Let the CO₂ escape. <b>Wait until fizzing stops</b> before adding the remaining ingredients or fitting the dropper. A powder listed again is an extra portion that the recipe needs after the reaction.</li>
   </ol>
   <p><b>Round 2 DIY Espresso v2.6</b> calls for 0.582 g of disodium malate. To make it, start with <b>89.882 g water</b>, dissolve <b>0.438 g malic acid</b> and slowly add <b>0.549 g baking soda</b>. This produces about 0.118 g water, bringing the recipe water to 90 g. About 0.288 g of CO₂ escapes. Add the remaining ingredients, including 1.625 g of dry CaCO₃, for a finished weight of <b>94.094 g</b>. No top-up is needed.</p>
   <h3>Building your own recipe</h3>
   <p>Choose <b>Edit recipe → Add mineral</b> and search for “malic acid” with <b>In bottle</b> selected. Pick the combination that makes the malate you want. Enter a ratio for the finished malate. Dropwise calculates the two ingredients. Only enter a separate carbonate or bicarbonate ratio for a portion you want left over.</p>
   <div class="table-wrap"><table aria-label="Reactants per mole of malic acid"><thead><tr><th>One mole of malic acid reacts with</th><th>Malate formed</th><th>CO₂ released</th></tr></thead><tbody>
    <tr><th>2 mol NaHCO₃</th><td>Disodium malate</td><td>2 mol</td></tr>
    <tr><th>2 mol KHCO₃</th><td>Dipotassium malate</td><td>2 mol</td></tr>
    <tr><th>1 mol MgCO₃</th><td>Magnesium malate</td><td>1 mol</td></tr>
   </tbody></table></div>
   <p><b>Check your powder.</b> The magnesium calculation assumes pure, anhydrous MgCO₃. Basic or hydrated magnesium carbonate has a different composition. See the <a href="https://www.fao.org/fileadmin/user_upload/jecfa_additives/docs/Monograph1/Additive-257.pdf" target="_blank" rel="noopener">FAO specification</a>.</p>
   <p>The weights assume complete reaction, full CO₂ release and no liquid lost. They estimate the salt amounts used in the original calculator. Dropwise counts the finished malate once in the drink. It does not predict pH or how much dissolves. See the <a href="https://webbook.nist.gov/cgi/cbook.cgi?Name=malic+acid" target="_blank" rel="noopener">malic acid reference</a> and <a href="MATH-AUDIT.md">calculation audit</a>.</p>
   <a class="btn secondary" href="#calculator">Back to calculator</a>
  </section>
  <section id="cups">
   <h2>${icon('cup')}What will one drop do to my drink?</h2>
   <p>In <b>Drink impact</b>, enter the volume of the drink you’re dosing and the number of drops. Choose the water you brewed with. The totals include its minerals. Open <b>Ion breakdown</b> to see what the drops alone add. These controls leave your bottle and weighing list unchanged.</p>
   <p>With the default Laurentide v8.4 DIY bottle and distilled water, one 0.0757 g drop gives the following results in ppm as CaCO₃.</p>
   <div class="table-wrap"><table aria-label="One drop of Laurentide in distilled water"><thead><tr><th>Drink volume</th><th>Hardness (GH)</th><th>Alkalinity (KH)</th></tr></thead><tbody>
    <tr><th>300 mL</th><td>6.25</td><td>5</td></tr>
    <tr><th>60 mL</th><td>31.25</td><td>25</td></tr>
   </tbody></table></div>
   <p>The same minerals are spread through one fifth as much liquid in the smaller drink. Their concentration is five times as high. Use <b>Send to mixer</b> to compare the two drinks side by side.</p>
   <p><b>What happened to the two cups?</b> The spreadsheet’s first volume helps define how strong to make the bottle. You’ll find it under <b>Bottle strength → Calibration volume</b>. Laurentide targets 5 ppm per ratio unit for a nominal drop in 300 mL. If you brew a smaller drink, leave that calibration alone and change <b>Drink volume</b>. The old second cup was just another dilution preview.</p>
   <a class="btn secondary" href="#calculator">Back to calculator</a>
  </section>
  <section id="recipes">
   <h2>${icon('book')}Recipe collections</h2>
   <p>The general v1.5.13 sheet has eight recipes, including Nordic Filter CaSiO3. The separate <a href="${sources.diy}" target="_blank" rel="noopener">Round 2 DIY sheet</a> has the same version and four different presets. Use the DIY collection with MgSO₄·7H₂O (Epsom salt).</p>
   <p>Tap the recipe name in the colored banner to open the picker. You can search by name, mineral or taste. Each Round 2 recipe includes a suggested drink pairing based on <a href="${sources.notes}" target="_blank" rel="noopener">Collin’s notes on Decent Diaspora</a> (sign-in may be required). Treat these as starting points. Taste depends on the coffee, water and dose.</p>
   <p>Use the <a href="${sources.anhydrous}" target="_blank" rel="noopener">anhydrous collection</a> only with MgSO₄ without crystal water. That beta uses the older v1.5.11 template. The two workbooks assign different drop masses to Espresso and Tethys. Each preset keeps its own values. Both editions use 90 g of recipe water and 5 ppm per nominal drop in 300 mL.</p>
   <div class="table-wrap"><table><thead><tr><th>Recipe</th><th>DIY additions</th><th>Anhydrous additions</th></tr></thead><tbody>
   <tr><th>Laurentide v8.4</th><td>4.756284 g</td><td>3.770326 g</td></tr>
   <tr><th>Nordic v2.1</th><td>3.324030 g</td><td>2.723105 g</td></tr>
   <tr><th>Espresso v2.6</th><td>4.094229 g</td><td>3.735778 g</td></tr>
   <tr><th>Tethys v6.4</th><td>3.672478 g</td><td>3.265826 g</td></tr>
   </tbody></table></div>
   <p>These are the workbook weights. The Espresso values include finished disodium malate. When you <a href="#guide/malates">make it in the bottle</a>, the acid and baking soda weigh more because they release CO₂ and form water. The finished mix weighs the same.</p>
   <p> To replace one form in an existing recipe, open <b>Edit recipe → Swap form</b>. Supported pairs include the two magnesium sulfates, 10% sodium or potassium chloride, 1% anhydrous disodium phosphate and 1% sodium nitrate. Percentages are by mass. The calculator adjusts added water to preserve the batch mass and ion dose. This keeps your own calibration, so totals can differ from another published preset.</p>
   <p>For example, DIY Laurentide uses 0.053149 g of dry NaNO₃. A 1% stock supplies that much salt in 5.314918 g of solution. The stock brings 5.261769 g of water with it, so the separate distilled water drops from 90 g to 84.738231 g. Both versions make 94.756 g of concentrate. Use only one form.</p>
  </section>
  <section id="ratios">
   <h2>${icon('sliders')}Recipe ratios</h2>
   <p>Use <b>Edit recipe</b> to change the current formula or <b>New recipe</b> to start empty. A ratio of 1 contributes one target unit. A ratio of 0.25 contributes a quarter. These ratios needn’t add up to 1.</p>
   <p>For example, the magnesium recipe splits a 2 ppm target between two salts. With 0.5 magnesium chloride and 0.5 magnesium sulfate, each provides about 1 ppm of hardness in 300 mL. Their weights differ because their chemical forms differ.</p>
   <p>To make a single-mineral stock at 10,000 ppm as CaCO₃, use a ratio of 1. Open <b>Bottle strength</b> and enter 10000 in <b>Unit concentration as CaCO₃</b>. The target becomes 10,000 × nominal drop mass ÷ calibration volume. A 0.074 g drop and a 100 mL calibration volume give 7.4 ppm/drop. In a blend, the concentration applies to one ratio unit.</p>
  </section>
  <section id="calibrate">
   <h2>${icon('pipette')}Calibrate a dropper</h2>
   <p>The nominal drop mass defines the bottle strength. The measured drop mass determines the dose in your cup. Weigh a group of drops, open <b>Calibrate</b>, and enter the count and total weight. For example, 2.961 g across 50 drops gives 0.05922 g/drop.</p>
   <p>For an existing bottle, update only the measured mass. For a new batch, you can update both. A measured drop weighing 10% more than nominal delivers 10% more per drop in this model.</p>
  </section>
  <section id="compare">
   <h2>${icon('cup')}Compare drinks</h2>
   <p>The <a href="#mixer">drink mixer</a> can load either the original or the Round 2 comparison under <b>Examples</b>. Use <b>Clear drops</b> for a blank dose. In the calculator, choose <b>Send to mixer</b> and replace drink A or B with your preview. The other drink keeps its volume and doses. Choose <b>Add concentrate only</b> to keep both drinks as they are. New rows then start at zero drops. Type fractional drops or use the step buttons. The equivalent weight appears below each dose.</p>
   <p>GH is general hardness from magnesium and calcium. KH is the workbook’s modeled alkalinity from bicarbonate, malate, citrate and phosphate. The ion table switches between raw ppm, ppm as CaCO₃ and the milligrams added to each drink. The ratios use CaCO₃ equivalents. Drink mass in grams and volume in milliliters are treated as numerically equal, following the original calculator.</p>
  </section>
  <section id="water">
   <h2>${icon('water')}Base water &amp; reverse osmosis</h2>
   <p>Base water is the water in your cup before you add drops. It applies to the calculator’s drink preview and both drinks in the mixer and leaves the concentrate recipe unchanged. Choose distilled for a zero baseline. Choose known minerals for a bottle label or laboratory report. Enter ion values in mg/L, including the actual bicarbonate figure. A zero assumes no contribution.</p>
   <p>For reverse osmosis, replace the example tap water values with your report. Enter your measured inlet and outlet total dissolved solids (TDS) and the TDS on the report. Rejection equals 1 − outlet ÷ inlet. The model scales the report by inlet TDS ÷ reported TDS, then applies rejection. It uses 66% of that rejection for silica. This is an estimate, since TDS alone cannot identify individual ions.</p>
   <p>For consistency with the spreadsheet, the water preview uses rounded factors of 4.115 for Mg, 2.495 for Ca and 0.82 for bicarbonate. The final drink uses 4.118, 2.497 and 0.82018.</p>
  </section>
  <section id="math">
   <h2>${icon('calculator')}Calculation notes</h2>
   <p>Unit concentration equals calibration volume × target per nominal drop ÷ nominal drop mass. The calculation includes the mass of all added compounds and liquid stocks in the finished bottle. It solves the workbook’s circular mass balance directly. If ingredients would occupy 100% or more of the final mass, no positive water batch can achieve that strength.</p>
   <p>Changing <b>Settings → Advanced chemistry</b> updates unsaved recipes. Saved profiles keep their original values. The default effective proton binding counts are 1.42 for malate, 1.64 for citrate and 0.996 for phosphate. The workbook accounts for partial binding in malate and citrate weights and in the alkalinity calculation. Colloidal silica defaults to 187,500 ppm. The model follows the original sheet’s assumptions and does not simulate pH or equilibrium.</p>
   <p><b>Workbook mode</b> uses the selected spreadsheet’s drink formulas. <b>Adjusted mode</b> changes the following ion estimates. Weights and recipe ratios stay fixed. Choose a mode in Settings.</p>
   <p><b>Chloride.</b> F51 counts both chloride ions, then uses 70.90 g/mol for each. Adjusted mode uses 35.45 per chloride and doubles the sheet’s 0.70585 CaCO₃ factor to 1.4117. This halves the added chloride in raw ppm. Measured base-water chloride stays intact. See <a href="https://ciaaw.org/chlorine.htm" target="_blank" rel="noopener">CIAAW</a>.</p>
   <p><b>Citrate salts.</b> B51, D51 and E51 give 1.5 times the metal contribution implied by AX10, AZ10 and BB10. Adjusted mode uses the number of metal ions in each formula unit. Magnesium citrate can therefore change GH. See the formulas for <a href="https://pubchem.ncbi.nlm.nih.gov/compound/6099959" target="_blank" rel="noopener">magnesium</a>, <a href="https://pubchem.ncbi.nlm.nih.gov/compound/6224" target="_blank" rel="noopener">sodium</a> and <a href="https://pubchem.ncbi.nlm.nih.gov/compound/13344" target="_blank" rel="noopener">potassium citrate</a>.</p>
   <p><b>Malate.</b> Adjusted mode uses the <a href="https://pubchem.ncbi.nlm.nih.gov/compound/160434" target="_blank" rel="noopener">malate dianion</a> at 132.07 g/mol in place of 133.08, and uses 100.0869 ÷ 132.07 as its CaCO₃ factor before applying proton binding. This can slightly change KH.</p>
   <p>Both modes count carbonate as two bicarbonate equivalents, report disodium phosphate as PO₄, and leave hydroxide out of KH. Suspension estimates assume the powder is evenly dispersed. These are models of the workbook’s quantities. They cannot predict what remains dissolved.</p>
   <p><b>Solubility.</b> The checks use grams of dry compound per liter of added water. The app combines the dry and stock forms of each salt. It uses weighed sodium nitrate mass in place of the workbook’s ratio cell. The 50 mg/L nitrate alert uses the <a href="https://www.ncbi.nlm.nih.gov/books/NBK579460/table/ch12.tab106/" target="_blank" rel="noopener">WHO drinking-water guideline</a> as a reference, without certifying a drink’s safety.</p>
  </section>
  <section id="save">
   <h2>${icon('save')}Profiles &amp; backups</h2>
   <p>The moon or sun switches themes. In <b>Settings</b> you can follow your device’s appearance, change precision and drop increments, hide empty ion rows or set defaults for new recipes.</p>
   <p><b>Save profile</b> keeps a named copy with notes in this browser. Saving in the mixer preserves both drinks, their dropper settings and the base water. You can also save a water profile separately. Loading a profile replaces the corresponding working draft. Saved snapshots stay unchanged until you explicitly update them.</p>
   <p><b>Import</b> accepts v2 workbook strings, including decimal commas and subscript formulas. <b>Recipe code</b> copies the current v2 string. These codes preserve the spreadsheet’s six settings and compound ratios, including its legacy second volume. The current drink preview stays separate. Save a drink in the mixer to keep its volume and dose together. Dropwise keeps the full numerical precision. Workbook exports may round to eight decimals. Each workbook accepts the magnesium sulfate form listed in that sheet. A recipe with both forms is specific to Dropwise. Malate recipes store the finished salt ratios and total recipe water. The <b>Malates</b> setting determines which ingredients you weigh when you load them. Codes omit the spreadsheet version, chemistry settings and notes. Importing a code uses your current defaults. Use a Dropwise profile to preserve the exact calculation.</p>
   <p>For another device, use <b>Profiles</b> and <b>Export all</b>, then import the JSON file there. It includes saved profiles, mineral shelf, global calculation settings and display preferences. Import merges profiles and minerals and restores the exported settings. Back up before clearing browser data or changing devices. There is no automatic cloud sync.</p>
  </section>
  <section id="versions" aria-labelledby="versions-heading">
   <h2 id="versions-heading" tabindex="-1">${icon('calculator')}Spreadsheet versions</h2>
   <p>The credit banner shows the spreadsheet used for the current calculation. <b>Settings → Calculations</b> lets you follow the latest version tested in Dropwise or choose a fixed version. The default is <b>Latest verified</b> (${versionName(latest)}).</p>
   <p>Saving a profile keeps a copy of the exact spreadsheet revision, ion mode and chemistry values. Each saved bottle keeps its settings in the mixer. The base water is counted once using the comparison’s settings. To try another version, load a profile, open <b>Calculations</b> and choose to work on a copy.</p>
   <p>Profiles saved before version tracking use v1.5.13 with the chemistry found in the browser or backup. When an older export has no chemistry settings, Dropwise uses the original defaults.</p>
   <h3>Spreadsheet version history</h3>
   <p><a href="${workbooks['1.5.13-r1'].source}" target="_blank" rel="noopener"><b>v1.5.13</b></a> uses 212.137 g/mol for sodium metasilicate pentahydrate. The Silica recipe in this sheet also doubled its colloidal silica ratio from 1 to 2.</p>
   <p><a href="${workbooks['1.5.11-r1'].source}" target="_blank" rel="noopener"><b>v1.5.11</b></a> uses the older factor of 122.063. Choose it only to reproduce older calculations. Changing the calculation version preserves your ingredient forms, ratios and drop calibration. To recreate an older recipe, import its original code.</p>
   <p>A recipe number such as Laurentide v8.4 identifies the blend. The <b>v=2</b> in a recipe code identifies the export format.</p>
  </section>
  <section id="changelog" aria-labelledby="changelog-heading">
   <h2 id="changelog-heading" tabindex="-1">${icon('list')}Dropwise changelog</h2>
   <p class="release-note">${releaseNote}</p>
   <div class="release-list">${releases.map(({date,version,title,items})=>`
    <div class="release">
     <div class="release-date">${version?`<span>v${version}</span>`:''}${date}</div>
     <h3>${title}</h3>
     <ul>${items.map(item=>`<li>${item}</li>`).join('')}</ul>
    </div>`).join('')}</div>
  </section>
  <section id="credits" aria-labelledby="credits-heading">
   <h2 id="credits-heading" tabindex="-1">${icon('book')}Acknowledgements and sources</h2>
   <p><strong>Collin Arneson</strong> created the original concentrate recipes and the spreadsheet calculator behind Dropwise. This web adaptation brings his 16 presets together and adds guided weighing, a mineral inventory and saved profiles.</p>
   <h3>Original spreadsheets and tasting notes</h3>
   <ul>
    <li><a href="${sources.calculator}" target="_blank" rel="noopener">Dropper Concentrate Ion Calculator and Recipe Creator</a> · Eight original recipes</li>
    <li><a href="${sources.diy}" target="_blank" rel="noopener">Round 2 DIY</a> · Four recipes with Epsom salt</li>
    <li><a href="${sources.anhydrous}" target="_blank" rel="noopener">Round 2 Anhydrous</a> · Four recipes with anhydrous magnesium sulfate</li>
    <li><a href="${sources.notes}" target="_blank" rel="noopener">Collin Arneson’s tasting notes on Decent Diaspora</a> · Sign-in may be required</li>
   </ul>
   <p class="copyright">Original workbook © 2025 Collin Arneson.</p>
   <details>
    <summary>Which workbook versions does Dropwise use?${icon('down',18)}</summary>
    <p>The general and Round 2 DIY presets come from v1.5.13. The Round 2 Anhydrous presets come from v1.5.11. See <a href="#guide/versions">Spreadsheet versions</a> to choose which formulas to use. The anhydrous recipes use 120.37 for magnesium sulfate from the Round 2 Anhydrous sheet. See <a href="#guide/recipes">Recipe collections</a> for a comparison.</p>
   </details>
   <h3>Dropwise source code and license</h3>
   <p>The GitHub repository includes the app and its tests. The math audit compares the results with the original spreadsheets for individual minerals, mixtures and drinks.</p>
   <div class="source-actions">
    <a class="btn secondary" href="https://github.com/mharlass/dropwise" target="_blank" rel="noopener">Source code on GitHub</a>
    <a class="btn secondary" href="MATH-AUDIT.md" download>Math audit</a>
   </div>
   <p>Dropwise is free software. You can redistribute and modify it under the <a href="LICENSE.txt" target="_blank" rel="noopener">GNU Affero General Public License, version 3</a>. It comes without warranty. DM Sans is included under the <a href="fonts/OFL.txt" target="_blank" rel="noopener">SIL Open Font License</a>.</p>
  </section>
 </article>
</div>`}
