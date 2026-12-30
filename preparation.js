// Dropwise · AGPL-3.0 · 2026-12-27
// Recipe ratios, v2 strings and ion calculations refer to the finished salts.
// Only this layer converts them to physical ingredients to weigh.
import {calc,compounds,positive,standard,sum} from './model.js?v=20261230a'

const CO2=44.0095
export const acid={i:compounds.length,key:'C₄H₆O₅',formula:'C₄H₆O₅',name:'Malic acid',
 detail:'Dry powder · for making malates',mass:134.0874,purity:1,color:'teal'}
// One mole of diprotic malic acid per mole of neutral salt. The base ratios
// here count formula units, independent of the workbook's proton binding setting.
export const routes=new Map([
 [14,{base:22,count:1}], // MgCO₃
 [15,{base:8,count:2}],  // NaHCO₃
 [16,{base:9,count:2}]   // KHCO₃
])
export const hasMalates=r=>[...routes.keys()].some(i=>r.parts[i]>0)
export const materials=[...compounds.map(c=>{
 if(c.i===22||c.i===23)return {...c,powder:true,detail:'Dry powder · forms a suspension'}
 if(routes.has(c.i))return {...c,detail:'Ready-made salt · '+c.detail}
 return c
}),acid]
const water={i:-1,stepId:-1,name:'Distilled water',formula:'H₂O'}
export function required(r,ready=false){
 const ids=new Set()
 for(const c of compounds){
  if(!r.parts[c.i])continue
  const route=!ready&&routes.get(c.i)
  if(route){ids.add(acid.i);ids.add(route.base)}
  else ids.add(c.i)
 }
 return [...ids].map(i=>materials[i])
}

export function prepare(r,settings=standard,ready=false){
 const batch=calc(r,settings)
 const products=[],bases=[],rest=[]
 let moles=0,co2=0
 for(const c of batch.list){
  const route=!ready&&routes.get(c.i)
  if(!route){
   rest.push({...c,powder:materials[c.i].powder,stepId:c.i})
   continue
  }
  // The target salt mass already contains the workbook's 2 / binding factor.
  const n=c.g/c.mass
  const base=materials[route.base]
  // Workbook mass coefficients for both bicarbonates already include 2 units.
  const g=n*base.mass
  moles+=n
  co2+=n*route.count*CO2
  products.push(c)
  // A second portion of this base may be a separate, unreacted ingredient.
  // Reserve the absent product's checklist ID for the reacting portion.
  bases.push({...base,stepId:c.i,slurry:false,reacts:true,g,product:c.name})
 }
 const reaction=products.length>0
 const reagents=reaction?[{...acid,stepId:acid.i,g:moles*acid.mass,reacts:true},...bases]:[]
 const totalOf=rows=>sum(rows.map(c=>c.g))
 // Assign the tiny residual from the sheet's rounded molar masses to the
 // retained water. This closes the physical balance even for mixed malates.
 const formed=totalOf(reagents)-totalOf(products)-co2
 const startWater=r.water-formed
 if(!positive(startWater))throw Error('Too little water to make these malates in the bottle. Reduce the strength or use ready-made salts.')
 const inputs=[...reagents,...rest]
 const weighed=totalOf(inputs)
 if(![co2,formed,weighed].every(Number.isFinite)||inputs.some(c=>!positive(c.g)))throw Error('Check the ingredient quantities and bottle size.')
 return {...batch,startWater,formed,co2,weighed,reaction,products,reagents,rest,
  items:[{...water,g:startWater},...inputs],suspends:rest.some(c=>c.powder)}
}

// The UI takes grams poured. Keep the equivalent workbook water value inside
// the recipe so profiles, formula swaps and v2 codes retain the same strength.
export function withPouredWater(recipe,grams,settings=standard,ready=false){
 if(!positive(grams))throw Error('Enter a positive weight of distilled water.')
 if(ready||!hasMalates(recipe))return {...recipe,water:grams}
 const unit=prepare({...recipe,water:1},settings)
 return {...recipe,water:grams/unit.startWater}
}
