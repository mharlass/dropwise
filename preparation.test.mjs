// Preparation is a change to the ingredients on the scale. The workbook
// comparison in tests/ still applies to the finished salts and to every ion.
import assert from 'node:assert/strict'
import {calc,config,drink,emptyRecipe,parseConfig,presets,standard} from './model.js'
import {readData,defaultPrefs,validPrefs} from './preferences.js'
import {acid,materials,prepare,required,withPouredWater} from './preparation.js'

function near(actual,expected,epsilon=1e-10){
 assert.ok(Math.abs(actual-expected)<=epsilon*Math.max(1,Math.abs(expected)),actual+' != '+expected)
}
const total=rows=>rows.reduce((s,c)=>s+c.g,0)
const ids=rows=>rows.map(c=>c.i)
const baseWater=Array(12).fill(0)
const sample=(b,s)=>drink([{batch:b,drops:2.5}],60,baseWater,s)
function verify(r,s){
 const prior=config(r),ref=calc(r,s),p=prepare(r,s),ready=prepare(r,s,true)
 assert.equal(ready.reaction,false)
 assert.equal(ready.startWater,r.water)
 assert.equal(ready.weighed,ref.added)
 assert.deepEqual(ids(ready.rest),ids(ref.list))
 assert.deepEqual(ids(required(r,true)),ids(ref.list))
 for(const b of [p,ready]){
  near(total(b.items)-b.co2,ref.total)
  near(b.startWater+b.formed,r.water)
  near(b.weighed,total(b.items.slice(1)))
  assert.equal(b.total,ref.total)
  assert.deepEqual(b.amounts,ref.amounts)
  assert.deepEqual(b.perDrop,ref.perDrop)
  assert.deepEqual(sample(b,s),sample(ref,s))
  assert.equal(new Set(b.items.map(c=>c.stepId)).size,b.items.length)
  assert.equal(b.suspends,!!(r.parts[22]||r.parts[23]))
  assert.ok(b.rest.filter(c=>[22,23].includes(c.i)).every(c=>c.powder))
 }
 const inventory=ids(required(r))
 assert.equal(new Set(inventory).size,inventory.length)
 assert.deepEqual(new Set(inventory),new Set(ids(p.items.slice(1))))
 for(const c of p.rest)assert.equal(c.g,ref.amounts[c.i])
 if(p.reaction){
  assert.equal(p.reagents[0].i,acid.i)
  assert.equal(inventory.filter(i=>i===acid.i).length,1)
  assert.ok(!inventory.some(i=>[14,15,16].includes(i)))
  assert.ok(p.startWater<r.water)
  // Independent molecule counts from the target concentration, with one
  // formula mass per base unit here (not the sheet's paired coefficients).
  const n=i=>r.parts[i]*(2/s.mal)*r.target*r.volume*ref.total/(r.nominal*100.0869*1e6)
  const gas=n(14)+2*n(15)+2*n(16)
  near(p.reagents[0].g,134.0874*(n(14)+n(15)+n(16)))
  near(p.co2,44.0095*gas)
  // Molar masses in the workbook round to 2 or 3 decimals.
  assert.ok(Math.abs(p.formed/gas-18.01528)<.008)
  for(const [product,base,mass,count] of [[14,22,84.31,1],[15,8,84.007,2],[16,9,100.115,2]]){
   const portions=p.items.filter(c=>c.i===base)
   assert.equal(portions.length,Number(r.parts[product]>0)+Number(r.parts[base]>0))
   near(portions.find(c=>c.reacts)?.g??0,n(product)*mass*count)
   near(total(portions),n(product)*mass*count+ref.amounts[base])
  }
  near(total(p.reagents)-p.formed-p.co2,total(p.products))
 }else{
  assert.deepEqual(p,ready)
  assert.equal(p.co2,0)
  assert.equal(p.formed,0)
 }
 near(withPouredWater(r,p.startWater,s).water,r.water)
 const scaled=prepare(withPouredWater(r,38.125,s),s)
 near(scaled.startWater,38.125)
 near(scaled.total,p.total*38.125/p.startWater)
 assert.deepEqual(scaled.perDrop,ref.perDrop)
 assert.equal(config(r),prior)
 return p
}

assert.equal(acid.i,30)
for(const i of [22,23])assert.match(materials[i].detail,/dry powder.*suspension/i)
for(const [i,r] of presets.entries()){
 const b=verify(r,standard)
 assert.equal(b.reaction,[6,10,15].includes(i))
 assert.deepEqual(parseConfig(config(r)),r)
}
// DIY Espresso v2.6. Rounded values match the published mixing example.
const espresso=prepare(presets[10])
assert.deepEqual(espresso.items.slice(0,3).map(c=>c.g.toFixed(3)),['89.882','0.438','0.549'])
assert.equal(espresso.products[0].g.toFixed(3),'0.582')
near(espresso.total,94.09422913605361)
near(espresso.rest.find(c=>c.i===23).g,1.62503290626284)
const kh=prepare(presets[6])
assert.deepEqual(ids(kh.reagents),[30,8,9])
near(kh.reagents[0].g,1.40654689182373)
near(kh.reagents[1].g,1.40994348153739)
near(kh.reagents[2].g,.42007359998011)
near(kh.total,91.93530087286447)
near(prepare(presets[15]).reagents[0].g,.45616780902273)

let count=0
// Cross all seven malate selections with all 16 subsets of separately
// added bicarbonates/carbonates. Include both ion modes and several strengths.
for(const mask of [1,2,3,4,5,6,7])for(let extra=0;extra<16;extra++){
 for(const adjusted of [false,true])for(const mal of [.9,1.42,2]){
  const r={...emptyRecipe(),name:'Mixture',target:mal*2.7,water:45+extra,measured:.061}
  for(const [j,i] of [14,15,16].entries())if(mask&(1<<j))r.parts[i]=.2+j*.25
  for(const [j,i] of [8,9,22,23].entries())if(extra&(1<<j))r.parts[i]=.15+j*.02
  if(adjusted){r.parts[1]=.25;r.parts[7]=.07;r.parts[13]=.004}
  verify(r,{...standard,mal,adjusted})
  count++
 }
}
for(const g of [0,-1,NaN,Infinity])assert.throws(()=>withPouredWater(presets[10],g))
const extreme={...emptyRecipe(),name:'Excessive strength',target:89}
extreme.parts[15]=1
assert.ok(prepare(extreme,standard,true).total>0)
assert.throws(()=>prepare(extreme),/Too little water/)
const {readyMalates,...oldPrefs}=defaultPrefs
assert.ok(validPrefs(oldPrefs)&&validPrefs({...oldPrefs,readyMalates:true}))
assert.ok(!validPrefs({...oldPrefs,readyMalates:'false'}))
const legacy=readData(JSON.stringify({...presets[6],parts:presets[6].parts.slice(0,29)}))
assert.deepEqual(prepare(legacy),kh)
console.log('Preparation checks passed for all 16 presets and '+count+' malate mixtures, in both preparation modes.')
