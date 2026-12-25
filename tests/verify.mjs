import fs from 'node:fs'
import {readData,validPrefs,customRecipe,defaultPrefs} from '../preferences.js'
import {switchForm,alternatives} from '../model.js'
import {configs} from '../recipes.js'
import {calc,config,presets,drink,defaultWater,baseWater,parseConfig,compounds,emptyRecipe} from '../model.js'
import assert from 'node:assert/strict'
const [c,v]=[1,2].map(n=>JSON.parse(fs.readFileSync(new URL('values'+n+'.json',import.meta.url))))
let tests=0,fails=0,worst=0
function check(n,cell,data=v){
 const expected=Number(data[cell])
 const delta=Math.abs(n-expected)/Math.max(1,Math.abs(expected))
 if(!Number.isFinite(delta)||delta>1e-8){console.log('Mismatch',cell,n,expected);fails++}
 worst=Math.max(worst,delta);tests++
}
function col(n){return n>26?col(Math.floor((n-1)/26))+String.fromCharCode((n-1)%26+65):String.fromCharCode(n+64)}
presets.slice(0,8).forEach((p,i)=>{
 const b=calc(p),r=i===7?19:10+i
 assert.equal(config(p),configs[i])
 b.amounts.slice(0,29).forEach((g,j)=>check(g,col(16+2*j)+r))
 b.units.forEach((a,j)=>check(a,col(2+j)+r))
 b.sums.forEach((a,j)=>check(a,col(73+j)+r))
 b.perDrop.forEach((m,j)=>check(m,col(2+j)+(r+41)))
 for (const [k,letter] of Object.entries({total:'CD',concentration:'CH',batchMol:'CJ',correction:'CG',dropMol:'CI',altTarget:'CB'}))check(b[k],letter+r)
 check(b.added,'CP'+(r+12))
})
const w=defaultWater();w.mode='ro'
const ro=baseWater(w)
check(ro.rejection,'P6',c);check(ro.gh,'S9',c);check(ro.kh,'S10',c)
;[0,1,2,3,4,5,6,7,8,11].forEach((j,i)=>check(ro.ro[j],'S'+(11+i),c))
for(let d=0;d<2;d++){
 const a=d?'F':'B',b=d?'G':'C'
 const doses=presets.slice(0,8).map((r,i)=>({batch:calc(r),drops:Number(c[a+(i===7?13:i+4)]||0)}))
 const res=drink(doses,Number(c[a+1]),baseWater(defaultWater()).water)
 check(res.gh,a+15,c);check(res.kh,a+16,c)
 res.raw.forEach((m,j)=>{check(m,b+(17+j),c);check(res.eq[j],a+(17+j),c);check(res.mg[j],col(2+j)+(61+d))})
}
for(const {i} of compounds){
 const r=emptyRecipe();r.name='Single mineral';r.parts[i]=0.05; assert.deepEqual(parseConfig(config(r)),r)
 const b=calc(r);assert.equal(b.list.length,1);assert.ok(b.list[0].g>0);assert.ok(Math.abs(b.total-b.added-r.water)<1e-10)
 const res=calc({...r,water:170,measured:.037})
 assert.equal(res.total,2*b.total)
 assert.deepEqual(res.perDrop,b.perDrop.map(x=>x/2))
}
console.log('Workbook comparisons',tests,'mismatches',fails,'max relative/absolute error',worst)
assert.equal(fails,0)
assert.throws(()=>calc({...presets[0],target:0}))
assert.throws(()=>calc({...presets[0],nominal:0}))
assert.throws(()=>calc({...presets[0],target:100000}))
assert.throws(()=>parseConfig('name=Unknown|Other=1|v=2'))
assert.throws(()=>baseWater({...w,tdsIn:0}))
const epsom={...emptyRecipe(),name:'Epsom',volume:100,target:7.4}
epsom.parts[1]=1
assert.ok(Math.abs(calc(epsom).concentration-10000)<1e-8)
const water=defaultWater()
water.mode='known';water.known[8]=80;water.known[4]=17
const blank=drink([],100,baseWater(water).water)
assert.equal(blank.gh,0);assert.ok(Math.abs(blank.kh-65.6144)<1e-9)
const dose=drink([{batch:calc(presets[0]),drops:1.75}],100,baseWater(water).water)
assert.equal(dose.elementalCl,17+(dose.raw[4]-17)/2)
assert.ok(calc(presets[1]).list.find(c=>c.i===13).purity===0.01)
console.log('Single-salt, calibration, invalid-input, stock and water checks passed')

const approx=(a,b)=>assert.ok(Number.isFinite(a)&&Math.abs(a-b)<=1e-10*Math.max(1,Math.abs(b)),`${a} vs ${b}`)
for(const k of Object.keys(alternatives)){
 const i=+k,j=alternatives[k]
 for(const merge of [false,true]){
  const p={...emptyRecipe(),name:'test'}
  p.parts[i]=.02
  p.parts[j]=merge?.012:0
  p.parts[2]=.34
  const {before,after,next}=switchForm(p,i)
  approx(before.total,after.total)
  approx(before.amounts[2],after.amounts[2])
  assert.equal(next.parts[i],0)
  approx(next.parts[j],merge?.032:.02)
  before.perDrop.forEach((v,n)=>approx(v,after.perDrop[n]))
  const restored=switchForm(next,j)
  if(!merge)approx(restored.next.water,p.water)
 }
}
const diluted=switchForm(presets[8],12)
approx(diluted.after.amounts[13],5.31491775587847)
approx(diluted.next.water,84.7382314216803)
assert.throws(()=>switchForm({...presets[8],parts:compounds.map((_,i)=>i===12?1:0)},12))
const old={...presets[0],parts:presets[0].parts.slice(0,29)}
const migrated=readData(JSON.stringify({current:old,profiles:[{body:{rows:[{recipe:old}]}}]}))
assert.deepEqual(migrated.current,presets[0])
assert.deepEqual(migrated.profiles[0].body.rows[0].recipe,presets[0])
assert.ok(validPrefs(defaultPrefs))
assert.ok(!validPrefs({...defaultPrefs,step:0}))
assert.equal(customRecipe({...defaultPrefs,nominal:.0761}).measured,.0761)
assert.ok(!validPrefs({...defaultPrefs,theme:'bad'}))
const custom={...presets[8],nominal:.07345678901234}
assert.deepEqual(parseConfig(config(custom)),custom)
console.log('All 10 form conversions, merged forms, saved data migration and unrounded recipe codes passed')
