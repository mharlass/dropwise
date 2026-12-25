
import fs from 'node:fs'
import assert from 'node:assert/strict'
import {bottle,compareDrinks,grams,io,inputs,sol,solIndexes,col,sourceIndex} from './reference.mjs'
import {presets,compounds,emptyRecipe,standard,defaultWater,calc,drink,baseWater,parseConfig,config,doseWeight,ratioText} from '../model.js'
const read=name=>JSON.parse(fs.readFileSync(new URL(name+'.json',import.meta.url)))
const general=read('general')
let label='',checks=0,worst=0,errors=0,current='saved',batches=0,mixes=0
const counts={},errorByType={},maxError={},exceptions=new Set()
function check(actual,expected,key,category=current,tol=category==='saved'?1e-8:1e-10){
 const delta=Math.abs(actual-expected)/Math.max(1,Math.abs(expected))
 counts[category]=(counts[category]||0)+1
 if(!Number.isFinite(delta)||delta>tol){
  errorByType[key]=(errorByType[key]||0)+1
  if(++errors<9)console.error({label,key,actual,expected,delta,category})
 }
 maxError[category]=Math.max(maxError[category]||0,delta)
 worst=Math.max(worst,delta);checks++
}
const seriesMap={total:'CD10',added:'CP22',correction:'CG10',concentration:'CH10',dropMol:'CI10',batchMol:'CJ10',altTarget:'CB10'}
function compareBottle(b,r){
 for(const [key,cell] of Object.entries(seriesMap))check(b[key],r[cell],cell)
 for(const [i,k] of [...grams,'anh'].entries())check(b.amounts[i],r[k],k)
 for(const [i,k] of io.entries()){
  check(b.units[i],r[k+10],k+10)
  check(b.perDrop[i],r[k+51],k+51)
 }
 for(const [i,k] of ['BU10','BV10','BW10'].entries())check(b.sums[i],r[k],k)
}
function testMix(records,drops,vol,w,s=standard,cache=null){
 const {c,r}=cache||compareDrinks(records.map(x=>x.ref),drops,vol,w,s)
 const base=baseWater(w)
 check(base.rejection,c.P6,'P6')
 check(base.tapStats.gh,c.P9,'P9');check(base.tapStats.kh,c.P10,'P10')
 for(const [i,index] of sourceIndex.entries()){
  check(base.ro[index],c['S'+(i+11)],'RO '+index)
  check(base.water[index],r['B'+(67+i)],'base '+index)
 }
 check(base.gh,r.B65,'GH source');check(base.kh,r.B66,'KH source')
 for(const [d,[a,b,z]] of [['B','C','B'],['F','G','D']].entries()){
  const out=drink(records.map((x,j)=>({batch:x.b,drops:drops[j][d]})),vol[d],base.water,s)
  for(const [i,k] of io.entries()){
   check(out.mg[i],r[k+(61+d)],k+(61+d))
   check(out.raw[i],c[b+(i+17)],b+(i+17))
   check(out.eq[i],c[a+(i+17)],a+(i+17))
  }
  check(out.gh,c[a+15],a+15);check(out.kh,c[a+16],a+16)
  for(const [i,x] of records.entries()){
   const row=cache?x.row-6:i+4
   check(doseWeight(x.p,drops[i][d]),c[b+row]??0,b+row)
  }
  if(!cache){
   for(const [i,[num,den]] of out.ratios.entries()){
    const n=23+3*i
    check(num,r[z+n],'ratio numerator');check(den,r[z+(n+1)],'ratio denominator')
    const ratio=ratioText([num,den])
    if(num>0&&den>0)assert.equal(ratio,r[z+(n+2)],label+' ratio '+i)
    else assert.equal(ratio,num?'1:0':den?'0:1':'—')
   }
  }
 }
 mixes++
}
// Pull actual cached data directly by address, including full-precision input cells.
for(const [name,first,rows] of [['general',0,[10,11,12,13,14,15,16,19]],['diy',8,[10,11,12,13]],['anhydrous',12,[10,11,12,13]]]){
 const cache=read(name),{c,r}=cache
 const records=rows.map((row,j)=>{
  const p=presets[first+j],anh=name==='anhydrous'
  label=p.name
  for(const [key,col] of Object.entries({volume:'BY',target:'BZ',alt:'CA',water:'CC',nominal:'CE',measured:'CF'}))check(p[key],r[col+row],col+row)
  for(const [i,k] of inputs.entries())check(p.parts[i===1&&anh?29:i],r[k.replace('10',row)]??0,k)
  assert.deepEqual(parseConfig(config(p)),p)
  const b=calc(p),ref=bottle(p,standard,anh)
  const fixed={}
  for(const k of Object.keys(ref)){
   if(k==='anh')continue
   fixed[k]=r[k.replace(/\d+$/,n=>Number(n)+row-10)]
  }
  fixed.anh=anh?fixed.R10:0
  if(anh)fixed.R10=0
  compareBottle(b,fixed)
  for(const q of sol)check(ref[q],fixed[q],q)
  return {b,p,ref,row}
 })
 const w=defaultWater()
 w.mode=c.M1?'known':c.Q1?'ro':'pure'
 const drops=rows.map(n=>[c['B'+(n-6)]??0,c['F'+(n-6)]??0])
 testMix(records,drops,[c.B1,c.F1],w,standard,cache)
}
current='formulas'
for(const [i,n] of solIndexes.entries())check(compounds[n].limit,general.r[col(95+2*i)+'10'],'limit'+n)
for(const [i,k] of ['mal','cit','phos','silica'].entries())check(standard[k],general.r['AC'+(2+i)],'constant'+i)
// Independent ion count cross-check in adjusted mode. Each tuple lists a formula
// mass, then the counted contributions per formula unit. Carbonate, phosphate
// and silicate retain the workbook's HCO3, PO4 and SiO2 representation.
const molars=[24.305,40.08,22.9897693,39.0983,35.45,96.07,94.971,62.005,61.017,132.07,189.1,60.084]
const salts=[
 [203.31,0,4,4],[246.48,0,5],[147.01,1,4,4],[58.44,2,4],[58.44,2,4],[142.04,2,2,5],[74.55,3,4],[74.55,3,4],[84.007,2,8],[100.115,3,8],
 [141.959,2,2,6],[141.959,2,2,6],[84.995,2,7],[84.995,2,7],[156.38,0,9],[178.05,2,2,9],[210.27,3,3,9],[451.12,0,0,0,10,10],
 [258.07,2,2,2,10],[306.39,3,3,3,10],[58.32,0],[74.09,1],[84.31,0,8,8],[100.09,1,8,8],[172.17,1,5],[116.16,1,11],
 [212.137,2,2,11],[60.084,11],[60.084,11],[120.37,0,5]
]
const solid=i=>({4:3,7:6,11:10,13:12})[i]??i
function crosscheck(p,b,s,r){
 const adj={...s,adjusted:true}
 const corrected=calc(p,adj)
 const perDrop=io.map(()=>0),dry=Array(30).fill(0)
 for(let i=0;i<30;i++){
  const g=r[i===29?'anh':grams[i]]
  check(corrected.amounts[i],g,'adjusted grams','massBalance')
  if(!g)continue
  const [m,...idx]=salts[i]
  const purity=({4:.1,7:.1,11:.01,13:.01,28:s.silica/1e6})[i]??1
  dry[solid(i)]+=g*purity
  for(const k of idx)perDrop[k]+=g*purity/m*molars[k]*1000*p.measured/r.CD10
 }
 for(const c of b.list){
  const gpl=dry[solid(c.i)]*1000/p.water
  check(c.gpl,gpl,'dry equivalent '+c.i,'massBalance')
  assert.equal(c.over,c.limit!=null&&gpl>c.limit)
  const q=sol[solIndexes.indexOf(solid(c.i))]
  if(!q||c.i===1&&p.parts[29]||c.i===29)continue
  if(Math.abs(r[q]-gpl)>1e-9){
   assert.ok(['CV10','CZ10','DF10','DH10'].includes(q))
   exceptions.add(q)
  }else check(c.gpl,r[q],q)
 }
 for(const [i,m] of perDrop.entries())check(corrected.perDrop[i],m,'ion count '+i,'massBalance')
 check(b.total-b.added,p.water,'water balance','massBalance')
 const w=defaultWater().tap
 const sample=drink([{batch:corrected,drops:1.75}],75,w,adj)
 const raw=perDrop.map((m,i)=>w[i]+m*1.75*1000/75)
 const eqFactors=[4.118,2.497,2.1769,1.2799,1.4117,1.0418,1.580851,.80711,.82018,100.0869*s.mal/(2*132.07),.7939*s.cit/3,100.09/60.084]
 const equivalent=raw.map((x,i)=>x*eqFactors[i])
 for(const [i,n] of raw.entries()){
  check(sample.raw[i],n,'adjusted raw '+i,'massBalance')
  check(sample.eq[i],equivalent[i],'adjusted eq '+i,'massBalance')
 }
 check(sample.gh,equivalent[0]+equivalent[1],'adjusted GH','massBalance')
 check(sample.kh,equivalent[8]+equivalent[9]+equivalent[10]+s.phos*equivalent[6],'adjusted KH','massBalance')
}
let seed=741381
const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
function source(i){
 const w=defaultWater()
 w.mode=['pure','known','ro'][i%3]
 for(const k of sourceIndex){w.known[k]=rand()*71;w.tap[k]=rand()*52}
 w.tdsIn=rand()*200+80;w.report=rand()*350+1;w.tdsOut=i%5===1?0:i%5===2?w.tdsIn:rand()*w.tdsIn
 return w
}
const ids=Array.from({length:30},(_,i)=>i)
function scenario(set){
 const s=batches%2?standard:{mal:.85+rand(),cit:1+1.9*rand(),phos:rand()*2.9,silica:20000+rand()*480000}
 const p={...emptyRecipe(),volume:40+rand()*480,water:10+rand()*280,alt:20+rand()*330,nominal:.045+rand()*.035,measured:.037+rand()*.056,target:.5+rand()*7}
 label=p.name='mix '+set.join('-')
 for(const i of set)p.parts[i]=(.2+rand()*1.7)/set.length*([11,13].includes(i)?.008:[4,7].includes(i)?.3:1)
 const b=calc(p,s),ref=bottle(p,s)
 compareBottle(b,ref)
 crosscheck(p,b,s,ref)
 testMix([{b,ref,p}],[[rand()*8,rand()*12]],[p.volume,p.alt],source(batches),s)
 batches++
}
function combinations(k,s=[],j=0){
 if(s.length===k)return scenario(s)
 for(let i=j;i<=30-k+s.length;i++)combinations(k,[...s,i],i+1)
}
for(let n=1;n<=4;n++)combinations(n)
for(let n=5;n<=30;n++)for(let j=0;j<20;j++){
 const list=[...ids]
 for(let i=29;i>0;i--){const k=Math.floor(rand()*(i+1));[list[i],list[k]]=[list[k],list[i]]}
 scenario(list.slice(0,n))
}
// Deep stress checks for the circular mass balance at 98% of the mass ceiling.
for(let j=0;j<30;j++){
 const p={...emptyRecipe(),name:'near limit'}
 p.parts[j]=.01
 const t=bottle(p,standard)
 p.target*=.98*t.CD10/t.CP22
 compareBottle(calc(p),bottle(p,standard))
 assert.throws(()=>calc({...p,target:p.target*1.05}))
}
const records=[...presets,...ids.map(i=>{const p={...emptyRecipe(),name:'single '+i};p.parts[i]=[11,13].includes(i)?.01:.28;return p})].map(p=>({p,b:calc(p),ref:bottle(p,standard)}))
function multi(rr){
 label=rr.map(x=>x.p.name).join(' + ')
 testMix(rr,rr.map((_,i)=>[i*.25+1,rand()*12]),[60,300],source(mixes))
}
for(const [i,record] of records.entries())for(const other of records.slice(i+1))multi([record,other])
for(let n=3;n<=10;n++)for(let i=0;i<40;i++)multi(Array.from({length:n},()=>records[Math.floor(rand()*records.length)]))
assert.deepEqual([...exceptions].sort(),['CV10','CZ10','DF10','DH10'])
console.log({batches,mixes,checks,counts,errors,errorByType,maxError,solubilityExceptions:[...exceptions].sort()})
assert.equal(errors,0)
