// Dropwise · AGPL-3.0
import assert from 'node:assert/strict'
import fs from 'node:fs'
import {appVersion,releases,releaseNote,latest,versionName,revisions,pinBody,unpinBody,migrateProfiles,snapshot} from './versions.js'
import {standard,presets,calc,compareDrink,drink,validRecipe,validConstants,defaultWater,config,parseConfig} from './model.js'
import {bottle} from './tests/reference.mjs'
import {readData} from './preferences.js'
import {prepare} from './preparation.js'
import {guide} from './guide.js'

const approx=(x,y)=>assert.ok(Math.abs(x-y)<1e-10*Math.max(1,Math.abs(y)),x+' vs '+y)
const legacy={...standard,revision:'1.5.11-r1'}
const modern={...standard,revision:'1.5.13-r1'}
const auto={...standard,revision:'auto'}
const clone=structuredClone
const custom=clone(presets[8])
custom.parts[26]=.14
const changed={...legacy,adjusted:true,phos:.77,mal:1.75,cit:1.8,silica:245000}
assert.equal(snapshot(auto).revision,latest)
assert.equal(snapshot(standard).revision,latest)
assert.equal(versionName(legacy.revision),'v1.5.11')
for(const revision of ['unknown','constructor','__proto__',null,[]]){
 assert.equal(validConstants({...standard,revision}),false)
 assert.throws(()=>calc(custom,{...standard,revision}))
}
assert.equal(validRecipe({...custom,calculation:auto}),false)
for(const preset of presets){
 const before=config(preset)
 const a=calc(preset,legacy),b=calc(preset,modern)
 assert.deepEqual(a.amounts,b.amounts)
 assert.deepEqual(a.perDrop,b.perDrop)
 for(const rev of [legacy,modern]){
  const trial=clone(preset)
  trial.parts[26]=.125
  const actual=calc(trial,rev),expected=bottle(trial,standard,rev===legacy)
  approx(actual.total,expected.CD10)
  approx(actual.amounts[26],expected.BP10)
  approx(actual.added,expected.CP22)
  assert.equal(actual.list.find(t=>t.i===26).mass,rev===legacy?122.063:212.137)
 }
 assert.equal(config(preset),before)
}
assert.notEqual(calc(custom,legacy).total,calc(custom,modern).total)
const silica=clone(presets[7])
approx(calc(silica,legacy).amounts[28],9.269658214)
silica.parts[28]=1
approx(calc(silica,legacy).amounts[28],4.381013496)

const pin=pinBody('recipe',custom,auto)
assert.equal(pin.calculation.revision,latest)
assert.deepEqual(calc(pin,changed).amounts,calc(custom,auto).amounts)
assert.deepEqual(parseConfig(config(pin)),custom)
assert.deepEqual(unpinBody(pin),custom)
const second=pinBody('recipe',presets[10],changed)
assert.deepEqual(prepare(second,standard).items,prepare(presets[10],changed).items)
const draft={volumes:[300,60],rows:[{recipe:pin,drops:[4,0]},{recipe:second,drops:[1,3]}],water:defaultWater()}
const mix=pinBody('drink',draft,auto)
assert.equal(revisions(mix,standard),'v1.5.13 / v1.5.11')
const migrated=migrateProfiles(readData(JSON.stringify({profiles:[{kind:'drink',body:mix}]})),standard)
assert.deepEqual(migrated.profiles[0].body,mix)
assert.equal(unpinBody(mix).rows[1].recipe.calculation,undefined)
const old=migrateProfiles({settings:{...standard,mal:1.91},profiles:[{kind:'recipe',body:custom},{kind:'drink',body:unpinBody(draft)}]},standard)
assert.equal(old.profiles[1].body.rows[0].recipe.calculation.mal,1.91)
assert.equal(old.profiles[0].body.calculation.revision,'1.5.13-r1')
assert.deepEqual(migrateProfiles({profiles:[{kind:'recipe',body:custom}]},standard).profiles[0].body.calculation,modern)
const base=defaultWater().tap,zeros=defaultWater().known
const doses=mix.rows.map(row=>({batch:calc(row.recipe,changed),drops:row.drops[0]}))
const result=compareDrink(doses,300,base,mix.calculation)
const left=drink([doses[0]],300,base,modern),right=drink([doses[1]],300,zeros,changed)
for(const k of ['gh','kh','elementalCl'])approx(result[k],left[k]+right[k])
for(const k of ['eq','mg','raw'])result[k].forEach((value,i)=>approx(value,left[k][i]+right[k][i]))
assert.deepEqual(compareDrink([doses[0]],300,base,modern),left)

const read=name=>fs.readFileSync(new URL(name,import.meta.url),'utf8')
assert.equal(JSON.parse(read('package.json')).version,appVersion)
const changes='# Dropwise changelog\n\n'+releaseNote+'\n\n'+releases.map(({version,date,title,items})=>
 '## '+(version?'v'+version+' · ':'')+date+' · '+title+'\n\n'+items.map(t=>'- '+t).join('\n')).join('\n\n')+'\n'
if(process.argv.includes('--write'))fs.writeFileSync(new URL('CHANGELOG.md',import.meta.url),changes)
assert.equal(read('CHANGELOG.md'),changes)
assert.ok(guide().includes(releaseNote))
assert.ok(guide().includes('id="changelog"'))
assert.ok(read('index.html').includes('href="#guide/changelog"'))
console.log('Version checks passed for all presets, legacy and current calculations, profile migration, mixed drinks, backups and changelog.')
