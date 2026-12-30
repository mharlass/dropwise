// Dropwise • AGPL-3.0 • Updated 2026-12-30. Adapted from Collin Arneson's v1.5.13 © 2025
import {standard,ions,symbols,waterIons,defaultWater,compounds,fieldNames,ratioText as ratio,doseWeight,alternatives,switchForm,positive,nonnegative,sum,keyName,validName,validConstants,validRecipe,parseConfig,config,presets,calc,validWater,baseWater,drink,compareDrink,validPin} from './model.js?v=20261230a'
import {latest,versionName,workbooks,appVersion,revisions,pinBody,unpinBody,migrateProfiles,calculationKey} from './versions.js?v=20261230a'
import {icon,gem,waves} from './art.js'
import {readData,validPrefs,customRecipe,defaultPrefs} from './preferences.js?v=20261230a'
import {guide} from './guide.js?v=20261230a'
import {acid,materials,routes,required,prepare,hasMalates,withPouredWater} from './preparation.js?v=20261230a'
import {identity,flask,animateFlask} from './flasks.js?v=20261226e'

const $=s=>document.querySelector(s)
const main=$('#main'), dlg=$('#modal'), copy=x=>JSON.parse(JSON.stringify(x))
const safe=t=>String(t??'').replace(/[&<>"']/g,k=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[k]))
const fmt=(n,d=3,pad=false)=>!Number.isFinite(n)?'—':Math.abs(n)>1e8||Math.abs(n)>0&&Math.abs(n)<.5*10**(-d)?n.toExponential(2):n.toLocaleString('en-US',{maximumFractionDigits:d,minimumFractionDigits:pad?d:0,useGrouping:false})
const number=t=>String(t).trim().match(/^(?:\d+[.,]?\d*|[.,]\d+)(?:[eE][-+]?\d+)?$/)?Number(t.replace(',','.')):NaN
const weight=(n,u=data.unit)=>u==='mg'?fmt(n*1000,3)+' mg':fmt(n,data.prefs.digits,true)+' g'
const mass=n=>positive(n)&&n<10**(1-data.prefs.digits)?fmt(n*1000,5)+' mg':weight(n)
const grams=n=>fmt(n,data.prefs.digits)+' g'
const additions=b=>b.list.some(c=>c.purity<1)?(b.list.every(c=>c.purity<1)?'stock solution':'minerals &amp; stocks'):'minerals'

const notice=msg=>`<div class="notice">${icon('warn',18)}<div>${safe(msg)}</div></div>`
const btn=(action,body,cls='',attrs='')=>`<button type="button" class="${cls}" data-action="${action}" ${attrs}>${body}</button>`
const ib=(act,sym,title,cls='')=>btn(act,icon(sym,18),'icon-btn '+cls,`title="${safe(title)}" aria-label="${safe(title)}"`)
const heading=(ic,title,end='')=>`<div class="line"><h2>${icon(ic,22)}${title}</h2>${end}</div>`
const sectionTitle=(title,end='')=>`<div class="page-top"><h1>${title}</h1>${end?`<div class="actions">${end}</div>`:''}</div>`
const field=(label,key,value,unit='',attrs='')=>`<label class="field"><span>${label}</span><span class="input"><input type="text" inputmode="decimal" autocomplete="off" spellcheck="false" aria-label="${label}" data-key="${key}" value="${safe(value==null||Number.isNaN(value)?'':value)}" ${attrs}><span>${unit}</span></span></label>`
const search=(title='Search')=>`<div class="search">${icon('search',18)}<input placeholder="${title}" aria-label="${title}" autocomplete="off" type="search" data-search></div>`
const labelMineral=(m,badge='')=>`<span class="item-info"><b>${m.name}</b><small>${m.formula}${badge}</small></span>`
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,10)
const modeName={pure:'Distilled water',known:'Known minerals',ro:'Reverse osmosis'}
const groups={recipe:'Concentrate',drink:'Drink comparison',water:'Base water'}
const selections=(opts,current,act)=>`<div class="seg">${opts.map(([a,b])=>btn(act+':'+a,b,a===current?'selected':'',`aria-pressed="${a===current}"`)).join('')}</div>`
const supplyList=r=>required(r,data.prefs.readyMalates)
const supplyLabel=c=>c.i===acid.i?c.name:c.formula
const missing=r=>!data.shelf?[]:supplyList(r).filter(c=>!data.shelf.includes(c.i))
const plan=r=>prepare(r,data.settings,data.prefs.readyMalates)
function displayedWater(r){
 if(data.prefs.readyMalates||!hasMalates(r))return r.water
 try{return plan(r).startWater}catch{return NaN}
}
function waterNote(b){
 return b.reaction?'<p class="reaction-water">The reaction forms '+grams(b.formed)+' of water. The amount to pour already accounts for it.</p>':''
}
const appearance=matchMedia('(prefers-color-scheme: dark)')
function syncTheme(){
 const dark=data.prefs.theme==='system'?appearance.matches:data.prefs.theme==='dark'
 document.documentElement.dataset.theme=dark?'dark':'light'
 $('meta[name=theme-color]').content=dark?'#0a1323':'#f4f7fd'
 return dark
}
appearance.addEventListener('change',()=>{if(data.prefs.theme==='system')header()})
const exampleDIY=()=>({volumes:[300,300],rows:[8,10].map((i,j)=>({recipe:copy(presets[i]),drops:j?[0,6]:[6,0]})),water:defaultWater()})
const makeMixer=()=>({volumes:[60,60],rows:[0,6,7].map((i,j)=>({recipe:copy(presets[i]),drops:[[6,5],[0,1],[1,0]][j]})),water:defaultWater()})
const fresh=()=>({current:copy(presets[8]),original:copy(presets[8]),prefs:copy(defaultPrefs),shelf:null,mixer:exampleDIY(),settings:copy(standard),profiles:[],unit:'g',currentId:null,mixId:null})
let data=fresh(), page='',modalType='',editor=null,checked=new Set(),tab='all',unitView='raw',step=0,toastTimer,workingWater,workingSettings,workingPrefs,calibration={drops:50,g:2.961},pendingSave,lastFocus
const storeKey='dropwise-v1'
function validMixer(m){
 return m&&validPin(m.calculation)&&validWater(m.water)&&Array.isArray(m.volumes)&&m.volumes.length===2&&m.volumes.every(positive)&&Array.isArray(m.rows)&&m.rows.every(x=>x&&validRecipe(x.recipe)&&Array.isArray(x.drops)&&x.drops.length===2&&x.drops.every(nonnegative))
}
function validProfile(p){
 return p&&typeof p.id==='string'&&/^[a-z0-9]+$/i.test(p.id)&&validName(p.name)&&typeof p.notes==='string'&&typeof p.date==='string'&&
 (p.kind==='recipe'?validRecipe(p.body):p.kind==='drink'?validMixer(p.body):p.kind==='water'?validWater(p.body):false)
}
function validShelf(s){return s===null||Array.isArray(s)&&s.every(i=>Number.isInteger(i)&&i>=0&&i<materials.length)}
function goodData(d){
 return d&&validPrefs(d.prefs)&&validRecipe(d.current)&&validRecipe(d.original)&&validConstants(d.settings)&&validMixer(d.mixer)&&validShelf(d.shelf)&&Array.isArray(d.profiles)&&d.profiles.every(validProfile)&&['g','mg'].includes(d.unit)
}
function storageWarning(){
 $('#storage').hidden=false
 $('#storage').textContent='Local storage is unavailable or full. Export your profiles before closing this page.'
}
let storageReadOnly=false
try{
 const saved=localStorage.getItem(storeKey)
 if(saved){
  const loaded=readData(saved)
  loaded.prefs??=copy(defaultPrefs)
  if(!goodData(loaded))throw Error('Unsupported saved data')
  data=migrateProfiles(loaded,standard)
 }
}catch{
 // A cached build might not recognize a newer spreadsheet revision.
 // Never replace a collection we couldn't read with an empty one.
 storageReadOnly=true
 $('#storage').hidden=false
 $('#storage').textContent='Dropwise couldn’t load your browser data. Your saved profiles are untouched. Refresh to check for updates. Export any new profiles before closing this tab.'
}
const validSample=q=>q&&positive(q.volume)&&nonnegative(q.drops)
if(!validSample(data.sample))data.sample={volume:data.current.volume,drops:1}
if(!data.bottle||typeof data.bottle!=='object'||Array.isArray(data.bottle))data.bottle={}
let lastValid = copy(data)
function persist(){
 if(storageReadOnly)return false
 try{
  // A partially typed number on one screen must not prevent saves on another.
  const snapshot={...data}
  if(!validSample(snapshot.sample))snapshot.sample=lastValid.sample
  if(!validRecipe(snapshot.current))snapshot.current=lastValid.current
  if(!validMixer(snapshot.mixer))snapshot.mixer=lastValid.mixer
  if(!goodData(snapshot))return false
  lastValid=copy(snapshot)
  localStorage.setItem(storeKey,JSON.stringify(snapshot))
  return true
 }catch{storageWarning();return false}
}
function toast(msg){
 const t=$('#toast')
 t.textContent=msg;t.classList.add('show');clearTimeout(toastTimer)
 toastTimer=setTimeout(()=>t.classList.remove('show'),2800)
}
function popup(kind,title,html,wide=false){
 if(!dlg.open)lastFocus=document.activeElement
 modalType=kind;dlg.className=wide?'wide':''
 dlg.innerHTML=`<div class="dialog-head"><h2 id="modal-heading">${title}</h2>${ib('close','close','Close dialog')}</div><div class="dialog-body">${html}</div>`
 if(!dlg.open)dlg.showModal()
 document.body.classList.add('overlay')
 dlg.scrollTop=0
}
function close(){dlg.close();document.body.classList.remove('overlay');modalType='';lastFocus?.focus?.({preventScroll:true})}
dlg.addEventListener('cancel',e=>{e.preventDefault();close()})
dlg.addEventListener('click',e=>{if(e.target===dlg){const b=dlg.getBoundingClientRect();if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)close()}})
function showError(msg){
 const el=dlg.open?$('#form-error'):null
 if(el){el.innerHTML=notice(msg);el.scrollIntoView({block:'nearest'})}
 else toast(msg)
}
const formEnd=(caption,action,ic='check',left='')=>`<div id="form-error" role="alert"></div><div class="dialog-end">${left || btn('close','Cancel','btn secondary')}${btn(action,(ic?icon(ic,17):'')+caption,'btn primary')}</div>`
async function copyText(str,msg='Copied'){
 try{await navigator.clipboard.writeText(str);toast(msg)}
 catch{popup('clipboard','Copy text',`<textarea readonly rows="8">${safe(str)}</textarea>`+formEnd('Done','close'));dlg.querySelector('textarea').select()}
}
function download(file,str){
 const url=URL.createObjectURL(new Blob([str],{type:'application/json'}))
 const a=document.createElement('a');a.href=url;a.download=file;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),2000)
}
const nav=[['calculator','calculator','Calculator'],['mixer','cup','Drink mixer'],['profiles','folder','Profiles'],['guide','book','Guide']]
const activeSettings=r=>r.calculation??data.settings
function banner(){
 const body=page==='mixer'?data.mixer:page==='calculator'?data.current:{}
 $('#sheet-version').textContent='Spreadsheet '+revisions(body,data.settings)
 $('#app-version').textContent='Dropwise v'+appVersion
}
function header(){
 banner()
 const dark=syncTheme()
 $('#header').innerHTML=`<div class="topbar"><a class="brand" href="#calculator"><img src="drop.svg" alt="" width="39" height="41">Dropwise</a>
 <nav>${nav.map(([key,sym,title])=>`<a href="#${key}" ${page===key?'aria-current="page"':''}>${icon(sym,19)}${title}</a>`).join('')}</nav>
 <div class="actions"><a class="shelf-btn${page==='minerals'?' active':''}" href="#minerals" aria-label="My minerals">${icon('box',19)}<span>My minerals</span></a>${ib('theme',dark?'sun':'moon',dark?'Switch to light mode':'Switch to dark mode','theme-toggle')}${ib('settings','settings','Settings','settings')}</div></div>`
}
function goto(to){
 if(dlg.open)close()
 if(location.hash==='#'+to)render(true);else location.hash=to
}
function jumpToGuide(id){
 const section=document.getElementById(id)
 section?.scrollIntoView({block:'start'})
 section?.querySelector('h2[tabindex="-1"]')?.focus({preventScroll:true})
}
function render(scroll=false){
 if(dlg.open)close()
 if(!validRecipe(data.current))data.current=copy(lastValid.current)
 if(!validSample(data.sample))data.sample=copy(lastValid.sample)
 if(!validMixer(data.mixer))data.mixer=copy(lastValid.mixer)
 page=location.hash.slice(1).split('/')[0]||'calculator'
 if(!['calculator','mixer','profiles','guide','minerals'].includes(page))page='calculator'
 header()
 const name=nav.find(x=>x[0]===page)?.[2]||'My minerals'
 document.title=name+' · Dropwise'
 if(page==='calculator')calculator()
 if(page==='mixer')mixer()
 if(page==='profiles')profiles()
 if(page==='minerals')shelf()
 if(page==='guide')main.innerHTML=guide()
 if(scroll){window.scrollTo(0,0);if(page==='guide')jumpToGuide(location.hash.split('/')[1])}
}
window.addEventListener('hashchange',()=>render(true))
const saveButton=(kind='recipe')=>btn('save:'+kind,icon('save',18)+'Save profile','btn primary')
const importBtn=()=>btn('import',icon('upload',18)+'Import','btn secondary')
const blockTitle=(n,title,actions='')=>`<div class="line block-title"><h2><span class="step-index">${n}</span>${title}</h2><div class="actions">${actions}</div></div>`
const tasteLine=info=>`<div class="flavor">${info.taste}</div><div class="pairing">${icon('cup',17)}<span>${info.index<0?info.pair:'Best for '+info.pair[0].toLowerCase()+info.pair.slice(1)}</span></div>`
function calculator(){
 banner()
 if(!validSample(data.sample))data.sample=copy(lastValid.sample)
 const r=data.current,f=identity(r)
 main.innerHTML=sectionTitle('Concentrate calculator',importBtn()+saveButton())+`
 <div class="workspace">
  <article class="card panel bottle-panel">
   ${blockTitle(1,'Bottle',btn('calibrate',icon('pipette',17)+'Calibrate','text-btn')+btn('reset',icon('reset',16)+'Reset','text-btn muted','title="Restore the original recipe and bottle settings"'))}
   <div class="fields">
    ${field('Distilled water','r.water',fmt(displayedWater(r),data.prefs.digits),'g')}
    <div class="field"><span>Finished mix</span>
     ${btn('resize','<span id="finished"></span> '+icon('edit',16),'input resize','aria-label="Set finished weight" aria-haspopup="dialog"')}
    </div>
    ${field('Nominal drop','r.nominal',fmt(r.nominal,8),'g/drop')}${field('Measured drop','r.measured',fmt(r.measured,8),'g/drop')}
   </div>
   <div id="reaction-water"></div>
   <div class="bottle-tools">
    <a class="explainer" href="#guide/bottle">${icon('info',15)}Why two weights?</a>
    ${btn('set-ppm',icon('sliders',16)+'Bottle strength','text-btn','aria-haspopup="dialog"')}
   </div>
  </article>
  <article class="card panel recipe-panel" data-flavor="${f.kind}">
   <div class="recipe-waves" aria-hidden="true">${waves()}</div>
   <div class="recipe-details">
    ${blockTitle(2,'Recipe',`<span class="recipe-edition">${f.group}</span>`)}
    ${btn('pick',`<b>${safe(r.name)}</b>${icon('down',21)}`,'hero-select','aria-haspopup="dialog" title="Choose a recipe"')}
    ${tasteLine(f)}
   </div>
   ${flask(f)}
   <div class="finished-card" aria-live="polite">
    <span>Finished concentrate</span>
    <div id="totals"></div>
   </div>
   <div class="recipe-actions">
    ${btn('edit',icon('edit',16)+'Edit recipe','hero-link','aria-label="Edit recipe and minerals"')}
    ${btn('new',icon('plus',17)+'New recipe','hero-link')}
    ${btn('copy-config',icon('copy',16)+'Recipe code','hero-link')}
   </div>
  </article>
  <article class="card panel weight-panel" id="weigh-out">
   ${blockTitle(3,'Mineral weights',selections([['g','g'],['mg','mg']],data.unit,'unit')+ib('copy-list','copy','Copy weights'))}
   ${hasMalates(r)?malateToggle():''}
   ${data.shelf?`<div class="inventory-line"><a href="#minerals">${missing(r).length?'Missing '+missing(r).map(supplyLabel).join(', '):icon('check',16)+'All ingredients on hand'}</a></div>`:''}
   <div id="output"></div>
  </article>
  <article class="card panel impact-panel">
   ${blockTitle(4,'Drink impact',btn('water',icon('water',17)+modeName[data.mixer.water.mode]+icon('down',15),'text-btn water-choice','aria-label="Choose base water for drinks"'))}
   <div class="impact-row">
    <div class="fields drink-fields">
     ${field('Drink volume','sample.volume',data.sample.volume,'mL')}
     <div class="field"><span>Drops</span><div class="stepper">
      ${ib('sample-minus','minus','Subtract a drop')}<input type="text" inputmode="decimal" autocomplete="off" aria-label="Drops" value="${data.sample.drops}" data-key="sample.drops">${ib('sample-plus','plus','Add a drop')}
     </div></div>
    </div>
    <div id="impact-metrics" aria-live="polite"></div>
   </div>
   <div id="insights"></div>
  </article>
 </div>`
 updateBatch()
}
const suspensionText='Weigh carbonate powders dry. They form a suspension in the bottle. Shake before each dose.'
const mgPurity='Use pure, anhydrous MgCO₃. Basic or hydrated magnesium carbonate needs a different calculation.'
function openBottle(b){
 const bases=b.reagents.slice(1)
 const what=bases.length===1?'the '+bases[0].name.toLowerCase():'each remaining powder in this step'
 return 'Dissolve the malic acid in the water. Weigh '+what+' separately and add it slowly in small portions. Leave room for fizzing.'+(bases.some(c=>c.i===22)?' '+mgPurity:'')
}
const waitForGas='Let all fizzing stop before adding other ingredients or fitting the dropper.'
const malateChoices=[['bottle','In bottle'],['salts','Ready-made']]
const malateToggle=()=>`<div class="malate-toggle" role="group" aria-label="Malate preparation">
 <b>Malates</b>${selections(malateChoices,data.prefs.readyMalates?'salts':'bottle','malate-mode')}
 <a href="#guide/malates">${icon('info',15)} How it works</a></div>`
const dryLabel=c=>c.powder?'Dry powder':c.slurry?'Slurry':''
const powderNote=b=>b.suspends?`<p class="powder-note">${icon('reset',16)}<span>${suspensionText}</span></p>`:''
const itemAmount=c=>c.i===-1?grams(c.g):mass(c.g)
function itemRow(c){
 const done=checked.has(c.stepId), isMissing=c.i>=0&&data.shelf&&!data.shelf.includes(c.i)
 const badge=dryLabel(c)||(c.over?'Limit':c.purity<1?'Stock':'')
 const tag=(badge?`<span class="badge${c.over&&!c.slurry?' amber':''}">${badge}</span>`:'')+(isMissing?'<span class="badge amber">Missing</span>':'')
 return btn('check:'+c.stepId,`${gem(c.i,c.color)}${labelMineral(c,`<span class="small-tag">${tag}</span>`)}<span class="big-tag">${tag}</span><span class="amount">${itemAmount(c)}</span><span class="tick">${icon('check',15)}</span>`,`ingredient${done?' done':''}`,`role="checkbox" aria-checked="${done}"`)
}
const ingredients=rows=>`<div class="ingredients" style="--row-count:${Math.ceil(rows.length/2)}">${rows.map(itemRow).join('')}</div>`
function reactionNotes(b){
 return `<details class="reaction-math"><summary>Water and CO₂ balance ${icon('down',16)}</summary>
  <p>${grams(b.startWater)} poured + ${grams(b.formed)} formed = ${grams(b.startWater+b.formed)} of recipe water. The target allows for ${grams(b.co2)} of CO₂ to escape.</p>
  <p>After venting, the mix should weigh <b>${weight(b.total-sum(b.rest.map(c=>c.g)),'g')}</b>${b.rest.length?' before you add the remaining ingredients':''}. The reaction supplies ${b.products.map(c=>mass(c.g)+' of '+c.name.toLowerCase()).join(' and ')}. Do not add the malate again.</p>
 </details>`
}
function weighingList(b){
 if(!b.reaction)return ingredients(b.items)+powderNote(b)
 const first=b.items.slice(0,1+b.reagents.length)
 return `<div class="malate-stage">
  <h3>${icon('pipette',18)} Make ${b.products.length===1?b.products[0].name.toLowerCase():'the malates'}</h3>
  <p><b>Keep the bottle open.</b> ${openBottle(b)}</p>
  ${ingredients(first)}
  ${reactionNotes(b)}
 </div>
 <p class="vent-line">${icon('info',17)}<span>CO₂ escapes during mixing. ${waitForGas}</span></p>
 ${b.rest.length?`<h3 class="rest-title">Add after fizzing stops</h3>${ingredients(b.rest)}`:''}${powderNote(b)}`
}
function updateBatch(){
 const r=data.current
 let b
 try{b=plan(r)}
 catch(e){
  $('#reaction-water').innerHTML=''
  $('#output').innerHTML=notice(e.message)
  $('#finished').textContent='—'
  $('[data-action="resize"]').disabled=true
  $('#totals').textContent='Check bottle settings'
  $('#impact-metrics').textContent='Check bottle settings'
  $('#insights').innerHTML='';return
 }
 $('#reaction-water').innerHTML=waterNote(b)
 const list=b.items
 const over=b.list.filter(c=>c.over&&!c.slurry)
 $('#finished').textContent=weight(b.total,'g')
 $('[data-action="resize"]').disabled=false
 $('#totals').innerHTML=`<strong>${fmt(b.total,data.prefs.digits,true)} <em>g</em></strong>
   <div class="mass-parts"><span>${grams(b.startWater)} water</span><span>+ ${weight(b.weighed,'g')} ${b.reaction?'ingredients':additions(b)}</span>${b.reaction?`<span>− ${weight(b.co2,'g')} CO₂</span>`:''}</div>`
 const keep=$('#solubility details')?.open,showBalance=$('.reaction-math')?.open
 $('#output').innerHTML=`
  ${weighingList(b)}
  ${over.length?notice('Above the solubility limit for '+over.map(c=>c.formula).join(', ')+'. Check the values below.'):''}
  <div class="weight-actions">
   ${btn(checked.size===list.length?'clear-steps':'weigh',checked.size===list.length?icon('check',18)+'Batch complete · Reset':icon('scale',18)+(checked.size?`Continue mixing (${checked.size}/${list.length})`:'Start mixing'),'btn primary')}
   <span class="weigh-count">${checked.size} of ${list.length} weighed</span>
   <div id="solubility">
    ${detail('Solubility',`<div class="table-wrap"><table><thead><tr><th>Mineral</th><th>Dry g/L</th><th>Limit g/L</th><th>Status</th></tr></thead><tbody>${b.list.map(c=>`<tr><th>${c.formula}</th><td>${fmt(c.gpl,4)}</td><td>${c.limit??'—'}</td><td class="${c.over&&!c.slurry?'warning':''}">${c.limit==null?'No limit listed':c.over?(c.slurry?'Suspension expected':'Above limit'):'Within limit'}</td></tr>`).join('')}</tbody></table></div><p class="caption">Per liter of recipe water. Dry and stock forms count together.${b.reaction?' This table shows the malates after reaction. The base used to make them is already accounted for.':''}</p>`,over.length?`<span class="badge amber">${over.length} above limit</span>`:'')}
   </div>
  </div>`
 if(keep)$('#solubility details').open=true
 if(showBalance&&$('.reaction-math'))$('.reaction-math').open=true
 updateImpact(b)
}
// The recipe's volume and target define its concentration. Only sample.volume
// controls dilution in the drink preview. This never updates the weighing list.
function updateImpact(batch){
 const {volume,drops}=data.sample,r=data.current,s=activeSettings(r)
 const output=$('#impact-metrics'),insights=$('#insights')
 let b,a,base,increment
 try{
  b=batch||calc(r,data.settings)
  if(!validSample(data.sample))throw Error('Use a positive volume and zero or more drops.')
  base=baseWater(data.mixer.water)
  a=drink([{batch:b,drops}],volume,base.water,s)
  increment=drink([{batch:b,drops}],volume,ions.map(()=>0),s)
 }catch(e){output.innerHTML=notice(e.message);insights.innerHTML='';return}
 const kept=insights.querySelector('details')?.open
 const perUnit=r.target*r.volume/volume*b.correction
 const metric=(t,n,s)=>`<div><span>${t}</span><strong>${fmt(n,2)} <small>${s}</small></strong></div>`
 output.innerHTML=metric('Hardness · GH',a.gh,'ppm')+metric('Alkalinity · KH',a.kh,'ppm')
 const dose=doseWeight(r,drops)
 insights.innerHTML=`
 <div class="impact-foot"><div><b>${fmt(dose,6)} g concentrate</b> in ${fmt(volume,5)} mL
 <small>GH and KH include base water · ppm as CaCO₃${s.adjusted?' · Adjusted':''} · <a href="#guide/cups">How dilution works</a></small></div>
 ${btn('use',icon('cup',17)+'Send to mixer','btn mix-btn')}</div>
 ${a.raw[7]>50?notice('Estimated nitrate exceeds 50 mg/L. Check your base water, stock strength and dose.'):''}
 ${detail('Ion breakdown',`<p class="caption">This dose adds ${fmt(increment.gh,4)} ppm GH and ${fmt(increment.kh,4)} ppm KH as CaCO₃. The totals include the base water.</p>
 <div class="table-wrap"><table><thead><tr><th>Ion</th><th>Ratio</th><th>mg/drop</th><th>mg added</th><th>Total ppm</th><th>As CaCO₃</th></tr></thead><tbody>
 ${['GH','KH'].map((l,i)=>`<tr><th>${l}</th><td>${fmt(b.sums[i],5)}</td><td>—</td><td>—</td><td>—</td><td>${fmt(i?a.kh:a.gh,4)}</td></tr>`).join('')}
 ${ionRows([a.raw,b.perDrop],(l,i)=>`<tr><th>${symbols[i]}</th><td>${fmt(b.units[i],6)}</td><td>${fmt(b.perDrop[i],6)}</td><td>${fmt(a.mg[i],6)}</td><td>${fmt(a.raw[i],5)}</td><td>${fmt(a.eq[i],5)}</td></tr>`)}
 </tbody></table></div>${ionNote(a)}
 <p class="caption">One measured drop in ${fmt(volume,5)} mL delivers ${fmt(perUnit,5)} ppm per ratio unit as CaCO₃. A nominal drop delivers ${fmt(b.concentration*r.nominal/volume,5)} ppm per unit. Measured mass is ${fmt(b.correction*100,3)}% of nominal.</p>
 <p class="caption">Unit concentration ${fmt(b.concentration,4)} ppm as CaCO₃ · Other ratio sum ${fmt(b.sums[2],6)} · ${fmt(b.dropMol*1e6,5)} µmol/drop nominal · ${fmt(b.batchMol*1000,5)} mmol/batch</p>`)}
 `
 if(kept)insights.querySelector('details').open=true
}
function detail(title,body,extra=''){return `<details><summary>${title}${extra}${icon('down',18)}</summary><div class="detail-body">${body}</div></details>`}
function ionNote(a,b){
 const two=!!b;b??=a
 const cl=a.raw[4]||b.raw[4],cit=a.raw[10]||b.raw[10],mal=a.raw[9]||b.raw[9]
 if(two&&mixedSettings(data.mixer))return '<p class="caption model-note">Each concentrate uses its own saved calculation settings. <a href="#guide/versions">How versions work</a></p>'
 if(activeSettings(two?data.mixer:data.current).adjusted)return `<p class="caption model-note">Adjusted ion estimates · <a href="#guide/math">Calculation notes</a></p>`
 if(!cl&&!cit&&!mal)return ''
 const affected=[cl?'chloride':'',cit?'citrate metals':'',mal?'malate':''].filter(Boolean).join(', ')
 return `<p class="caption model-note">Workbook values for ${affected}. ${cl?`Adjusted Cl⁻ is <b>${fmt(a.elementalCl,4)}</b>${two?` and <b>${fmt(b.elementalCl,4)} ppm</b>, respectively`:' ppm'}. `:''}${btn('settings','Ion settings','text-btn')} · <a href="#guide/math">Why they differ</a></p>`
}
const ionRows=(values,fn)=>ions.map((l,i)=>data.prefs.compact&&values.every(x=>x[i]===0)?'':fn(l,i)).join('')

// Recipe library and shelf
function choices(){
 const saved=data.profiles.filter(p=>p.kind==='recipe').map(p=>({r:p.body,id:p.id,tag:'Saved',set:'my'}))
 const set=(first,count,tag,set)=>presets.slice(first,first+count).map(r=>({r,tag,set}))
 return [...(page==='mixer'&&validRecipe(data.current)?[{r:data.current,tag:'In calculator',set:'my'}]:[]),...saved,
  ...set(8,4,'Round 2 DIY','diy'),...set(0,8,'Original','original'),...set(12,4,'Anhydrous','anhydrous')]
}
const recipeTags=r=>supplyList(r).map(c=>`<span class="tag${data.shelf&&!data.shelf.includes(c.i)?' missing':''}">${supplyLabel(c)}${data.shelf&&!data.shelf.includes(c.i)?' · missing':''}</span>`).join('')
const keywords=c=>[c.key,c.name,c.detail,c.formula].join(' ')
const recipeKeywords=r=>keyName(r.name+' '+identity(r).taste+' '+identity(r).pair+' '+[...supplyList(r),...compounds.filter(c=>r.parts[c.i])].map(keywords).join(' '))
function picker(){
 const options=choices()
 popup('pick',page==='mixer'?'Add a concentrate':'Choose a recipe',`
 <div class="filterrow">${search('Search recipes or minerals')}${page!=='mixer'?btn('new',icon('plus',17)+'New recipe','btn secondary'):''}</div>
 <div class="collections">${selections([['all','All'],['diy','Round 2 DIY'],['original','Original'],['anhydrous','Anhydrous'],...(options.some(p=>p.id)?[['my','Mine']]:[])],'all','collection')}</div>
 ${data.shelf?`<label class="checkline"><input type="checkbox" id="available"> Only recipes I can make</label>`:`<a class="inventory-link" href="#minerals">${icon('box',16)}Set up my minerals</a>`}
 ${page==='calculator'&&Object.keys(data.bottle).length?'<p class="hint">Your edited bottle settings carry over to presets. Reset restores the selected recipe’s defaults.</p>':''}
 <div id="form-error" role="alert"></div>
 <div class="options recipe-options">${options.map(({r,tag,set},i)=>{
  const info=identity(r)
  return `<div class="pick-option" data-set="${set}" data-flavor="${info.kind}" data-filter="${safe(recipeKeywords(r)+keyName(tag))}" data-missing="${missing(r).length}">
    ${info.kind!=='dropwise'?flask(info,true):''}
    <button class="choice" data-action="choose:${i}" data-set="${set}">
     <span class="line"><strong>${safe(r.name)}</strong><span class="sub">${tag} ${icon('right',16)}</span></span>
     ${info.kind!=='dropwise'?`<span class="taste-preview">${info.taste} · ${info.pair}</span>`:''}
     <span class="tags">${recipeTags(r)}</span>
    </button>
  </div>`}).join('')}</div>
 <p class="caption no-results" hidden>No matches. Check the filter or search a different mineral.</p>`,true)
}
function selectRecipe(r,id=null,keep=false){
 let next=r
 if(keep){
  try{next=withBottle(r);calc(next,data.settings)}catch(e){return showError('Check the bottle strength or reset it before switching recipes.')}
 }else data.bottle={}
 data.current=copy(next);data.original=copy(r);data.currentId=id;checked.clear();persist()
 if(page==='calculator'){if(dlg.open)close();calculator()}else goto('calculator')
}
function editingMaterial(i){
 const c=materials[i],route=routes.get(i)
 if(!route||data.prefs.readyMalates)return c
 const base=materials[route.base]
 return {...c,detail:'Malic acid + '+base.name.toLowerCase(),formula:c.formula,base}
}
function editorRows(){
 let ids=editor.order
 return ids.length?ids.map(i=>{const c=editingMaterial(i)
 return `<div class="part">${gem(i,c.color)}${labelMineral(c,c.base?'<br>'+c.detail:c.powder?' · Dry powder':'')}<span class="input"><input type="text" inputmode="decimal" data-key="part.${i}" aria-label="${safe(c.formula)} ratio" value="${safe(editor.recipe.parts[i])}"></span>${ib('remove-part:'+i,'close','Remove '+c.name)}</div>`}).join(''):'<p class="caption">Add the first mineral to your recipe.</p>'
}
function editRecipe(startNew=false){
 const r=copy(startNew?customRecipe(data.prefs):data.current)
 editor={recipe:r,order:compounds.filter(c=>r.parts[c.i]).map(c=>c.i),startNew}
 editPopup()
}
function editPopup(){
 popup('edit',editor.startNew?'New recipe':'Edit recipe',`
 <label class="field"><span>Recipe name</span><span class="input"><input id="recipe-name" maxlength="100" placeholder="My concentrate" autocomplete="off" value="${safe(editor.recipe.name)}"></span></label>
 <div class="part-head"><h3>Minerals</h3><span>Ratio</span></div>
 <div id="parts">${editorRows()}</div>
 <p class="caption" id="malate-form-hint" ${editor.order.some(i=>routes.has(i))&&!data.prefs.readyMalates?'':'hidden'}>Set the ratio for the finished malate. The weighing list calculates the acid and base automatically. Add a separate base only if you want some left over.</p>
 <div class="line add-row">${btn('add-part',icon('plus',17)+'Add mineral','text-btn')}${editor.order.some(i=>i in alternatives)?btn('swaps','Swap form','text-btn'):'<a href="#guide/ratios">How ratios work</a>'}</div>
 ${editor.swapped?'<div class="well">Use <b>'+grams(displayedWater(editor.recipe))+'</b> of distilled water. This offsets the change in ingredient weight.</div>':''}
 ${formEnd(editor.startNew?'Create recipe':'Apply changes','apply-recipe')}`,true)
}
function swapForms(){
 const r=editor.recipe
 if(!r.name.trim()||!validName(r.name))return showError('Name your recipe first.')
 if(editor.order.some(n=>!positive(r.parts[n])))return showError('Use positive ratios or remove unused minerals first.')
 const options=editor.order.filter(n=>n in alternatives).map(i=>{
  const j=alternatives[i]
  const title=`${compounds[i].formula} → ${compounds[j].formula}`
  try{
   const {next,before,after}=switchForm(r,i,data.settings)
   const beforeWater=plan(r).startWater, afterWater=plan(next).startWater
   return `<button type="button" class="choice" data-action="swap-form:${i}">
    <span class="line"><strong>${title}</strong>${icon('right',16)}</span>
    <span class="sub">${mass(before.amounts[i])}${r.parts[j]?' + '+mass(before.amounts[j]):''} → <b>${mass(after.amounts[j])}</b> · Water ${fmt(beforeWater,5)} → <b>${fmt(afterWater,5)} g</b></span></button>`
  }catch(error){return `<div class="choice"><strong>${title}</strong>${notice(error.message)}</div>`}
 })
 popup('swaps','Swap mineral form',`<p>A stock solution or hydrated salt already contains water. Dropwise adjusts the distilled water to keep the finished weight and dose the same. Weights include any existing amount of the new form.</p><div class="options">${options.join('')}</div>
 <div class="dialog-end">${btn('back-edit','Back to recipe','btn secondary')}</div>`,true)
}
function performSwap(i){
 const j=alternatives[i]
 const {next}=switchForm(editor.recipe,i,data.settings)
 editor.order=[...new Set(editor.order.map(k=>k===i?j:k))]
 editor.recipe=next
 editor.swapped=true
 editPopup()
}
function mineralOptions(){
 const available=compounds.filter(c=>!editor.order.includes(c.i)).map(c=>editingMaterial(c.i))
 popup('minerals','Add a mineral',`${search('Search minerals')}
 <div class="options">${available.map(c=>{
 const stocked=data.shelf&&(c.base?[acid.i,c.base.i]:[c.i]).every(i=>data.shelf.includes(i))
 return `<button class="min-row" data-action="add-mineral:${c.i}" data-filter="${safe(keyName(keywords(c)+(c.base?keywords(acid)+keywords(c.base):'')))}">
 ${gem(c.i,c.color)}<span class="item-info"><b>${c.base?'Malic acid + '+c.base.formula:c.name}</b><small>${c.base?'Makes '+c.name.toLowerCase():c.formula+' · '+c.detail}</small></span>${stocked?'<span class="badge green">On hand</span>':''}${icon('plus',18)}</button>`}).join('')}</div>
 <div class="caption no-results" hidden>No more matching minerals.</div><div class="dialog-end">${btn('back-edit','Back to recipe','btn secondary')}</div>`)
 if(!available.length)dlg.querySelector('.no-results').hidden=false
}
function shelf(){
 main.innerHTML=sectionTitle('My minerals',btn('pick',icon('flask',18)+'Find recipes','btn primary'))+`
 <article class="card pad"><div class="filterrow">${search('Search minerals')}<div class="actions">${btn('mark-all','Select all','text-btn')}${btn('clear-shelf','Clear','text-btn muted')}</div></div>
 ${malateToggle()}
 <p class="caption" id="shelf-summary"></p>
 <div class="shelf-list">${materials.map(c=>`<button data-action="shelf:${c.i}" class="min-row" data-filter="${safe(keyName(keywords(c)))}" role="checkbox" aria-checked="${data.shelf?.includes(c.i)||false}">
 ${gem(c.i,c.color)}<span class="item-info"><b>${c.name}</b><small>${c.formula} · ${c.detail}</small></span><span class="tick${data.shelf?.includes(c.i)?' on':''}">${icon('check',15)}</span></button>`).join('')}</div><p class="caption no-results" hidden>No matching minerals.</p></article>`
 shelfCount()
}
function shelfCount(){
 const total=choices().filter(x=>!missing(x.r).length).length
 $('#shelf-summary').textContent=data.shelf?`${data.shelf.length} of ${materials.length} ingredients on hand. You can make ${total} ${total===1?'recipe':'recipes'}.`:'Select the exact forms you have. Recipes will flag what’s missing.'
}
function filterResults(){
 const container=dlg.open?dlg:main
 const q=keyName(container.querySelector('[data-search]')?.value||'').replaceAll('laurendite','laurentide')
 const active=container.querySelector('.collections .selected')?.dataset.action.split(':')[1]||'all'
 const only=$('#available')?.checked
 let n=0
 for(const el of container.querySelectorAll('[data-filter]')){
  el.hidden=(active!=='all'&&el.dataset.set!==active)||!el.dataset.filter.includes(q)||(!!only&&Number(el.dataset.missing)>0)
  if(!el.hidden)n++
 }
 const empty=container.querySelector('.no-results');if(empty)empty.hidden=!!n
}
// Scale the workbook's water input. Keep the unrounded amount in profiles and v2 codes.
function scaledBottle(total){
 if(!positive(total))throw Error('Enter a finished weight above zero.')
 const r=data.current,b=calc(r,data.settings)
 // Accepting the existing rounded total must not rescale the recipe.
 const water=total===number(fmt(b.total,data.prefs.digits))?r.water:total*(r.water/b.total)
 const next={...r,water}
 const batch=plan(next)
 return {next,batch}
}
function previewBottle(){
 const box=$('#size-info')
 try{
  const {next,batch}=scaledBottle(number($('[data-key="finished"]').value))
  box.innerHTML=`Start with <b>${grams(batch.startWater)}</b> distilled water.<br>Add <b>${weight(batch.weighed,'g')}</b> of ${batch.reaction?'ingredients':additions(batch)}.${batch.reaction?'<br>Allow '+grams(batch.co2)+' of CO₂ to escape.':''}`
  return next
 }catch(e){box.textContent=e.message}
}
function resizeBottle(){
 const total=calc(data.current,data.settings).total
 popup('resize','Set finished weight',`
  ${field('Finished mix','finished',fmt(total,data.prefs.digits,true),'g')}
  <div class="well" id="size-info" aria-live="polite"></div>
  <p>All ingredients scale together. Each drop keeps the same strength. Leave room in the bottle to shake it.</p>
  ${formEnd('Apply weight','apply-size')}`)
 previewBottle()
 const input=$('[data-key="finished"]')
 input.focus();input.select()
}
// Remember only the bottle settings explicitly changed by the user. An
// untouched preset always loads with the exact settings in the source workbook.
function withBottle(recipe,options=data.bottle,settings=data.settings,ready=data.prefs.readyMalates){
 let r={...recipe}
 for(const k of ['nominal','measured','target','volume']){
  if(positive(options[k]))r[k]=options[k]
 }
 if(positive(options.water))r=withPouredWater(r,options.water,settings,ready)
 if(positive(options.finished))r.water=options.finished*(r.water/calc(r,settings).total)
 return r
}
function rememberBottle(key,value){
 if(!positive(value))return
 if(key==='water')delete data.bottle.finished
 if(key==='finished')delete data.bottle.water
 data.bottle[key]=value
}
function setBottle(recipe,clear=true){
 const next=withBottle(recipe)
 plan(next)
 data.current=next
 if(clear)checked.clear()
 persist();close();calculator()
}
function strengthDialog(){
 const r=data.current
 if(!validRecipe(r))return toast('Check the bottle fields first.')
 const c=r.volume*r.target/r.nominal
 popup('stock','Bottle strength',`
 <p>Set the concentration of one recipe unit, or define the same strength by its dose. This changes the mineral weights.</p>
 <div class="stack strength-form">
  ${field('Unit concentration as CaCO₃','stock',fmt(c,8),'ppm')}
  <div class="fields">
   ${field('Calibration volume','strength.volume',r.volume,'mL')}
   ${field('Target per nominal drop','strength.target',fmt(r.target,10),'ppm')}
  </div>
 </div>
 <div class="well" id="stock-info" aria-live="polite"></div>
 ${formEnd('Apply strength','apply-stock')}`)
 strengthDraft={target:r.target,volume:r.volume}
 previewStrength()
}
let strengthDraft
function changeStrength(key,n){
 const s=strengthDraft,r=data.current
 if(key==='stock'){
  s.target=n*r.nominal/s.volume
  $('[data-key="strength.target"]').value=positive(s.target)?fmt(s.target,10):''
  $('[data-key="strength.target"]').setAttribute('aria-invalid',String(!positive(s.target)))
 }else{
  s[key]=n
  const c=s.target*s.volume/r.nominal
  $('[data-key="stock"]').value=positive(c)?fmt(c,8):''
  $('[data-key="stock"]').setAttribute('aria-invalid',String(!positive(c)))
 }
 previewStrength()
}
function previewStrength(){
 const s=strengthDraft,info=$('#stock-info')
 try{
  if(!positive(s.volume)||!positive(s.target))throw Error('Use positive values in all fields.')
  const r={...data.current,...s}
  const next=plan(withBottle(r,{...data.bottle,...s}))
  info.innerHTML=`<b>${weight(next.weighed,'g')}</b> of ${next.reaction?'ingredients':additions(next)} for ${weight(next.total,'g')} of concentrate${next.reaction?' after venting':''}. Change drink volume separately in Drink impact.`
  return true
 }catch(e){info.textContent=e.message;return false}
}
function moveDose(){
 const {volume,drops}=data.sample
 if(!validSample(data.sample))return toast('Check the drink volume and drops first.')
 calc(data.current,data.settings)
 popup('transfer','Send to drink mixer',`
 <p>${safe(data.current.name)} · ${fmt(drops,5)} ${drops===1?'drop':'drops'} in ${fmt(volume,5)} mL</p>
 <p class="caption">Replace one drink with this dose. The other drink and saved profiles stay the same.</p>
 <div class="options">
 ${data.mixer.volumes.map((v,j)=>btn('transfer:'+j,`<span class="line">Replace drink ${j?'B':'A'}<span class="sub">Currently ${fmt(v,4)} mL ${icon('right',16)}</span></span>`,'choice')).join('')}
 ${btn('bottle-only','Add concentrate only','btn secondary')}
 </div>`)
}
function calibrationDialog(){
 popup('calibrate','Calibrate dropper',`<p>Weigh several drops together on a tared scale.</p><div class="fields">${field('Number of drops','cal.drops',calibration.drops)}${field('Total weight','cal.g',calibration.g,'g')}</div>
 <div class="well" id="measured"></div>
 <label class="checkline"><input type="checkbox" id="nominalToo"> Also update nominal mass for a new batch</label>
 ${formEnd('Use measured mass','apply-calibration')}`)
 measurement()
}
function measurement(){
 let m=calibration.g/calibration.drops
 $('#measured').innerHTML=positive(m)&&Number.isInteger(calibration.drops)&&positive(calibration.drops)?`<b>${fmt(m,8)} g/drop</b>`:'Enter a whole number of drops and a positive weight.'
 return m
}
function workbookControls(s){
 const id=s.revision??'auto'
 const options=[['auto','Latest verified ('+versionName(latest)+')'],...Object.keys(workbooks).map(k=>[k,versionName(k)+(k===latest?' · Fixed':' · Legacy')])]
 const current=page==='calculator'?data.current:page==='mixer'?data.mixer:null
 const pinned=current&&(current.calculation||current.rows?.some(row=>row.recipe.calculation))
 return detail('Calculations',`
  <label class="version-field" for="workbook-version">Spreadsheet version for new recipes</label>
  <select id="workbook-version" aria-describedby="version-help">${options.map(([k,label])=>`<option value="${k}" ${k===id?'selected':''}>${label}</option>`).join('')}</select>
  <p class="caption" id="version-help" aria-live="polite">${versionHelp(id)}</p>
  ${pinned?`<div class="pinned-settings"><b>Saved calculations · ${revisions(current,data.settings)}</b>
    <label><input id="use-defaults" type="checkbox"> Use these settings on a new copy of this ${page==='mixer'?'comparison':'concentrate'}</label></div>`:''}
  <a class="version-more" href="#guide/versions">Spreadsheet version history ${icon('right',15)}</a>`)
}
function versionHelp(id){
 const message=id==='auto'?'New recipes follow the latest spreadsheet verified in Dropwise.':id===latest?'Stay on this version when a newer one becomes available.':'For reproducing older calculations. This version uses the old sodium metasilicate factor.'
 return message+' Saved profiles keep their original calculations.'
}
function settings(reset=false){
 workingSettings=copy(reset?standard:data.settings)
 workingPrefs={...copy(reset?defaultPrefs:data.prefs),unit:reset?'g':data.unit}
 showSettings()
}
function showSettings(){
 const s=workingSettings,p=workingPrefs
 const line=(k,title,options,selected=p[k])=>`<div class="pref-row" role="group" aria-label="${title}"><span>${title}</span>${selections(options,selected,'pref:'+k)}</div>`
 popup('settings','Settings',`<div class="prefs">
 ${line('theme','Appearance',[['system','System'],['light','Light'],['dark','Dark']])}
 ${line('unit','Mineral weights',[['g','Grams'],['mg','Milligrams']])}
 ${line('readyMalates','Malates',malateChoices,p.readyMalates?'salts':'bottle')}
 ${line('digits','Gram decimals',[[2,'2'],[3,'3'],[4,'4'],[5,'5']])}
 ${line('step','Dropper step',[[.25,'¼'],[.5,'½'],[1,'1'],[2,'2']])}
 ${line('compact','Ion rows',[['all','All'],['used','Hide zeros']],p.compact?'used':'all')}
 ${line('adjusted','Ion estimates',[['sheet','Workbook'],['adjusted','Adjusted']],s.adjusted?'adjusted':'sheet')}
 <p class="caption">Adjusted uses the weighed salts to calculate chloride, citrate metals and malate. Both modes use the same weights. <a href="#guide/math">Calculation notes</a></p>
 ${workbookControls(s)}
 ${detail('New recipe defaults',`<div class="fields">${field('Distilled water','pref.water',p.water,'g')}${field('Target per drop','pref.target',p.target,'ppm')}${field('Calibration volume','pref.volume',p.volume,'mL')}${field('Drop mass','pref.nominal',p.nominal,'g/drop')}</div><p class="caption">Applies only when you start a new recipe.</p>`)}
 ${detail('Advanced chemistry',`<p class="caption">Effective proton binding sites and silica stock strength for unsaved recipes. Saved profiles keep their own values.</p>
 <div class="fields">${field('Malate','s.mal',s.mal,'of 2')}${field('Citrate','s.cit',s.cit,'of 3')}${field('Phosphate','s.phos',s.phos,'of 3')}${field('Colloidal silica','s.silica',s.silica,'ppm')}</div>`)}
 </div>${formEnd('Apply settings','apply-settings','check',btn('reset-settings',icon('reset',16)+'Defaults','text-btn muted'))}`)
}
function updatePref(k,v,el){
 if(k==='adjusted')workingSettings.adjusted=v==='adjusted'
 else if(k==='compact')workingPrefs.compact=v==='used'
 else if(k==='readyMalates')workingPrefs.readyMalates=v==='salts'
 else workingPrefs[k]=['step','digits'].includes(k)?Number(v):v
 for(const b of el.parentNode.querySelectorAll('button')){
  b.classList.toggle('selected',el===b)
  b.setAttribute('aria-pressed',String(el===b))
 }
}
function mixStep(){
 const r=data.current,b=plan(r),items=b.items
 const c=items[step],done=checked.size===items.length
 let message=''
 if(!done){
  if(b.reaction){
   if(c.i===-1)message='Tare the empty bottle. Add the water once. Leave the bottle open with room for fizzing.'
   else if(c.i===acid.i)message='Dissolve the malic acid in the water. Keep the bottle open.'
   else if(c.reacts)message=(c.i===22?mgPurity+' ':'')+'Weigh this portion separately for '+c.product.toLowerCase()+'. Add it slowly to the open bottle. Let the CO₂ escape.'
   else message='Add only after fizzing stops. Weigh this portion separately.'
  }else if(step===0&&!checked.size)message='Tare the empty bottle. Add the water once, then weigh each ingredient into the bottle.'
  else message='Running total if you tared only the empty bottle<br><b>'+weight(sum(items.filter(x=>checked.has(x.stepId)||x===c).map(x=>x.g)),'g')+'</b>'
 }
 popup('weigh',safe(r.name),`<div class="progress"><div style="width:${checked.size/items.length*100}%"></div></div>
 <div class="focus-step">${done?`<img width="74" height="76" src="drop.svg" alt=""><h2>${b.reaction?'Target after venting':'Finished concentrate'}</h2><strong>${weight(b.total,'g')}</strong><p>${b.reaction?'Keep the bottle open until all fizzing stops. Weigh the finished mix after the CO₂ escapes.':'All '+items.length+' ingredients weighed. No more water needed.'}${b.suspends?' Shake before each dose.':''}</p>`:
 `<span>Step ${step+1} of ${items.length}</span>${gem(c.i,c.color)}<h2>${c.name}</h2><p>${c.formula}${dryLabel(c)?' · '+dryLabel(c):''}</p>
 <strong>${itemAmount(c)}</strong><p>${message}</p>
 ${c.purity<1?notice('Weigh the prepared '+fmt(c.purity*100,6)+'% solution. Do not use this weight of dry salt.'):''}
 ${c.powder&&!c.reacts?'<p>'+suspensionText+'</p>':c.over?notice(c.slurry?'This ingredient forms a suspension. Shake before dosing.':'This amount exceeds the workbook solubility limit.'):''}`}</div>
 <div class="dialog-end">${done?btn('reweigh','Start over','btn secondary'):btn('close','Pause','btn secondary')}${btn(done?'close':'next-step',icon('check',18)+(done?'Done':'Weighed'),'btn primary')}</div>`)
}
function recipeText(){
 const r=data.current,b=plan(r)
 const row=c=>`${itemAmount(c)} ${c.name} (${c.formula})${dryLabel(c)?' · '+dryLabel(c):''}`
 const lines=[r.name]
 if(b.reaction){
  lines.push('Keep the bottle open. '+openBottle(b),row(b.items[0]),...b.reagents.map(row),waitForGas)
  if(b.rest.length)lines.push('Add after fizzing stops')
 }else lines.push(row(b.items[0]))
 lines.push(...b.rest.map(row))
 if(b.reaction)lines.push(grams(b.formed)+' water formed · '+grams(b.co2)+' CO₂ released')
 lines.push('Finished concentrate (water included) '+weight(b.total,'g'))
 if(b.suspends)lines.push(suspensionText)
 lines.push(...b.list.filter(c=>c.over&&!c.slurry).map(c=>c.formula+' exceeds the solubility limit.'))
 return lines.join('\n')
}

// Save independent snapshots. Subsequent edits never mutate a saved recipe.
function saveDialog(kind,asCopy=false){
 const id=asCopy?null:kind==='drink'?data.mixId:kind==='recipe'?data.currentId:null
 const previous=data.profiles.find(p=>p.id===id&&p.kind===kind)
 const body=kind==='recipe'?data.current:kind==='water'?workingWater:data.mixer
 try{
  if(kind==='recipe')calc(body,data.settings)
  if(kind==='water')baseWater(body)
  if(kind==='drink')results(body)
 }catch(e){if(dlg.open)showError(e.message);else toast(e.message);return}
 pendingSave={kind,id:previous?.id,body:pinBody(kind,copy(body),data.settings)}
 popup('save',previous?'Update profile':'Save profile',`
 <div class="stack">
 <label class="field"><span>Profile name</span><span class="input"><input id="save-name" maxlength="100" autocomplete="off" placeholder="e.g. Morning espresso" value="${safe(kind==='recipe'?body.name:previous?.name||'')}"></span></label>
 <label class="field"><span>Notes (optional)</span><span class="control"><textarea rows="3" maxlength="3000" id="notes" placeholder="Coffee, taste, or mixing notes">${safe(previous?.notes||'')}</textarea></span></label></div>
 <p class="caption">${kind==='recipe'?'Saves this concentrate, dropper settings, spreadsheet version and chemistry.':kind==='drink'?'Saves both drinks, concentrates, base water and calculation settings.':'Saves the water inputs and applies them to both drinks.'} Profiles stay in this browser.</p>
 ${formEnd(previous?'Update profile':'Save profile','confirm-save','save',previous?btn('save-copy','Save as new','btn secondary'):'')}`)
 $('#save-name').focus();$('#save-name').select()
}
function saveProfile(asCopy=false){
 const {kind,body,id}=pendingSave,name=$('#save-name').value.trim(),notes=$('#notes').value.trim()
 if(!validName(name))return showError('Enter a profile name without | or =.')
 const overwrite=asCopy?null:id
 if(data.profiles.some(p=>p.kind===kind&&p.id!==overwrite&&keyName(p.name)===keyName(name)))return showError('This name is already saved. Use another name or load that profile to update it.')
 const profile={id:overwrite||uid(),kind,name,notes,body,date:new Date().toISOString()}
 if(kind==='recipe')body.name=name
 data.profiles=[profile,...data.profiles.filter(p=>p.id!==profile.id)]
 if(kind==='recipe'){data.current=copy(body);data.original=copy(body);data.currentId=profile.id}
 if(kind==='drink'){data.mixer=copy(body);data.mixId=profile.id}
 if(kind==='water')data.mixer.water=copy(body)
 const saved=persist()
 close();render();toast(saved?(overwrite?'Profile updated':'Profile saved'):'Saved in this tab only. Export a backup.')
}
function profileCard(p){
 const {kind,id,name,notes,body}=p
 const sym={recipe:'flask',drink:'cup',water:'water'}[kind]
 const caption=kind==='recipe'?`${grams(displayedWater(body))} distilled water · ${fmt(body.volume*body.target/body.nominal,2)} ppm per ratio unit as CaCO₃`:kind==='drink'?`A ${fmt(body.volumes[0])} mL · B ${fmt(body.volumes[1])} mL · ${modeName[body.water.mode]}`:modeName[body.mode]
 return `<article data-filter="${safe(keyName(name+notes+(kind==='recipe'?recipeKeywords(body):'')))}" class="card profile-card">
  <div class="line"><span class="type">${icon(sym,18)}${groups[kind]}</span>${ib('ask-delete:'+id,'trash','Delete '+name)}</div>
  <h2>${safe(name)}</h2><p class="caption">${caption}${kind==='water'?'':' · Spreadsheet '+revisions(body,data.settings)}</p>
  ${kind==='recipe'?`<div class="tags">${recipeTags(body)}</div>`:kind==='drink'?`<div class="tags">${body.rows.map(row=>`<span class="tag">${safe(row.recipe.name)} × ${fmt(row.drops[0])} / ${fmt(row.drops[1])}</span>`).join('')}</div>`:''}
  ${notes?`<p class="notes">${safe(notes)}</p>`:''}
  <div class="profile-actions">${btn('load:'+id,kind==='water'?'Apply water':'Load profile','btn mix-btn')}${kind==='recipe'?ib('profile-code:'+id,'copy','Copy recipe code'):''}${ib('export:'+id,'import','Download profile')}</div>
 </article>`
}
function profiles(){
 const list=data.profiles.filter(p=>tab==='all'||p.kind===tab)
 main.innerHTML=sectionTitle('Profiles',importBtn()+btn('backup',icon('import',18)+'Export all','btn primary'))+
 `<div class="filterrow">${selections([['all','All'],['recipe','Concentrates'],['drink','Drinks'],['water','Water']],tab,'filter')}${search('Search profiles')}</div>
 <p class="caption">Saved in this browser. Export a backup to move your profiles and mineral shelf to another device.</p>`+
 (list.length?`<div class="profile-list">${list.map(profileCard).join('')}</div><p class="caption no-results" hidden>No matching profiles.</p>`:
 `<div class="card empty"><img src="drop.svg" alt="" width="58"><h2>${tab==='all'?'Save your first profile':'No saved '+(tab==='recipe'?'concentrates':tab==='water'?'water profiles':'drink comparisons')}</h2><p>${tab==='water'?'Open Base water in the drink mixer to save your water.':'Use Save profile in the calculator or drink mixer to return to a favorite recipe.'}</p>${btn('to:'+(['drink','water'].includes(tab)?'mixer':'calculator'),['drink','water'].includes(tab)?'Open mixer':'Open calculator','btn primary')}</div>`)
}
function loadProfile(p){
 if(!p)return
 if(p.kind==='recipe')selectRecipe(p.body,p.id)
 else{
  if(p.kind==='drink'){data.mixer=copy(p.body);data.mixId=p.id}
  else data.mixer.water=copy(p.body)
  persist();goto('mixer')
 }
 toast('Loaded '+p.name)
}
function importDialog(){
 popup('import','Import recipe or profiles',`
 <label class="field"><span>Paste a v2 recipe code or a Dropwise backup</span><div class="control"><textarea id="code" rows="6" spellcheck="false" placeholder="name=AIO slurry 5:4|MgCl₂·6H₂O=0.05|…"></textarea></div></label>
 <p class="caption">A recipe opens in the calculator. Backups add saved profiles without overwriting existing ones.</p>
 ${formEnd('Import','confirm-import','upload',btn('read-file',icon('folder',18)+'Choose file','btn secondary'))}`)
}
function backup(p){
 const pack={dropwise:1,profiles:p?[p]:data.profiles}
 if(!p){pack.shelf=data.shelf;pack.settings=data.settings;pack.unit=data.unit;pack.prefs=data.prefs}
 download(p?p.name.replace(/[^\p{L}\d -]/gu,'_')+'.json':'Dropwise-profiles.json',JSON.stringify(pack,null,2))
}
function importData(input){
 const str=input.trim()
 if(!str)throw Error('Paste a recipe code or choose a backup file.')
 if(!str.startsWith('{')){
  const r=parseConfig(str)
  selectRecipe(r);toast('Recipe loaded. Save a profile to keep it.');return
 }
 let pack
 try{pack=readData(str)}catch{throw Error('This is not a valid JSON backup.')}
 if(!pack||pack.dropwise!==1||(pack.prefs&&!validPrefs(pack.prefs))||!Array.isArray(pack.profiles)||!pack.profiles.every(validProfile)||!validShelf(pack.shelf??null)||(pack.settings&&!validConstants(pack.settings)))throw Error('Check the file. Expected a Dropwise backup or v2 recipe code.')
 migrateProfiles(pack,standard)
 const list=copy(data.profiles);let added=0
 for(const p of pack.profiles){
  if(list.some(x=>x.kind===p.kind&&x.name===p.name&&x.notes===p.notes&&JSON.stringify(x.body)===JSON.stringify(p.body)))continue
  if(list.some(x=>x.id===p.id))p.id=uid()
  let j=2
  const base=p.name.slice(0,86)
  while(list.some(x=>x.kind===p.kind&&keyName(x.name)===keyName(p.name)))p.name=base+' ('+(j++)+')'
  if(p.kind==='recipe')p.body.name=p.name
  list.push(p);added++
 }
 data.profiles=list
 if(pack.shelf)data.shelf=[...new Set([...(data.shelf||[]),...pack.shelf])]
 if(pack.settings){data.settings=copy(pack.settings);checked.clear()}
 if(pack.prefs)data.prefs=copy(pack.prefs)
 if(['mg','g'].includes(pack.unit))data.unit=pack.unit
 persist();tab='all';goto('profiles');toast(`${added} ${added===1?'profile':'profiles'} imported${pack.settings?' · Settings restored':''}`)
}


// Two drinks share the base water, as in the two Calculator columns.
function mixedSettings(m){
 const key=calculationKey(activeSettings(m))
 return m.rows.some(row=>calculationKey(activeSettings(row.recipe))!==key)
}
function results(m){
 if(!validMixer(m))throw Error('Use positive drink volumes, valid water values and nonnegative drop counts.')
 const {water}=baseWater(m.water)
 const batches=m.rows.map(row=>calc(row.recipe,data.settings))
 return m.volumes.map((v,j)=>compareDrink(batches.map((batch,i)=>({batch,drops:m.rows[i].drops[j]})),v,water,activeSettings(m)))
}
function mixer(){
 banner()
 const m=data.mixer,mixed=mixedSettings(m)
 main.innerHTML=sectionTitle('Drink mixer',btn('water',icon('water',19)+'Base water','btn secondary')+saveButton('drink'))+
 `<article class="card mixer-card">
 <div class="line mix-head">${heading('pipette','Concentrates')}${btn('pick',icon('plus',17)+'Add concentrate','text-btn')}</div>
 <p class="hint">Set the water in each cup, then dose it with drops of finished concentrate.</p>
 <div class="mix-grid mix-vol">
 <div>${btn('water',icon('water',18)+modeName[m.water.mode]+icon('down',15),'text-btn')}</div>
 ${m.volumes.map((v,i)=>field(`Drink ${i?'B':'A'} · volume`,'vol.'+i,v,'mL')).join('')}</div>
 ${m.rows.map(({recipe:r,drops},i)=>`
 <div class="mix-grid dose-row">
 <div class="dose-label"><div class="item-info"><b>${safe(r.name)}</b><small>${fmt(r.measured,6)} g/drop${mixed?' · '+revisions(r,data.settings)+(activeSettings(r).adjusted?' adjusted':' workbook'):''}</small></div>
 <div class="actions">${ib('see:'+i,'list','View weights for '+r.name)}${ib('remove:'+i,'close','Remove '+r.name)}</div></div>
 ${drops.map((d,j)=>`<div class="dose"><div class="stepper">${ib('minus:'+i+':'+j,'minus','Subtract a drop from '+(j?'B':'A'))}<input inputmode="decimal" aria-label="${safe(r.name)} drops in drink ${j?'B':'A'}" value="${fmt(d,7)}" data-key="dose.${i}.${j}">${ib('plus:'+i+':'+j,'plus','Add a drop to '+(j?'B':'A'))}</div><span class="sub" id="weight-${i}-${j}"></span></div>`).join('')}</div>`).join('')}
 ${!m.rows.length?'<p class="caption">Add a concentrate to dose it into drink A, drink B or both.</p>':''}
 <div class="line mix-bottom">${btn('reset-mix',icon('reset',16)+'Examples','text-btn muted')}${btn('zero','Clear drops','text-btn muted')}</div></article>
 <div id="mix-results"></div>`
 updateMixer()
}
function updateMixer(){
 const m=data.mixer
 for (const [i,row] of m.rows.entries())row.drops.forEach((v,j)=>{$(`#weight-${i}-${j}`).textContent=nonnegative(v)?`${v===1?'drop':'drops'} · ${fmt(doseWeight(row.recipe,v),6)} g`:'Invalid count'})
 let res
 try{res=results(m)}catch(e){$('#mix-results').innerHTML=notice(e.message);return}
 const [a,b]=res
 const pair=(l,x,y,d=5)=>`<tr><th>${l}</th><td>${fmt(x,d)}</td><td>${fmt(y,d)}</td></tr>`
 const perDrop=m.rows.map(row=>calc(row.recipe,data.settings).perDrop)
 const symLabels=['GH / KH','Mg²⁺ / Ca²⁺','Na⁺ / K⁺','Cl⁻ / SO₄²⁻']
 $('#mix-results').innerHTML=`
 <div class="compare">${res.map((x,j)=>`<section class="card cmp"><h3>Drink ${j?'B':'A'} <small>${fmt(m.volumes[j])} mL</small></h3>
 <div class="ghkh"><div><span>General hardness</span><strong>${fmt(x.gh,2)} <small>GH</small></strong></div><div><span>Alkalinity</span><strong>${fmt(x.kh,2)} <small>KH</small></strong></div></div>
 <div class="sub">ppm as CaCO₃${mixedSettings(m)?' · Mixed settings':activeSettings(m).adjusted?' · Adjusted':''} · ${fmt(sum(m.rows.map(r=>doseWeight(r.recipe,r.drops[j]))),5)} g concentrate</div></section>`).join('')}</div>
 ${res.some(x=>x.raw[7]>50)?notice('Estimated nitrate exceeds 50 mg/L, the WHO drinking-water guideline. Check your base water, stock strength and dose.'):''}
 <section class="card details-box">
 <div class="line ion-head"><h2>${icon('chart',21)}Mineral profile</h2>${selections([['raw','ppm'],['eq','as CaCO₃'],['mg','mg added']],unitView,'display')}</div>
 <div class="table-wrap"><table class="ions"><thead><tr><th>Ion</th><th>Drink A</th><th>Drink B</th></tr></thead><tbody>${ionRows([a[unitView],b[unitView]],(l,i)=>pair(`<span>${l}</span> <small>${symbols[i]}</small>`,a[unitView][i],b[unitView][i]))}</tbody></table></div>
 ${ionNote(a,b)}<p class="caption">Amounts added exclude the base water. Both ppm views include it.</p>
 ${detail('Ratios as CaCO₃',`<table class="ions"><thead><tr><th>Ratio</th><th>Drink A</th><th>Drink B</th></tr></thead><tbody>${symLabels.map((s,i)=>`<tr><th>${s}</th><td>${ratio(a.ratios[i])}</td><td>${ratio(b.ratios[i])}</td></tr>`).join('')}</tbody></table>`)}
 ${detail('Ion mass per drop',`<div class="table-wrap"><table><thead><tr><th>mg/drop</th>${m.rows.map(row=>`<th>${safe(row.recipe.name)}</th>`).join('')}</tr></thead><tbody>${ionRows(perDrop,(l,i)=>`<tr><th>${symbols[i]}</th>${perDrop.map(values=>`<td>${fmt(values[i],7)}</td>`).join('')}</tr>`)}</tbody></table></div>`)}
 </section>`
}
function addToDrink(r,slot=null){
 if(!validRecipe(r))return toast('Check the recipe inputs first.')
 try{calc(r,data.settings)}catch(e){toast(e.message);return}
 const m=data.mixer
 // A changed bottle can share a preset name. Reuse its numbered row when
 // transferring a second dose of the same bottle for a comparison.
 const key=recipe=>config(recipe)+'|'+calculationKey(activeSettings(recipe))
 const recipeKey=key(r)
 let row=m.rows.find(({recipe})=>key(recipe)===recipeKey)
 if(!row)row=m.rows.find(({recipe})=>{
  const numbered=recipe.name.startsWith(r.name.slice(0,84)+' (')&&/ \(\d+\)$/.test(recipe.name)
  return numbered&&key({...recipe,name:r.name})===recipeKey
 })
 if(!row){
  const rr=m.calculation?pinBody('recipe',copy(r),data.settings):copy(r)
  if(m.rows.some(x=>x.recipe.name===rr.name)){
   let n=2;while(m.rows.some(x=>x.recipe.name===rr.name.slice(0,84)+' ('+n+')'))n++
   rr.name=rr.name.slice(0,84)+' ('+n+')'
  }
  row={recipe:rr,drops:[0,0]};m.rows.push(row)
 }
 if(slot!==null){
  for(const item of m.rows)item.drops[slot]=item===row?data.sample.drops:0
  m.volumes[slot]=data.sample.volume
 }
 persist();goto('mixer');toast(`${row.recipe.name} is in the mixer`)
}
function showWater(){
 const w=workingWater,ro=w.mode==='ro'
 const waterProfiles=data.profiles.filter(p=>p.kind==='water')
 popup('water','Base water',`
 <p class="caption">Applies to Drink impact and both drinks in the mixer. Your concentrate uses distilled water.</p>
 <div class="water-modes">${selections([['pure','Distilled'],['known','Known minerals'],['ro','RO']],w.mode,'water-mode')}</div>
 ${waterProfiles.length?`<div class="tags">${waterProfiles.map(p=>btn('use-water:'+p.id,icon('save',15)+safe(p.name),'tag')).join('')}</div>`:''}
 ${w.mode==='pure'?'<p class="caption">Start with zero background minerals.</p>':`
 ${ro?`<h3 class="spaced">Reverse osmosis</h3><div class="fields triple">${field('TDS in','w.tdsIn',w.tdsIn,'ppm')}${field('TDS out','w.tdsOut',w.tdsOut,'ppm')}${field('Report TDS','w.report',w.report,'ppm')}</div>`:''}
 <div class="well" id="base-result"></div>
 <div class="water-row titles"><span>${ro?'Tap water':'Mineral'}</span><span>Input (mg/L)</span>${ro?'<span>RO (mg/L)</span>':''}</div>
 ${waterIons.map(i=>`<label class="water-row"><span>${symbols[i]} <small>${ions[i]}</small></span><span class="input"><input aria-label="${ions[i]} in mg/L" type="text" inputmode="decimal" value="${safe(w[ro?'tap':'known'][i])}" data-key="water.${i}"></span>${ro?`<b id="ro-${i}"></b>`:''}</label>`).join('')}`}
 ${formEnd('Apply water','apply-water','check',btn('save:water',icon('save',16)+'Save water','btn secondary'))}`)
 waterOutput()
}
function waterOutput(){
 const w=workingWater;if(w.mode==='pure')return
 const ro=w.mode==='ro'
 try{
  const result=baseWater(w)
  $('#base-result').innerHTML=`${ro?`<b>${fmt(result.rejection*100,3)}% rejection</b><br>Tap GH ${fmt(result.tapStats.gh)} · KH ${fmt(result.tapStats.kh)}<br>RO estimate &nbsp;`:''}GH ${fmt(result.gh,4)} · KH ${fmt(result.kh,4)} ppm as CaCO₃`
  if(ro)waterIons.forEach(i=>$('#ro-'+i).textContent=fmt(result.ro[i],5))
 }catch(e){$('#base-result').textContent=e.message;if(ro)waterIons.forEach(i=>$('#ro-'+i).textContent='—')}
}


function act(action,el){
 const [a,k,j]=action.split(':'),i=Number(k),r=data.current,m=data.mixer
 const profile=data.profiles.find(p=>p.id===k)
 switch(a){
  case 'close':close();break
  case 'animate':animateFlask(el);break
  case 'jump':jumpToGuide(k);break
  case 'to':goto(k);break
  case 'pick':picker();break
  case 'collection':
   for(const b of el.parentNode.querySelectorAll('button')){
    b.classList.toggle('selected',el===b)
    b.setAttribute('aria-pressed',String(el===b))
   }
   filterResults();break
  case 'choose':{
   const {r:rec,id}=choices()[i]
   if(page==='mixer')addToDrink(rec);else selectRecipe(rec,id,!id)
   break
  }
  case 'new':editRecipe(true);break
  case 'edit':editRecipe();break
  case 'remove-part':editor.recipe.parts[i]=0;editor.order=editor.order.filter(n=>n!==i);editPopup();break
  case 'swaps':swapForms();break
  case 'swap-form':performSwap(i);break
  case 'add-part':mineralOptions();break
  case 'back-edit':editPopup();break
  case 'add-mineral':editor.order.push(i);editor.recipe.parts[i]=1;editPopup();$(`[data-key="part.${i}"]`).focus();$(`[data-key="part.${i}"]`).select();break
  case 'apply-recipe':{
   const rec=editor.recipe
   rec.name=rec.name.trim()
   if(!validName(rec.name))return showError('Enter a recipe name without | or =.')
   if(!editor.order.length||editor.order.some(n=>!positive(rec.parts[n])))return showError('Include at least one mineral and use positive ratios. Remove unused minerals.')
   try{calc(rec,data.settings)}catch(e){return showError(e.message)}
   if(editor.startNew){
    // Defaults for custom recipes specify the actual water on the scale.
    const useDefault=!editor.swapped&&!positive(data.bottle.water)&&!positive(data.bottle.finished)
    const custom=useDefault?withPouredWater(withBottle(rec),rec.water,data.settings,data.prefs.readyMalates):rec
    selectRecipe(custom,null,true)
   }
   else {
    if(editor.swapped&&positive(data.bottle.water))rememberBottle('water',plan(rec).startWater)
    setBottle(rec)
   }
   break
  }
  case 'reset':selectRecipe(data.original,data.currentId);toast('Recipe settings restored');break
 case 'resize':resizeBottle();break
 case 'apply-size':{
  const next=previewBottle()
  if(!next)return
  rememberBottle('finished',number($('[data-key="finished"]').value))
  if(next.water===r.water){persist();close();break}
  data.current=next;checked.clear();persist();close();calculator();toast('Bottle size updated');break
 }
  case 'calibrate':calibrationDialog();break
  case 'apply-calibration':{
   const value=measurement()
   if(!positive(value)||!Number.isInteger(calibration.drops)||!positive(calibration.drops))return showError('Enter a valid measurement.')
   const measured=Number(value.toPrecision(12))
   const both=$('#nominalToo').checked
   const next={...r,measured,...(both?{nominal:measured}:{})}
   calc(next,data.settings)
   rememberBottle('measured',measured)
   if(both)rememberBottle('nominal',measured)
   setBottle(next,both);break
  }
  case 'set-ppm':strengthDialog();break
  case 'apply-stock':{
   if(!previewStrength())return
   if(strengthDraft.target===r.target&&strengthDraft.volume===r.volume){close();break}
   rememberBottle('volume',strengthDraft.volume)
   rememberBottle('target',strengthDraft.target)
   setBottle({...r,...strengthDraft});toast('Bottle strength updated');break
  }
 case 'theme':
  data.prefs.theme=syncTheme()?'light':'dark'
  persist();header()
  $('[data-action="theme"]').focus({preventScroll:true})
  break
 case 'malate-mode':{
  const ready=k==='salts'
  if(ready===!!data.prefs.readyMalates)break
  // Preserve the workbook target and update any carried-over scale reading.
  if(hasMalates(r)&&validRecipe(r)&&positive(data.bottle.water))data.bottle.water=prepare(r,data.settings,ready).startWater
  data.prefs.readyMalates=ready
  if(hasMalates(r))checked.clear()
  persist();render()
  document.querySelector('[data-action="malate-mode:'+k+'"]')?.focus({preventScroll:true})
  break
 }
 case 'settings':settings();break
 case 'pref':updatePref(k,j,el);break
 case 'reset-settings':settings(true);break
 case 'apply-settings':{
  if(!validConstants(workingSettings))return showError('Check the binding sites and stock. Malate and citrate must be positive. Silica must be above zero and at most 1,000,000 ppm.')
  if(!validPrefs(workingPrefs))return showError('Use positive values in New recipe defaults.')
  const {unit,...newPrefs}=workingPrefs
  const modeChanged=!!newPrefs.readyMalates!==!!data.prefs.readyMalates
  const detach=$('#use-defaults')?.checked
  const formulaChanged=detach||['revision','mal','cit','silica'].some(k=>data.settings[k]!==workingSettings[k])
  const draft=detach&&page==='calculator'?unpinBody(r):r
  const updated=validRecipe(draft)&&formulaChanged&&!draft.calculation?withBottle(draft,data.bottle,workingSettings):draft
  if(validRecipe(updated))calc(updated,workingSettings)
  const mix=detach&&page==='mixer'?unpinBody(m):m
  for(const row of mix.rows)calc(row.recipe,workingSettings)
  if(modeChanged&&hasMalates(updated)&&positive(data.bottle.water))data.bottle.water=prepare(updated,workingSettings,newPrefs.readyMalates).startWater
  if(modeChanged||formulaChanged)checked.clear()
  if(detach&&page==='calculator'){
   data.original=copy(updated);data.currentId=null
  }else if(detach&&page==='mixer'){
   data.mixer=mix;data.mixId=null
  }
  data.current=updated
  data.settings=copy(workingSettings);data.unit=unit;data.prefs=newPrefs
  const saved=persist()
  close();render();toast(saved?(detach?'Opened a copy with your settings':'Settings updated'):'Settings updated for this tab')
  break
 }
  case 'copy-list':copyText(recipeText(),'Weights copied');break
  case 'copy-config':calc(r,data.settings);copyText(config(r),'Recipe code copied');break
  case 'unit':data.unit=k;persist();updateBatch();break
  case 'check':{
   if(checked.has(i))checked.delete(i);else checked.add(i)
   const focus=el.matches(':focus-visible');updateBatch()
   if(focus)$(`[data-action="check:${i}"]`)?.focus({preventScroll:true})
   if(checked.size===plan(r).items.length)toast('Batch complete')
   break
  }
  case 'clear-steps':checked.clear();updateBatch();break
  case 'reweigh':checked.clear();updateBatch()
  // fall through
  case 'weigh':step=Math.max(0,plan(r).items.findIndex(x=>!checked.has(x.stepId)));mixStep();break
  case 'next-step':{
   const list=plan(r).items;checked.add(list[step].stepId);step=list.findIndex(x=>!checked.has(x.stepId));updateBatch();mixStep();break
  }
  case 'use':moveDose();break
  case 'bottle-only':addToDrink(r);break
  case 'transfer':addToDrink(r,i);break
  case 'sample-plus':case 'sample-minus':{
   data.sample.drops=Number(Math.max(0,(data.sample.drops||0)+(a==='sample-plus'?1:-1)*data.prefs.step).toFixed(8))
   const input=$('[data-key="sample.drops"]')
   input.value=data.sample.drops;input.removeAttribute('aria-invalid')
   persist();updateImpact();break
  }
  case 'shelf':{
   if(!data.shelf)data.shelf=[]
   const add=!data.shelf.includes(i)
   if(add)data.shelf.push(i);else data.shelf=data.shelf.filter(n=>n!==i)
   el.querySelector('.tick').classList.toggle('on',add);el.setAttribute('aria-checked',String(add));shelfCount();persist();break
  }
  case 'mark-all':case 'clear-shelf':data.shelf=a==='mark-all'?materials.map(c=>c.i):null;persist();shelf();break
  case 'save':saveDialog(k);break
  case 'confirm-save':saveProfile();break
  case 'save-copy':saveProfile(true);break
  case 'filter':tab=k;profiles();break
  case 'load':loadProfile(profile);break
  case 'profile-code':copyText(config(profile.body),'Recipe code copied');break
  case 'ask-delete':popup('delete','Delete profile?',`<p>This removes <b>${safe(profile.name)}</b> from this browser.</p>${formEnd('Delete profile','delete:'+k,'trash')}`);break
  case 'delete':data.profiles=data.profiles.filter(p=>p.id!==k);persist();close();profiles();toast('Profile deleted');break
  case 'backup':backup();break
  case 'export':backup(profile);break
  case 'import':importDialog();break
  case 'read-file':$('#importfile').value='';$('#importfile').click();break
  case 'confirm-import':importData($('#code').value);break
  case 'minus':case 'plus':{
   const row=m.rows[i]
   const v=Math.max(0,(row.drops[j]||0)+(a==='plus'?data.prefs.step:-data.prefs.step))
   row.drops[j]=Number(v.toFixed(8))
   const inp=$(`[data-key="dose.${i}.${j}"]`);inp.value=row.drops[j];inp.removeAttribute('aria-invalid')
   persist();updateMixer();break
  }
  case 'zero':m.rows.forEach(x=>x.drops=[0,0]);persist();mixer();break
  case 'remove':m.rows.splice(i,1);persist();mixer();break
  case 'reset-mix':popup('example','Workbook examples',`<p>Loading an example replaces both drinks and the base water. Saved profiles stay unchanged.</p><div class="options">${btn('example:diy','Round 2 · Laurentide vs. Espresso · 300 mL','choice')}${btn('example:classic','Original · AIO slurry with malate or silica · 60 mL','choice')}</div>`);break
  case 'example':data.mixer=k==='diy'?exampleDIY():makeMixer();data.mixId=null;persist();close();mixer();break
  case 'see':{
   const rec=m.rows[i].recipe
   const b=plan(rec)
   const row=c=>`<div class="part">${gem(c.i,c.color)}${labelMineral(c,dryLabel(c)?' · '+dryLabel(c):'')}<b>${itemAmount(c)}</b></div>`
   popup('info',safe(rec.name),`<div class="stack">
    ${b.reaction?'<b>Keep the bottle open.</b><p>'+openBottle(b)+'</p>':''}
    ${row(b.items[0])}${b.reagents.map(row).join('')}
    ${b.reaction?'<p>'+waitForGas+'</p>':''}
    ${b.rest.map(row).join('')}${powderNote(b)}
    <b>${weight(b.total,'g')} finished${b.reaction?' after venting':''}</b></div>
    ${formEnd('Open in calculator','open-dose:'+i,'calculator')}`)
   break
  }
  case 'open-dose':selectRecipe(m.rows[i].recipe);break
  case 'water':workingWater=copy(m.water);showWater();break
  case 'water-mode':{
   if(k!==workingWater.mode){
    if(!validWater(workingWater)){const prior=copy(m.water);workingWater=prior}
    workingWater.mode=k
   }
   showWater();break
  }
  case 'use-water':workingWater=copy(profile.body);showWater();break
  case 'apply-water':baseWater(workingWater);m.water=copy(workingWater);persist();close();render();break
  case 'display':unitView=k;updateMixer();break
 }
}
document.addEventListener('click',e=>{
 // Following the same Guide link twice doesn't trigger a hashchange.
 const link=e.target.closest('a[href^="#guide/"]')
 if(link&&dlg.open&&!e.ctrlKey&&!e.metaKey&&!e.shiftKey&&!e.altKey)close()
 if(link&&link.hash===location.hash&&!e.ctrlKey&&!e.metaKey&&!e.shiftKey&&!e.altKey){
  e.preventDefault()
  jumpToGuide(link.hash.split('/')[1])
  return
 }
 const el=e.target.closest('button[data-action]')
 if(el)try{act(el.dataset.action,el)}catch(error){showError(error.message)}
})
document.addEventListener('change',e=>{
 if(e.target.id!=='workbook-version')return
 workingSettings.revision=e.target.value
 $('#version-help').textContent=versionHelp(workingSettings.revision)
})
document.addEventListener('input',e=>{
 const el=e.target
 if(el.id==='recipe-name')editor.recipe.name=el.value
 if(el.matches('[data-search],#available'))filterResults()
 if(!el.dataset.key)return
 const [group,k,j]=el.dataset.key.split('.'),n=number(el.value)
 const zero=group==='sample'&&k==='drops'||['dose','water'].includes(group)||group==='s'&&k==='phos'||group==='w'&&k==='tdsOut'
 el.setAttribute('aria-invalid',String(zero?!nonnegative(n):!positive(n)))
 switch(group){
  case 'r':{
   data.current[k]=n
   rememberBottle(k,n)
   if(k!=='measured')checked.clear()
   if(k!=='measured'&&positive(n)){
    try{
     if(k==='water'||positive(data.bottle.finished)||positive(data.bottle.water))data.current=withBottle(data.current)
     if(k!=='water')$('[data-key="r.water"]').value=fmt(plan(data.current).startWater,data.prefs.digits)
    }catch{} // updateBatch reports invalid or incomplete inputs.
   }
   updateBatch();persist();break
  }
  case 'sample':data.sample[k]=n;updateImpact();persist();break
  case 'part':editor.recipe.parts[k]=n;break
  case 'cal':calibration[k]=n;measurement();break
  case 's':workingSettings[k]=n;break
  case 'pref':workingPrefs[k]=n;break
  case 'stock':case 'strength':changeStrength(k||group,n);break
  case 'finished':previewBottle();break
  case 'w':workingWater[k]=n;waterOutput();break
  case 'water':workingWater[workingWater.mode==='known'?'known':'tap'][k]=n;waterOutput();break
  case 'vol':data.mixer.volumes[k]=n;updateMixer();persist();break
  case 'dose':data.mixer.rows[k].drops[j]=n;updateMixer();persist();break
 }
})
document.addEventListener('keydown',e=>{
 if(e.key==='Enter'&&e.target.matches('input:not([type=checkbox])')&&dlg.open){
  const confirm={stock:'apply-stock',resize:'apply-size',calibrate:'apply-calibration',save:'confirm-save',edit:'apply-recipe',settings:'apply-settings',water:'apply-water'}[modalType]
  if(confirm){e.preventDefault();act(confirm)}
 }
})
$('#importfile').addEventListener('change',async e=>{
 const file=e.target.files[0];if(!file)return
 try{$('#code').value=await file.text();$('#form-error').textContent='Ready to import '+file.name}catch{showError('Could not read the file. Paste its contents instead.')}
})
render(location.hash.startsWith('#guide/'))
