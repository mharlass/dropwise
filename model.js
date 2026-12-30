// Dropwise, web adaptation of Collin Arneson's Dropper Concentrate Ion Calculator
// and Recipe Creator v1.5.13 © 2025. Modified 2026-12-30. AGPL-3.0, see LICENSE.txt.
import {workbooks,validChoice,knownRevision,resolveRevision,calculationKey} from './versions.js?v=20261230a'
import {configs} from './recipes.js'
export const standard = {mal:1.42, cit:1.64, phos:0.996, silica:187500,adjusted:false}
export const ions = ['Magnesium','Calcium','Sodium','Potassium','Chloride','Sulfate','Phosphate','Nitrate','Bicarbonate','Malate','Citrate','Silica']
export const symbols = ['Mg²⁺','Ca²⁺','Na⁺','K⁺','Cl⁻','SO₄²⁻','PO₄³⁻','NO₃⁻','HCO₃⁻','Malate²⁻','Citrate³⁻','SiO₂']
export const waterIons = [0,1,2,3,4,5,6,7,8,11]
export const defaultWater = () => ({mode:'pure',known:ions.map(()=>0),tap:[9,35,20,3,30,40,1,0.3,100,0,0,10],tdsIn:118,tdsOut:2,report:130})
// Columns O:BS, in sheet order. Mass coefficients include stoichiometric factors
// and any specified stock dilution. The solubility limits here are workbook inputs.
export const compounds = [
 ['MgCl₂·6H₂O','Magnesium chloride',203.31,1670,'Hexahydrate','purple'],
 ['MgSO₄·7H₂O','Magnesium sulfate',246.48,1130,'Heptahydrate · Epsom salt','teal'],
 ['CaCl₂·2H₂O','Calcium chloride',147.01,745,'Dihydrate','yellow'],
 ['NaCl','Sodium chloride',2*58.44,357,'Pure salt','sky'],
 ['NaCl (10% solution)','Sodium chloride',20*58.44,357,'10% solution','sky',.1,3],
 ['Na₂SO₄','Sodium sulfate',142.04,195,'Anhydrous','sky'],
 ['KCl','Potassium chloride',2*74.55,340,'Pure salt','pink'],
 ['KCl (10% solution)','Potassium chloride',20*74.55,340,'10% solution','pink',.1,6],
 ['NaHCO₃','Sodium bicarbonate',2*84.007,96,'Baking soda','sky'],
 ['KHCO₃','Potassium bicarbonate',2*100.115,330,'Pure salt','pink'],
 ['Na₂HPO₄ anh.','Disodium phosphate',2/3*141.959,77,'Anhydrous','sky'],
 ['Na₂HPO₄ anh. (1% solution)','Disodium phosphate',2/3*141.959*100,77,'Anhydrous · 1% solution','sky',.01,10],
 ['NaNO₃','Sodium nitrate',2*84.995,88,'Pure salt','sky'],
 ['NaNO₃ (1% solution)','Sodium nitrate',2*84.995*100,88,'1% solution','sky',.01,12],
 ['Mg(malate) (low sol.)','Magnesium malate',156.38,10,'Low solubility','purple'],
 ['Na₂(malate)','Disodium malate',178.05,470,'Pure salt','sky'],
 ['K₂(malate)','Dipotassium malate',210.27,230,'Pure salt','pink'],
 ['Mg₃(citrate)₂ (low sol.)','Magnesium citrate',2/3*451.12/2,3,'Low solubility','purple'],
 ['Na₃(citrate)','Trisodium citrate',2/3*258.07,720,'Anhydrous','sky'],
 ['K₃(citrate)','Tripotassium citrate',2/3*306.39,500,'Anhydrous','pink'],
 ['Mg(OH)₂ (slurry)','Magnesium hydroxide',58.32,.009,'Slurry','purple'],
 ['Ca(OH)₂ (slurry)','Calcium hydroxide',74.09,1.73,'Slurry','yellow'],
 ['MgCO₃ (slurry)','Magnesium carbonate',84.31,.11,'Slurry','purple'],
 ['CaCO₃ (slurry)','Calcium carbonate',100.09,.009,'Slurry','yellow'],
 ['CaSO₄·2H₂O (slurry)','Calcium sulfate',172.17,2.4,'Dihydrate · Slurry','yellow'],
 ['CaSiO₃ (slurry)','Calcium silicate',116.16,2,'Slurry','yellow'],
 ['Na₂SiO₃·5H₂O','Sodium metasilicate',212.137,300,'Pentahydrate','sky'],
 ['SiO₂ (fumed)','Fumed silica',60.084,null,'Fumed','teal'],
 ['SiO₂ (colloidal)','Colloidal silica',60.084,null,'Silica dispersion','teal'],
 // Q/R in the separate Round 2 anhydrous workbook. Append to keep old indexes.
 ['MgSO₄ anh.','Magnesium sulfate',120.37,1130,'Anhydrous','teal']
].map(([key,name,mass,limit,detail,color,purity=1,solid],i)=>({i,key,name,mass,limit,detail,color,purity,solid:solid??i,formula:key.replace(/ \((slurry|low sol\.)\)$/,''),slurry:detail.includes('Slurry')}))
export const fieldNames = {
 volume:'volume 1', target:'desired ppm/drop: vol 1 (CaCO₃)', alt:'volume 2', water:'water volume added (batch size)', nominal:'mass/drop (g) (nominal)', measured:'mass/drop (measured)'
}
export const emptyRecipe = () =>({name:'',volume:300,target:4,alt:60,water:85,nominal:.074,measured:.074,parts:compounds.map(()=>0)})
export const positive=n=>typeof n==='number' && n>0 && Number.isFinite(n)
export const nonnegative=n=>n===0||positive(n)
export const sum=arr=>arr.reduce((a,b)=>a+b,0)
export const keyName=s=>String(s).normalize('NFKC').trim().toLowerCase().replace(/\s+/g,'').replace(/[•⋅]/g,'·')
export const validName=n=>typeof n==='string' && !!n.trim() && !/[|=\r\n]/.test(n) && n.length<=100
export const validConstants = s=>s && validChoice(s.revision) && (s.adjusted===undefined||typeof s.adjusted==='boolean') && positive(s.mal)&&s.mal<=2 && positive(s.cit)&&s.cit<=3 && nonnegative(s.phos)&&s.phos<=3 && positive(s.silica)&&s.silica<=1e6
export const validPin=s=>s===undefined||(!!s&&knownRevision(s.revision)&&validConstants(s))
export const validRecipe=r=> r && validPin(r.calculation) && validName(r.name) && Object.keys(fieldNames).every(k=>positive(r[k])) && Array.isArray(r.parts) && r.parts.length===compounds.length && r.parts.every(nonnegative) && r.parts.some(positive)
export function parseConfig(text) {
  const r=emptyRecipe(), seen=new Set()
  const labels=new Map(Object.entries(fieldNames).map(([k,v])=>[keyName(v),k]))
  for(const item of text.trim().split('|')){
    const split=item.indexOf('='), key=keyName(item.slice(0,split)), val=item.slice(split+1).trim()
    if(split<1 || !val || seen.has(key))throw Error('Missing or repeated recipe field. Check the code and try again.')
    seen.add(key)
    if(key==='name'){r.name=val;continue}
    if(key==='v'){if(val!=='2')throw Error('Only v2 recipe codes are supported.');continue}
    const n=Number(val.replace(',','.'))
    if(!nonnegative(n))throw Error('Invalid value for '+item.slice(0,split)+'.')
    if(labels.has(key))r[labels.get(key)]=n
    else {
      const match=compounds.find(c=>keyName(c.key)===key)
      if(!match)throw Error('Unrecognized ingredient or field “'+item.slice(0,split)+'”.')
      r.parts[match.i]=n
    }
  }
  if([...labels.keys()].some(k=>!seen.has(k))||!validRecipe(r))throw Error('Include a name, at least one ingredient and all six recipe settings.')
  return r
}
export function config(r){
  const n=x=>Number.isInteger(x)&&x<1e21?x+'.':String(x)
  return ['name='+r.name,...compounds.filter(c=>r.parts[c.i]).map(c=>c.key+'='+n(r.parts[c.i])),...Object.entries(fieldNames).map(([k,v])=>v+'='+n(r[k])),'v=2'].join('|')
}
export const presets = configs.map(parseConfig)
export function calc(r,s=standard){
  s=r?.calculation??s
  const workbook=workbooks[resolveRevision(s?.revision)]
  if(!validRecipe(r)||!validConstants(s))throw Error('Use positive values in every field and include at least one mineral.')
  const p=r.parts, mal=2/s.mal,cit=3/s.cit
  const factor=i=>i>=14&&i<=16?mal:i>=17&&i<=19?cit:i===28?1e6/s.silica:1
  // BP10:BP19 in Recipe Creator. This coefficient enters the circular
  // batch mass solution, so it must be selected before any salt is weighed.
  const coefficient=c=>c.i===26?workbook.metasilicate:c.mass
  const coefficients=compounds.map(c=>p[c.i]*coefficient(c)*factor(c.i))
  const concentration=r.volume*r.target/r.nominal
  const perGram=concentration/(1e6*100.0869)
  // Solve the circular reference CJ = k * (water + CJ * sum(coefficients)).
  const fraction=perGram*sum(coefficients)
  if(!(fraction>0 && fraction<1))throw Error('This strength cannot be made with these ingredients. Lower the target per drop or the reference volume.')
  const total=r.water/(1-fraction)
  const batchMol=perGram*total, dropMol=perGram*r.nominal, correction=r.measured/r.nominal
  const amounts=coefficients.map(c=>c*batchMol)
  const purity=c=>c.i===28?s.silica/1e6:c.purity
  const list=compounds.filter(c=>p[c.i]>0).map(c=>{
    const g=amounts[c.i]
    // Combine dry and dissolved forms of a compound when testing the limit.
    const gpl=sum(compounds.map(b=>b.solid===c.solid?amounts[b.i]*purity(b):0))*1000/r.water
    return {...c,mass:coefficient(c),purity:purity(c),g,gpl,over:c.limit!=null&&gpl>c.limit}
  })
  const citrateMetal=(s.adjusted?1:1.5)*cit
  const mg=p[0]+p[1]+p[29]+p[14]*mal+p[17]*citrateMetal+p[22]+p[20]
  const ca=p[2]+p[23]+p[21]+p[24]+p[25]
  const na=p[3]+p[4]+p[5]+p[8]+(p[10]+p[11])*2/3+p[12]+p[13]+p[15]*mal+p[18]*citrateMetal+p[26]
  const k=p[6]+p[7]+p[9]+p[16]*mal+p[19]*citrateMetal
  const cl=p[0]+p[2]+p[3]+p[4]+p[6]+p[7], sulfate=p[1]+p[5]+p[24]+p[29]
  const phos=p[10]+p[11], nitrate=p[12]+p[13], bicarb=p[8]+p[9]+p[22]+p[23]
  const malate=p[14]+p[15]+p[16], citrate=p[17]+p[18]+p[19],silica=p[25]+p[26]+p[27]+p[28]
  const units=[mg,ca,na,k,cl,sulfate,phos,nitrate,bicarb,malate,citrate,silica]
  // Keep the 1.5.13 per-drop conversion, including its legacy chloride multiplier.
  const masses=[24.305,40.08,2*22.9897693,2*39.0983,(s.adjusted?70.9:2*70.9),96.07,2/3*94.971,2*62.005,2*61.017,(s.adjusted?132.07:133.08)*mal,189.1*2/3*cit,60.084]
  const perDrop=units.map((u,i)=>u*dropMol*1000*correction*masses[i])
  const sums=[p[0]+p[1]+p[29]+p[2]+p[14]+p[17]+p[22]+p[23]+p[20]+p[21]+p[24]+p[25],
    bicarb+phos*s.phos+malate+citrate,
    p[0]+p[1]+p[29]+p[2]+2*(p[3]+p[4]+p[5]+p[6]+p[7]+phos+nitrate+p[26])+p[8]+p[9]+malate*mal+citrate*cit+p[24]+p[25]+p[27]+p[28]]
  const altTarget=r.volume*r.target/r.alt
  if(![...amounts,...perDrop,...sums,total,correction,altTarget,concentration].every(Number.isFinite))throw Error('Choose smaller values to calculate this recipe.')
  return {calculation:s,total,list,amounts,added:sum(amounts),units,sums,concentration,dropMol,batchMol,correction,perDrop,altTarget}
}
export const validWater=w=>w && ['pure','known','ro'].includes(w.mode) && ['known','tap'].every(a=>Array.isArray(w[a])&&w[a].length===12&&w[a].every(nonnegative)) && positive(w.tdsIn) && nonnegative(w.tdsOut) && w.tdsOut<=w.tdsIn && positive(w.report)
export function baseWater(w) {
  if(!validWater(w))throw Error('Check the water inputs. TDS in and report must be positive, and TDS out cannot exceed TDS in.')
  const rejection=1-w.tdsOut/w.tdsIn
  const ro=w.tap.map((v,i)=>v*w.tdsIn/w.report*(1-rejection*(i===11?.66:1)))
  const water=w.mode==='pure'?ions.map(()=>0):w.mode==='known'?w.known:ro
  const stats=a=>({gh:a[1]*2.495+a[0]*4.115,kh:a[8]*.82})
  return {water,ro,rejection,tapStats:stats(w.tap),...stats(water)}
}
export function analyze(raw,s=standard){
  const factors=[4.118,2.497,2.1769,1.2799,s.adjusted?1.4117:.70585,1.0418,1.580851,.80711,.82018,(s.adjusted?100.0869/132.07:.7521)*s.mal/2,.7939*s.cit/3,100.09/60.084]
  const eq=raw.map((n,i)=>n*factors[i])
  const gh=eq[0]+eq[1],kh=eq[8]+eq[9]+eq[10]+s.phos*eq[6]
  if(![...eq,gh,kh].every(Number.isFinite))throw Error('Check the drink volume or drop counts.')
  return {raw,eq,gh,kh,ratios:[[gh,kh],[eq[0],eq[1]],[eq[2],eq[3]],[eq[4],eq[5]]]}
}
// Apply each saved bottle's conversion factors to its own contribution.
// Base water is counted once using the comparison's settings. Keep the
// original arithmetic path when every dose uses the same settings.
export function compareDrink(doses,volume,water,s=standard){
  const active=doses.filter(d=>d.drops!==0)
  const key=calculationKey(s)
  if(active.every(d=>calculationKey(d.batch.calculation??s)===key))return drink(doses,volume,water,s)
  const blank=drink([],volume,water,s)
  const parts=active.map(d=>drink([d],volume,ions.map(()=>0),d.batch.calculation??s))
  const all=[blank,...parts]
  const totals=k=>ions.map((_,i)=>sum(all.map(x=>x[k][i])))
  const raw=totals('raw'),eq=totals('eq'),mg=totals('mg')
  const gh=sum(all.map(x=>x.gh)),kh=sum(all.map(x=>x.kh))
  if(![...raw,...eq,...mg,gh,kh].every(Number.isFinite))throw Error('Check the drink volume or drop counts.')
  return {raw,eq,mg,gh,kh,ratios:[[gh,kh],[eq[0],eq[1]],[eq[2],eq[3]],[eq[4],eq[5]]],elementalCl:sum(all.map(x=>x.elementalCl))}
}
export function drink(doses,volume,water,s=standard){
  if(!positive(volume)||doses.some(d=>!nonnegative(d.drops)))throw Error('Enter a positive drink volume and a nonnegative number of drops.')
  const mg=ions.map((_,i)=>sum(doses.map(d=>d.drops*d.batch.perDrop[i])))
  const raw=mg.map((v,i)=>water[i]+v*1000/volume)
  return {...analyze(raw,s),mg,elementalCl:water[4]+mg[4]*(s.adjusted?1000:500)/volume}
}

const ratioFormatter=new Intl.NumberFormat('en-US',{useGrouping:false,maximumFractionDigits:2,minimumFractionDigits:2})
export function ratioText([a,b]){
 const fixed=n=>ratioFormatter.format(n)
 return !a&&!b?'—':!a?'0:1':!b?'1:0':a>=b?fixed(a/b)+':1':'1:'+fixed(b/a)
}
export const doseWeight=(recipe,drops)=>recipe.measured*drops

const alternatives={1:29,29:1,3:4,4:3,6:7,7:6,10:11,11:10,12:13,13:12}
function switchForm(r,i,s=standard){
 const j=alternatives[i]
 if(j===undefined||!positive(r.parts[i]))throw Error('Choose a supported mineral with a positive ratio.')
 const before=calc(r,s)
 const parts=r.parts.slice()
 parts[j]+=parts[i]
 parts[i]=0
 // Same total and molar dose. Exactly offset the difference in weighed mass
 // by changing added water. The target may already exist in the recipe.
 const replacement=before.amounts[i]*compounds[j].mass/compounds[i].mass
 const water=r.water+before.amounts[i]-replacement
 if(!positive(water))throw Error('This stock would leave no room for added water. Use a stronger stock or lower the target per drop.')
 const next={...r,parts,water}
 const after=calc(next,s)
 return {next,before,after}
}
export {alternatives,switchForm}
