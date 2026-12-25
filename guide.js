import {icon} from './art.js'
export function guide(){return `
<div class="page-top"><h1>Guide</h1><a class="btn secondary" href="#calculator">Calculator</a></div>
<div class="guide">
 <aside class="card">
  ${[['bottle','Mix a bottle'],['recipes','Collections & swaps'],['ratios','Recipe ratios'],['calibrate','Calibrate a dropper'],['compare','Compare drinks'],['water','Base water & RO'],['math','Calculation notes'],['save','Profiles & backups'],['credits','Credits & source']].map(([id,t])=>`<button data-action="jump:${id}">${t}</button>`).join('')}
 </aside>
 <article class="card reading">
  <section id="bottle">
   <h2>${icon('flask')}Mix a bottle</h2>
   <ol>
   <li>Open <a href="#minerals">My minerals</a> and select the exact forms you have. In the calculator, open the recipe menu to see missing ingredients or filter for recipes you can make.</li>
   <li>Enter the weight of distilled water to add. The final bottle weighs more because it includes every addition. Check that the bottle has room for mixing.</li>
   <li>Set your reference drink volume and target per drop. Enter a second volume to see how the same drop scales. Both target numbers use ppm as CaCO₃.</li>
   <li>Choose <b>Start mixing</b> for a one-at-a-time checklist. Weigh the named form of each ingredient. The large value is the individual weight. The running total works if you tared the empty container just once.</li>
   </ol>
   <p><b>Check the label.</b> MgSO₄·7H₂O is Epsom salt. The water bound in that crystal affects the weight. A row marked 1% or 10% gives the weight of that prepared solution. Weighing the same amount of dry material would give 100 or 10 times as much salt.</p>
   <p>Use the moon or sun for a quick theme switch. Settings also lets you follow your device, choose gram precision, choose a drop increment, hide empty ion rows or set defaults for new recipes. The app keeps full precision internally. Small ingredients under ten display increments appear in milligrams. Check your scale’s resolution before weighing.</p>
   <p><b>Slurries</b> contain suspended solids. Mix thoroughly and shake again before each dose. Settling can change the dose. The solubility check compares individual ingredients with the sheet’s limits. It cannot predict reactions or precipitation in a mixture.</p>
   <p>Use ingredients intended for food use and a scale that can resolve the indicated weights. Check the original units before mixing. The calculator models additions to a drink and does not establish safety for consumption or compatibility with an espresso machine. Never drink the concentrate directly.</p>
  </section>
  <section id="recipes">
   <h2>${icon('book')}Recipe collections</h2>
   <p>The general v1.5.13 sheet has eight recipes, including Nordic Filter CaSiO3. The separate <a href="https://docs.google.com/spreadsheets/d/1Vm07yCvY7J1NCYsAK5FaaKn7W0HO7HAwCE0bjrQ2QBg/edit?gid=1237149400#gid=1237149400" target="_blank" rel="noopener">Round 2 DIY sheet</a> has the same version and four different presets. Use the DIY collection with MgSO₄·7H₂O (Epsom salt).</p>
   <p>Use the <a href="https://docs.google.com/spreadsheets/d/1FXHO8cKcH5fmxyr_mFow8VGQnaoAA36OeuMwPhhdC40/edit" target="_blank" rel="noopener">anhydrous collection</a> only with MgSO₄ without crystal water. That beta uses the older v1.5.11 template. The two workbooks assign different drop masses to Espresso and Tethys. Each preset keeps its own values. Both editions use 90 g water and 5 ppm per nominal drop in 300 mL.</p>
   <div class="table-wrap"><table><thead><tr><th>Recipe</th><th>DIY additions</th><th>Anhydrous additions</th></tr></thead><tbody>
   <tr><th>Laurentide v8.4</th><td>4.756284 g</td><td>3.770326 g</td></tr>
   <tr><th>Nordic v2.1</th><td>3.324030 g</td><td>2.723105 g</td></tr>
   <tr><th>Espresso v2.6</th><td>4.094229 g</td><td>3.735778 g</td></tr>
   <tr><th>Tethys v6.4</th><td>3.672478 g</td><td>3.265826 g</td></tr>
   </tbody></table></div>
   <p>These totals use the original settings. To replace one form in an existing recipe, open <b>Edit → Swap form</b>. Supported pairs include the two magnesium sulfates, 10% sodium or potassium chloride, 1% anhydrous disodium phosphate and 1% sodium nitrate. Percentages are by mass. The calculator adjusts added water to preserve the batch mass and ion dose. This keeps your own calibration, so totals can differ from another published preset.</p>
   <p>For example, the DIY Laurentide batch uses 0.053149 g of dry NaNO₃. Switching to a 1% stock gives 5.314918 g of stock and 84.738231 g of added water. The other weights stay the same. Use only one of these alternatives.</p>
  </section>
  <section id="ratios">
   <h2>${icon('sliders')}Recipe ratios</h2>
   <p>Use <b>Edit</b> to change the current formula or <b>New recipe</b> to start empty. A ratio of 1 contributes one target unit. A ratio of 0.25 contributes a quarter. These ratios needn’t add up to 1.</p>
   <p>For example, the magnesium recipe splits a 2 ppm target between two salts. With 0.5 magnesium chloride and 0.5 magnesium sulfate, each provides about 1 ppm of hardness in 300 mL. Their weights differ because their chemical forms differ.</p>
   <p>To make a single-mineral stock at 10,000 ppm as CaCO₃, use a ratio of 1. In <b>Per-drop impact</b>, select <b>Unit concentration</b> and enter 10000. The target becomes 10,000 × nominal drop mass ÷ reference volume. A 0.074 g drop and 100 mL reference give 7.4 ppm/drop. In a blend, the concentration applies to one ratio unit.</p>
  </section>
  <section id="calibrate">
   <h2>${icon('pipette')}Calibrate a dropper</h2>
   <p>The nominal drop mass defines the bottle strength. The measured drop mass determines the dose in your cup. Weigh a group of drops, open <b>Calibrate</b>, and enter the count and total weight. For example, 2.961 g across 50 drops gives 0.05922 g/drop.</p>
   <p>For an existing bottle, update only the measured mass. For a new batch, you can update both. A measured drop weighing 10% more than nominal delivers 10% more per drop in this model.</p>
  </section>
  <section id="compare">
   <h2>${icon('cup')}Compare drinks</h2>
   <p>The <a href="#mixer">drink mixer</a> can load either the original or the Round 2 comparison under <b>Examples</b>. Use <b>Clear drops</b> for a blank dose. Add a concentrate or use <b>Use in drink</b> in the calculator. New rows start at zero. Type fractional drops or use the step buttons. The equivalent weight appears below each dose.</p>
   <p>GH is general hardness from magnesium and calcium. KH is the workbook’s modeled alkalinity from bicarbonate, malate, citrate and phosphate. The ion table switches between raw ppm, ppm as CaCO₃ and the milligrams added to each drink. The ratios use CaCO₃ equivalents. Drink mass in grams and volume in milliliters are treated as numerically equal, following the original calculator.</p>
  </section>
  <section id="water">
   <h2>${icon('water')}Base water &amp; reverse osmosis</h2>
   <p>Both drinks use the same starting water. Choose distilled for a zero baseline. Choose known minerals for a bottle label or laboratory report. Enter ion values in mg/L, including the actual bicarbonate figure. A zero assumes no contribution.</p>
   <p>For reverse osmosis, replace the example tap water values with your report. Enter your measured inlet and outlet total dissolved solids (TDS) and the TDS on the report. Rejection equals 1 − outlet ÷ inlet. The model scales the report by inlet TDS ÷ reported TDS, then applies rejection. It uses 66% of that rejection for silica. This is an estimate, since TDS alone cannot identify individual ions.</p>
   <p>For consistency with the spreadsheet, the water preview uses rounded factors of 4.115 for Mg, 2.495 for Ca and 0.82 for bicarbonate. The final drink uses 4.118, 2.497 and 0.82018.</p>
  </section>
  <section id="math">
   <h2>${icon('calculator')}Calculation notes</h2>
   <p>Unit concentration equals reference volume × target per drop ÷ nominal drop mass. The calculation includes the mass of all added compounds and liquid stocks in the finished bottle. It solves the workbook’s circular mass balance directly. If ingredients would occupy 100% or more of the final mass, no positive water batch can achieve that strength.</p>
   <p>Changing <b>Settings → Advanced chemistry</b> affects all recipes, including saved ones. The default effective proton binding counts are 1.42 for malate, 1.64 for citrate and 0.996 for phosphate. The workbook accounts for partial binding in malate and citrate weights and in the alkalinity calculation. Colloidal silica defaults to 187,500 ppm. The model follows the original sheet’s assumptions and does not simulate pH or equilibrium.</p>
   <p><b>Workbook mode</b> reproduces the v1.5.13 drink formulas. <b>Adjusted mode</b> changes the following ion estimates. Weights and recipe ratios stay fixed. Choose a mode in Settings.</p>
   <p><b>Chloride.</b> F51 counts both chloride ions, then uses 70.90 g/mol for each. Adjusted mode uses 35.45 per chloride and doubles the sheet’s 0.70585 CaCO₃ factor to 1.4117. This halves the added chloride in raw ppm. Measured base-water chloride stays intact. See <a href="https://ciaaw.org/chlorine.htm" target="_blank" rel="noopener">CIAAW</a>.</p>
   <p><b>Citrate salts.</b> B51, D51 and E51 give 1.5 times the metal contribution implied by AX10, AZ10 and BB10. Adjusted mode uses the number of metal ions in each formula unit. Magnesium citrate can therefore change GH. See the formulas for <a href="https://pubchem.ncbi.nlm.nih.gov/compound/6099959" target="_blank" rel="noopener">magnesium</a>, <a href="https://pubchem.ncbi.nlm.nih.gov/compound/6224" target="_blank" rel="noopener">sodium</a> and <a href="https://pubchem.ncbi.nlm.nih.gov/compound/13344" target="_blank" rel="noopener">potassium citrate</a>.</p>
   <p><b>Malate.</b> Adjusted mode uses the <a href="https://pubchem.ncbi.nlm.nih.gov/compound/160434" target="_blank" rel="noopener">malate dianion</a> at 132.07 g/mol in place of 133.08, and uses 100.0869 ÷ 132.07 as its CaCO₃ factor before applying proton binding. This can slightly change KH.</p>
   <p>Both modes count carbonate as two bicarbonate equivalents, report disodium phosphate as PO₄, and leave hydroxide out of KH. Slurries assume even dispersion. These are models of the workbook’s quantities. They cannot predict what remains dissolved.</p>
   <p><b>Solubility.</b> The checks use grams of dry compound per liter of added water. The app combines the dry and stock forms of each salt. It uses weighed sodium nitrate mass in place of the workbook’s ratio cell. The 50 mg/L nitrate alert uses the <a href="https://www.ncbi.nlm.nih.gov/books/NBK579460/table/ch12.tab106/" target="_blank" rel="noopener">WHO drinking-water guideline</a> as a reference, without certifying a drink’s safety.</p>
  </section>
  <section id="save">
   <h2>${icon('save')}Profiles &amp; backups</h2>
   <p><b>Save profile</b> keeps a named copy with notes in this browser. Saving in the mixer preserves both drinks, their dropper settings and the base water. You can also save a water profile separately. Loading a profile replaces the corresponding working draft. Saved snapshots stay unchanged until you explicitly update them.</p>
   <p><b>Import</b> accepts v2 workbook strings, including decimal commas and subscript formulas. <b>Recipe code</b> copies the current v2 string. These codes carry the six bottle settings and compound ratios. Dropwise keeps the full numerical precision. Workbook exports may round to eight decimals. Each workbook accepts the magnesium sulfate form listed in that sheet. A recipe with both forms is specific to Dropwise. Codes leave out global settings and notes.</p>
   <p>For another device, use <b>Profiles</b> and <b>Export all</b>, then import the JSON file there. It includes saved profiles, mineral shelf, global calculation settings and display preferences. Import merges profiles and minerals and restores the exported settings. Back up before clearing browser data or changing devices. There is no automatic cloud sync.</p>
  </section>
  <section id="credits">
   <h2>${icon('book')}Credits &amp; source</h2>
   <p>Adapted from the <a href="https://docs.google.com/spreadsheets/d/1dU1Dx_KdGDZWtbQS4Q8RnI9QnLpDdtMg11umFWD_FVU/edit?usp=sharing" target="_blank" rel="noopener">Dropper Concentrate Ion Calculator and Recipe Creator</a> workbook family, copyright © 2025 Collin Arneson. On 25 December 2026, the linked master showed v1.5.11. This app uses the newer v1.5.13 weight formulas, including 212.137 for sodium metasilicate pentahydrate. The anhydrous sulfate option uses 120.37 from the other Round 2 sheet. Dropwise adds its own interface, mass solver, profiles and the checks described above.</p>
   <p>Dropwise is free software. You can redistribute and modify it under the <a href="LICENSE.txt" target="_blank" rel="noopener">GNU Affero General Public License, version 3</a>. It comes without warranty. DM Sans is included under the <a href="fonts/OFL.txt" target="_blank" rel="noopener">SIL Open Font License</a>.</p>
   <p>The included math audit covers the stored results, individual ingredients, mixtures and both drinks. The source download contains the report and runnable tests.</p>
   <a class="btn secondary" href="Dropwise-source.zip" download>Download source code</a> <a class="btn secondary" href="MATH-AUDIT.md" download>Math audit</a>
  </section>
 </article>
</div>`}
