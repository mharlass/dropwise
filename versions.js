// Dropwise · AGPL-3.0 · 2026-12-30
// Keep IDs immutable. If a sheet changes without a new version, add another
// revision, keep the old calculation available, and update latest after testing.
export const latest='1.5.13-r1'
export const previousDefault='1.5.13-r1'
export const workbooks=Object.freeze({
 '1.5.13-r1':{version:'1.5.13',metasilicate:212.137,source:'https://docs.google.com/spreadsheets/d/1Qiz5WXyqBfuQq1VjiA-6fQUrcgUPvdt069-fBKrQmDw/edit?usp=sharing'},
 '1.5.11-r1':{version:'1.5.11',metasilicate:122.063,source:'https://docs.google.com/spreadsheets/d/1dU1Dx_KdGDZWtbQS4Q8RnI9QnLpDdtMg11umFWD_FVU/edit?usp=sharing'}
})
export const knownRevision=id=>typeof id==='string'&&Object.hasOwn(workbooks,id)
export const validChoice=id=>id===undefined||id==='auto'||knownRevision(id)
export function resolveRevision(id){
 if(!validChoice(id))throw Error('This spreadsheet revision is unavailable. Update Dropwise before loading this profile.')
 return !id||id==='auto'?latest:id
}
export function versionName(id){
 const key=resolveRevision(id),v=workbooks[key].version
 return 'v'+(Object.values(workbooks).filter(w=>w.version===v).length>1?key:v)
}
export function snapshot({mal,cit,phos,silica,adjusted=false,revision}){
 return {mal,cit,phos,silica,adjusted,revision:resolveRevision(revision)}
}
export const calculationKey=s=>JSON.stringify(snapshot(s))
export function pinBody(kind,body,settings){
 if(kind==='water')return body
 const calculation=snapshot(body.calculation??settings)
 if(kind==='recipe')return {...body,calculation}
 return {...body,calculation,rows:body.rows.map(row=>({...row,recipe:pinBody('recipe',row.recipe,calculation)}))}
}
// Pre-versioning backups carried chemistry only at the top level. A single
// exported profile without it can only be restored with the old defaults.
export function migrateProfiles(pack,defaults){
 const settings={...defaults,...pack.settings,revision:previousDefault}
 for(const p of pack.profiles)p.body=pinBody(p.kind,p.body,settings)
 if(pack.currentId&&pack.current&&pack.original){
  pack.current=pinBody('recipe',pack.current,settings)
  pack.original=pinBody('recipe',pack.original,settings)
 }
 if(pack.mixId&&pack.mixer)pack.mixer=pinBody('drink',pack.mixer,settings)
 return pack
}
export function unpinBody(body){
 const {calculation,...draft}=body
 if(draft.rows)draft.rows=draft.rows.map(row=>({...row,recipe:unpinBody(row.recipe)}))
 return draft
}
export function revisions(body,defaults){
 const fallback=body.calculation??defaults
 const recipes=body.rows?.length?body.rows.map(row=>row.recipe):[body]
 return [...new Set(recipes.map(r=>versionName((r.calculation??fallback).revision)))].join(' / ')
}

export const releaseNote='Dropwise version numbers track app updates. They don’t change the spreadsheet’s formulas or recipes.'
export const releases=[
 {version:'1.0.0',date:'30 December 2026',title:'Spreadsheet settings and saved calculations',items:[
  'The credit banner shows which spreadsheet version is in use. Choose a default under Settings → Calculations.',
  'Saved concentrates and drink comparisons keep their spreadsheet version, chemistry settings and ion estimates when you change defaults or move profiles between devices.',
  'The Guide now includes this changelog. This is the first numbered Dropwise release.'
 ]},
 {date:'27 December 2026',title:'Carbonates and malates',items:[
  'The weighing list identifies dry carbonate powders and reminds you to shake the suspension.',
  'Choose in-bottle preparation or ready-made malates. The mixing guide accounts for water formed and carbon dioxide released during preparation.'
 ]},
 {date:'26 December 2026',title:'Recipe picker and credits',items:[
  'Added illustrated dropper bottles, recipe pairings and a shortcut to Collin Arneson’s original spreadsheets and tasting notes.'
 ]},
 {date:'25 December 2026',title:'First public release',items:[
  'Launched the concentrate calculator with 16 presets, dropper calibration, guided weighing, a mineral inventory, a two-drink mixer and local profiles.'
 ]}
]
export const appVersion=releases[0].version
