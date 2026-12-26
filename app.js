// Dropwise • AGPL-3.0 • Updated 2026-12-26. Adapted from Collin Arneson's v1.5.13 © 2025
import {standard,ions,symbols,waterIons,defaultWater,compounds,fieldNames,ratioText as ratio,doseWeight,alternatives,switchForm,positive,nonnegative,sum,keyName,validName,validConstants,validRecipe,parseConfig,config,presets,calc,validWater,baseWater,drink} from './model.js'
import {icon,gem,waves} from './art.js'
import {readData,validPrefs,customRecipe,defaultPrefs} from './preferences.js'
import {guide} from './guide.js?v=20261226'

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
const missing=r=>!data.shelf?[]:compounds.filter(c=>r.parts[c.i]&&!data.shelf.includes(c.i))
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
 return m&&validWater(m.water)&&Array.isArray(m.volumes)&&m.volumes.length===2&&m.volumes.every(positive)&&Array.isArray(m.rows)&&m.rows.every(x=>x&&validRecipe(x.recipe)&&Array.isArray(x.drops)&&x.drops.length===2&&x.drops.every(nonnegative))
}
function validProfile(p){
 return p&&typeof p.id==='string'&&/^[a-z0-9]+$/i.test(p.id)&&validName(p.name)&&typeof p.notes==='string'&&typeof p.date==='string'&&
 (p.kind==='recipe'?validRecipe(p.body):p.kind==='drink'?validMixer(p.body):p.kind==='water'?validWater(p.body):false)
}
function validShelf(s){return s===null||Array.isArray(s)&&s.every(i=>Number.isInteger(i)&&i>=0&&i<compounds.length)}
function goodData(d){
 return d&&validPrefs(d.prefs)&&validRecipe(d.current)&&validRecipe(d.original)&&validConstants(d.settings)&&validMixer(d.mixer)&&validShelf(d.shelf)&&Array.isArray(d.profiles)&&d.profiles.every(validProfile)&&['g','mg'].includes(d.unit)
}
function storageWarning(){
 $('#storage').hidden=false
 $('#storage').textContent='Local storage is unavailable or full. Export your profiles before closing this page.'
}
try{
 const saved=localStorage.getItem(storeKey)
 if(saved){const loaded=readData(saved);loaded.prefs??=copy(defaultPrefs);if(goodData(loaded))data=loaded;else storageWarning()}
}catch{storageWarning()}
let lastValid = copy(data)
function persist(){
 try{
  // A partially typed number on one screen must not prevent saves on another.
  const snapshot={...data}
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
function header(){
 const dark=syncTheme()
 $('#header').innerHTML=`<div class="topbar"><a class="brand" href="#calculator"><img src="drop.svg" alt="" width="39" height="41">Dropwise</a>
 <nav>${nav.map(([key,sym,title])=>`<a href="#${key}" ${page===key?'aria-current="page"':''}>${icon(sym,19)}${title}</a>`).join('')}</nav>
 <div class="actions"><a class="shelf-btn${page==='minerals'?' active':''}" href="#minerals" aria-label="My minerals">${icon('box',19)}<span>My minerals</span></a>${ib('theme',dark?'sun':'moon',dark?'Switch to light mode':'Switch to dark mode','theme-toggle')}${ib('settings','settings','Settings','settings')}</div></div>
 <a class="creator" href="#guide/credits">
   ${gem(1,'teal')}
   <span>Original concentrate recipes and spreadsheet by <strong>Collin Arneson</strong><span class="adaptation">Adapted for the web as Dropwise</span></span>
   <span class="creator-link">Sources ${icon('right',16)}</span>
 </a>`
}
function goto(to){
 if(dlg.open)close()
 if(location.hash==='#'+to)render(true);else location.hash=to
}
function render(scroll=false){
 if(dlg.open)close()
 if(!validRecipe(data.current))data.current=copy(lastValid.current)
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
 if(scroll){window.scrollTo(0,0);if(page==='guide')document.getElementById(location.hash.split('/')[1])?.scrollIntoView()}
}
window.addEventListener('hashchange',()=>render(true))
const saveButton=(kind='recipe')=>btn('save:'+kind,icon('save',18)+'Save profile','btn primary')
const importBtn=()=>btn('import',icon('upload',18)+'Import','btn secondary')
function calculator(){
 const r=data.current
 main.innerHTML=sectionTitle('Concentrate calculator',importBtn()+saveButton())+`
 <div class="calculator-grid">
  <article class="card controls">
   <section>
    ${heading('flask','Recipe',btn('new',icon('plus',17)+'New recipe','text-btn'))}
    <div class="pick-line">${btn('pick',`<span class="flask-tile">${icon('flask',22)}</span><b>${safe(r.name)}</b>${icon('down')}`,'recipe-select','aria-haspopup="dialog"')}${btn('edit',icon('edit',17)+'Edit','btn secondary','aria-label="Edit recipe and minerals"')}</div>
    ${data.shelf?`<div class="inventory-line"><a href="#minerals">${missing(r).length?'Missing '+missing(r).map(x=>x.formula).join(', '):icon('check',16)+'All ingredients on hand'}</a></div>`:''}
   </section>
   <section>
    ${heading('scale','Bottle size',btn('reset',icon('reset',16)+'Reset','text-btn muted'))}
    <div class="fields">
     ${field('Distilled water','r.water',fmt(r.water,data.prefs.digits),'g')}
     <div class="field"><span>Finished mix</span>
      ${btn('resize','<span id="finished"></span> '+icon('edit',16),'input resize','aria-label="Set finished weight" aria-haspopup="dialog"')}
     </div>
    </div>
    <p class="hint">Add the water once. The total includes it. <a href="#guide/bottle">Why two weights?</a></p>
   </section>
   <section>
    ${heading('cup','Drink strength')}
    <div class="fields">
     ${field('Reference cup','r.volume',r.volume,'mL')}${field('Target per drop','r.target',fmt(r.target,10),'ppm')}
     ${field('Second cup','r.alt',r.alt,'mL')}
     <div class="field"><span>Per measured drop</span><output class="yield" id="yield"></output></div>
    </div>
    <p class="hint">Both volumes are drink sizes. Only the reference cup changes the recipe. <a href="#guide/cups">How it works</a></p>
   </section>
   <section>
    ${heading('pipette','Dropper',btn('calibrate',icon('scale',17)+'Calibrate','text-btn'))}
    <div class="fields">${field('Nominal mass','r.nominal',fmt(r.nominal,8),'g/drop')}${field('Measured mass','r.measured',fmt(r.measured,8),'g/drop')}</div>
   </section>
  </article>
  <article class="card output" id="output"></article>
 </div>
 <div id="insights"></div>`
 updateBatch()
}
function itemsOf(b){return [{i:-1,name:'Distilled water',formula:'H₂O',g:data.current.water},...b.list]}
function itemRow(c){
 const done=checked.has(c.i), isMissing=c.i>=0&&data.shelf&&!data.shelf.includes(c.i)
 const badge=c.slurry?'Slurry':c.over?'Limit':c.purity<1?'Stock':''
 const tag=(badge?`<span class="badge${c.over&&!c.slurry?' amber':''}">${badge}</span>`:'')+(isMissing?'<span class="badge amber">Missing</span>':'')
 return btn('check:'+c.i,`${gem(c.i,c.color)}${labelMineral(c,`<span class="small-tag">${tag}</span>`)}<span class="big-tag">${tag}</span><span class="amount">${c.i===-1?grams(c.g):mass(c.g)}</span><span class="tick">${icon('check',15)}</span>`,`ingredient${done?' done':''}`,`role="checkbox" aria-checked="${done}"`)
}
function updateBatch(){
 const r=data.current
 let b
 try{b=calc(r,data.settings)}
 catch(e){
  $('#output').innerHTML=`<div class="empty"><img src="drop.svg" width="56" alt=""><h2>Check the batch settings</h2><p>${safe(e.message)}</p></div>`
  $('#finished').textContent='—'
  $('[data-action="resize"]').disabled=true
  $('#yield').textContent='—'
  $('#insights').innerHTML='';return
 }
 const list=itemsOf(b)
 const alt=b.altTarget*b.correction
 $('#finished').textContent=weight(b.total,'g')
 $('[data-action="resize"]').disabled=false
 $('#yield').innerHTML=`${icon('drop',17)}<strong>${fmt(alt,4)} ppm</strong>`
 $('#output').innerHTML=`<div class="summary" id="totals">${waves()}<img class="bottle" src="bottle.svg" alt="">
  <div class="summary-data" aria-live="polite"><span>Finished concentrate</span><strong>${fmt(b.total,data.prefs.digits,true)} <em>g</em></strong>
   <div class="breakdown"><span>${grams(r.water)} distilled water</span><span>+ ${weight(b.added,'g')} ${additions(b)}</span></div>
   ${btn('jump:weigh-out',icon('list',15)+'View weights','text-btn jump-weights')}</div>
 </div>
 <div class="weights" id="weigh-out">
 ${heading('list','Weigh out',`<div class="actions">${selections([['g','g'],['mg','mg']],data.unit,'unit')}${ib('copy-list','copy','Copy weights')}</div>`)}
 <div class="ingredients">${list.map(itemRow).join('')}</div>
 ${b.list.some(c=>c.over&&!c.slurry)?notice('Above the solubility limit for '+b.list.filter(c=>c.over&&!c.slurry).map(c=>c.formula).join(', ')+'. Check the values below.'):''}
 <div class="weigh-actions">${btn(checked.size===list.length?'clear-steps':'weigh',checked.size===list.length?icon('check',18)+'Batch complete · Reset':icon('scale',19)+(checked.size?`Continue mixing (${checked.size}/${list.length})`:'Start mixing'),'btn mix-btn')}${btn('use',icon('cup',18)+'Use in drink','btn secondary')}</div>
 </div>`
 $('#insights').innerHTML=batchResults(b,r)
}
function batchResults(b,r){
 const sample=v=>drink([{batch:b,drops:1}],v,ions.map(()=>0),data.settings),a=sample(r.volume),z=sample(r.alt)
 const warns=b.list.filter(c=>c.over)
 return `<article class="card details-box">
 ${heading('chart','Per-drop impact',`<div class="actions">${btn('copy-config',icon('copy',16)+'Recipe code','text-btn')}</div>`)}
 <div class="metrics">
 ${[[`GH at ${fmt(r.volume)} mL`,fmt(a.gh,2),'ppm'],[`KH at ${fmt(r.volume)} mL`,fmt(a.kh,2),'ppm'],[btn('set-ppm','Unit concentration '+icon('edit',14),'text-btn stock-change','aria-label="Set unit concentration in ppm"'),fmt(b.concentration,2),'ppm'],['Measured / nominal',fmt(b.correction*100,2),'%']].map(([l,n,u])=>`<div><span>${l}</span><b>${n} <small>${u}</small></b></div>`).join('')}
 </div>
 <div class="caption">GH, KH and unit concentration in ppm as CaCO₃${data.settings.adjusted?' · Adjusted ions':''}</div>
 ${detail('Ion breakdown',`<div class="table-wrap"><table><thead><tr><th>Ion</th><th>Ratio</th><th>mg/drop</th><th>${fmt(r.volume)} mL<br>ppm</th><th>${fmt(r.volume)} mL<br>as CaCO₃</th><th>${fmt(r.alt)} mL<br>ppm</th><th>${fmt(r.alt)} mL<br>as CaCO₃</th></tr></thead><tbody>${['GH','KH'].map((l,i)=>`<tr><th>${l}</th><td>${fmt(b.sums[i],5)}</td><td>—</td><td>—</td><td>${fmt(i?a.kh:a.gh,4)}</td><td>—</td><td>${fmt(i?z.kh:z.gh,4)}</td></tr>`).join('')}${ionRows([b.perDrop],(l,i)=>`<tr><th>${symbols[i]}</th><td>${fmt(b.units[i],6)}</td><td>${fmt(b.perDrop[i],6)}</td><td>${fmt(a.raw[i],5)}</td><td>${fmt(a.eq[i],5)}</td><td>${fmt(z.raw[i],5)}</td><td>${fmt(z.eq[i],5)}</td></tr>`)}</tbody></table></div>
 ${ionNote(a,z)}<p class="caption">Other ratio sum ${fmt(b.sums[2],6)} · ${fmt(b.dropMol*1e6,5)} µmol/drop nominal · ${fmt(b.batchMol*1000,5)} mmol/batch</p>
 <p class="caption">Nominal strength at ${fmt(r.alt)} mL is ${fmt(b.altTarget,6)} ppm/drop. Measured strength at ${fmt(r.volume)} mL is ${fmt(r.target*b.correction,6)} ppm/drop.</p>`)}
 ${detail('Solubility',`<div class="table-wrap"><table><thead><tr><th>Mineral</th><th>Dry g/L</th><th>Limit g/L</th><th>Status</th></tr></thead><tbody>${b.list.map(c=>`<tr><th>${c.formula}</th><td>${fmt(c.gpl,4)}</td><td>${c.limit??'—'}</td><td class="${c.over?'warning':''}">${c.limit==null?'No limit listed':c.over?(c.slurry?'Slurry · above limit':'Above limit'):'Within limit'}</td></tr>`).join('')}</tbody></table></div><p class="caption">Per liter of added water. Dry and stock forms of the same compound count together.</p>`,warns.length?`<span class="badge amber">${warns.length} above limit</span>`:'')}
 </article>`
}
function detail(title,body,extra=''){return `<details><summary>${title}${extra}${icon('down',18)}</summary><div class="detail-body">${body}</div></details>`}
function ionNote(a,b){
 const cl=a.raw[4]||b.raw[4],cit=a.raw[10]||b.raw[10],mal=a.raw[9]||b.raw[9]
 if(data.settings.adjusted)return `<p class="caption model-note">Adjusted ion estimates · <a href="#guide/math">Calculation notes</a></p>`
 if(!cl&&!cit&&!mal)return ''
 const affected=[cl?'chloride':'',cit?'citrate metals':'',mal?'malate':''].filter(Boolean).join(', ')
 return `<p class="caption model-note">Workbook values for ${affected}. ${cl?`Adjusted Cl⁻ is <b>${fmt(a.elementalCl,4)}</b> and <b>${fmt(b.elementalCl,4)} ppm</b>, respectively. `:''}${btn('settings','Ion settings','text-btn')} · <a href="#guide/math">Why they differ</a></p>`
}
const ionRows=(values,fn)=>ions.map((l,i)=>data.prefs.compact&&values.every(x=>x[i]===0)?'':fn(l,i)).join('')

// Recipe library and shelf
function choices(){
 const saved=data.profiles.filter(p=>p.kind==='recipe').map(p=>({r:p.body,id:p.id,tag:'Saved',set:'my'}))
 const set=(first,count,tag,set)=>presets.slice(first,first+count).map(r=>({r,tag,set}))
 return [...(page==='mixer'&&validRecipe(data.current)?[{r:data.current,tag:'In calculator',set:'my'}]:[]),...saved,
  ...set(8,4,'Round 2 DIY','diy'),...set(0,8,'Original','original'),...set(12,4,'Anhydrous','anhydrous')]
}
const recipeTags=r=>compounds.filter(c=>r.parts[c.i]).map(c=>`<span class="tag${data.shelf&&!data.shelf.includes(c.i)?' missing':''}">${c.formula}${data.shelf&&!data.shelf.includes(c.i)?' · missing':''}</span>`).join('')
const recipeKeywords=r=>keyName(r.name+' '+compounds.filter(c=>r.parts[c.i]).map(c=>[c.key,c.name,c.detail].join(' ')).join(' '))
function picker(){
 const options=choices()
 popup('pick',page==='mixer'?'Add a concentrate':'Choose a recipe',`
 <div class="filterrow">${search('Search recipes or minerals')}${page!=='mixer'?btn('new',icon('plus',17)+'New recipe','btn secondary'):''}</div>
 <div class="collections">${selections([['all','All'],['diy','Round 2 DIY'],['original','Original'],['anhydrous','Anhydrous'],...(options.some(p=>p.id)?[['my','Mine']]:[])],'all','collection')}</div>
 ${data.shelf?`<label class="checkline"><input type="checkbox" id="available"> Only recipes I can make</label>`:`<a class="inventory-link" href="#minerals">${icon('box',16)}Set up my minerals</a>`}
 <div class="options">${options.map(({r,tag,set},i)=>`
 <button class="choice" data-action="choose:${i}" data-set="${set}" data-filter="${safe(recipeKeywords(r)+keyName(tag))}" data-missing="${missing(r).length}">
 <span class="line"><strong>${safe(r.name)}</strong><span class="sub">${tag} ${icon('right',16)}</span></span>
 <span class="tags">${recipeTags(r)}</span>
 </button>`).join('')}</div>
 <p class="caption no-results" hidden>No matches. Check the filter or search a different mineral.</p>`,true)
}
function selectRecipe(r,id=null){
 data.current=copy(r);data.original=copy(r);data.currentId=id;checked.clear();persist();goto('calculator')
}
function editorRows(){
 let ids=editor.order
 return ids.length?ids.map(i=>{const c=compounds[i]
 return `<div class="part">${gem(i,c.color)}${labelMineral(c)}<span class="input"><input type="text" inputmode="decimal" data-key="part.${i}" aria-label="${safe(c.formula)} ratio" value="${safe(editor.recipe.parts[i])}"></span>${ib('remove-part:'+i,'close','Remove '+c.name)}</div>`}).join(''):'<p class="caption">Add the first mineral to your recipe.</p>'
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
 <div class="line add-row">${btn('add-part',icon('plus',17)+'Add mineral','text-btn')}${editor.order.some(i=>i in alternatives)?btn('swaps','Swap form','text-btn'):'<a href="#guide/ratios">How ratios work</a>'}</div>
 ${editor.swapped?'<div class="well">Use <b>'+grams(editor.recipe.water)+'</b> of distilled water. This offsets the change in ingredient weight.</div>':''}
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
   return `<button type="button" class="choice" data-action="swap-form:${i}">
    <span class="line"><strong>${title}</strong>${icon('right',16)}</span>
    <span class="sub">${mass(before.amounts[i])}${r.parts[j]?' + '+mass(before.amounts[j]):''} → <b>${mass(after.amounts[j])}</b> · Water ${fmt(r.water,5)} → <b>${fmt(next.water,5)} g</b></span></button>`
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
 popup('minerals','Add a mineral',`${search('Search minerals')}
 <div class="options">${compounds.filter(c=>!editor.order.includes(c.i)).map(c=>`
 <button class="min-row" data-action="add-mineral:${c.i}" data-filter="${safe(keyName(c.name+c.key+c.detail))}">
 ${gem(c.i,c.color)}<span class="item-info"><b>${c.name}</b><small>${c.formula} · ${c.detail}</small></span>${data.shelf?.includes(c.i)?'<span class="badge green">On hand</span>':''}${icon('plus',18)}</button>`).join('')}</div>
 <div class="caption no-results" hidden>No more matching minerals.</div><div class="dialog-end">${btn('back-edit','Back to recipe','btn secondary')}</div>`)
 if(editor.order.length===compounds.length)dlg.querySelector('.no-results').hidden=false
}
function shelf(){
 main.innerHTML=sectionTitle('My minerals',btn('pick',icon('flask',18)+'Find recipes','btn primary'))+`
 <article class="card pad"><div class="filterrow">${search('Search minerals')}<div class="actions">${btn('mark-all','Select all','text-btn')}${btn('clear-shelf','Clear','text-btn muted')}</div></div>
 <p class="caption" id="shelf-summary"></p>
 <div class="shelf-list">${compounds.map(c=>`<button data-action="shelf:${c.i}" class="min-row" data-filter="${safe(keyName(c.name+c.key+c.detail))}" role="checkbox" aria-checked="${data.shelf?.includes(c.i)||false}">
 ${gem(c.i,c.color)}<span class="item-info"><b>${c.name}</b><small>${c.formula} · ${c.detail}</small></span><span class="tick${data.shelf?.includes(c.i)?' on':''}">${icon('check',15)}</span></button>`).join('')}</div><p class="caption no-results" hidden>No matching minerals.</p></article>`
 shelfCount()
}
function shelfCount(){
 const total=choices().filter(x=>!missing(x.r).length).length
 $('#shelf-summary').textContent=data.shelf?`${data.shelf.length} of ${compounds.length} ingredients on hand. You can make ${total} ${total===1?'recipe':'recipes'}.`:'Select the exact forms you have. Recipes will flag what’s missing.'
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
 const batch=calc(next,data.settings)
 return {next,batch}
}
function previewBottle(){
 const box=$('#size-info')
 try{
  const {next,batch}=scaledBottle(number($('[data-key="finished"]').value))
  box.innerHTML=`Start with <b>${grams(next.water)}</b> distilled water.<br>Add <b>${weight(batch.added,'g')}</b> of ${additions(batch)}.`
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
function previewStock(n){
 const {nominal,volume}=data.current
 $('#stock-info').textContent=positive(n)?`${fmt(n*nominal/volume,9)} ppm per nominal ${fmt(nominal,7)} g drop at ${fmt(volume)} mL`:'Enter a positive concentration.'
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
 ${line('digits','Gram decimals',[[2,'2'],[3,'3'],[4,'4'],[5,'5']])}
 ${line('step','Dropper step',[[.25,'¼'],[.5,'½'],[1,'1'],[2,'2']])}
 ${line('compact','Ion rows',[['all','All'],['used','Hide zeros']],p.compact?'used':'all')}
 ${line('adjusted','Ion estimates',[['sheet','Workbook'],['adjusted','Adjusted']],s.adjusted?'adjusted':'sheet')}
 <p class="caption">Adjusted uses the weighed salts to calculate chloride, citrate metals and malate. Both modes use the same weights. <a href="#guide/math">Calculation notes</a></p>
 ${detail('New recipe defaults',`<div class="fields">${field('Distilled water','pref.water',p.water,'g')}${field('Target per drop','pref.target',p.target,'ppm')}${field('Reference cup','pref.volume',p.volume,'mL')}${field('Second cup','pref.alt',p.alt,'mL')}${field('Drop mass','pref.nominal',p.nominal,'g/drop')}</div><p class="caption">Applies only when you start a new recipe.</p>`)}
 ${detail('Advanced chemistry',`<p class="caption">Effective proton binding sites and silica stock strength for all recipes.</p>
 <div class="fields">${field('Malate','s.mal',s.mal,'of 2')}${field('Citrate','s.cit',s.cit,'of 3')}${field('Phosphate','s.phos',s.phos,'of 3')}${field('Colloidal silica','s.silica',s.silica,'ppm')}</div>`)}
 </div>${formEnd('Apply settings','apply-settings','check',btn('reset-settings',icon('reset',16)+'Defaults','text-btn muted'))}`)
}
function updatePref(k,v,el){
 if(k==='adjusted')workingSettings.adjusted=v==='adjusted'
 else if(k==='compact')workingPrefs.compact=v==='used'
 else workingPrefs[k]=['step','digits'].includes(k)?Number(v):v
 for(const b of el.parentNode.querySelectorAll('button')){
  b.classList.toggle('selected',el===b)
  b.setAttribute('aria-pressed',String(el===b))
 }
}
function mixStep(){
 const r=data.current,b=calc(r,data.settings),items=itemsOf(b)
 const c=items[step],done=checked.size===items.length
 popup('weigh',safe(r.name),`<div class="progress"><div style="width:${checked.size/items.length*100}%"></div></div>
 <div class="focus-step">${done?`<img width="74" height="76" src="drop.svg" alt=""><h2>Finished concentrate</h2><strong>${weight(b.total,'g')}</strong><p>All ${items.length} ingredients weighed. No more water needed.</p>`:
 `<span>Ingredient ${step+1} of ${items.length}</span>${gem(c.i,c.color)}<h2>${c.name}</h2><p>${c.formula}${c.slurry?' · Slurry':''}</p>
 <strong>${step===0?grams(c.g):mass(c.g)}</strong>
 ${step===0&&!checked.size?'<p>Tare the empty bottle. Add the water once, then weigh each ingredient into the bottle.</p>':
 `<p>Running total if you tared only the empty bottle<br><b>${weight(sum(items.filter(x=>checked.has(x.i)||x===c).map(x=>x.g)),'g')}</b></p>`}
 ${c.purity<1?notice('Weigh the prepared '+fmt(c.purity*100,6)+'% solution. Do not use this weight of dry salt.'):''}
 ${c.over?notice(c.slurry?'This ingredient forms a suspension. Shake before dosing.':'This amount exceeds the workbook solubility limit.'):''}`}</div>
 <div class="dialog-end">${done?btn('reweigh','Start over','btn secondary'):btn('close','Pause','btn secondary')}${btn(done?'close':'next-step',icon('check',18)+(done?'Done':'Weighed'),'btn primary')}</div>`)
}
function recipeText(){
 const r=data.current,b=calc(r,data.settings)
 return [r.name,...itemsOf(b).map(c=>`${c.i<0?grams(c.g):mass(c.g)} ${c.name} (${c.formula})${c.slurry?' · slurry':''}`),`Finished concentrate (water included) ${weight(b.total,'g')}`,...b.list.filter(c=>c.over).map(c=>c.formula+' exceeds the solubility limit.')].join('\n')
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
 pendingSave={kind,id:previous?.id,body:copy(body)}
 popup('save',previous?'Update profile':'Save profile',`
 <div class="stack">
 <label class="field"><span>Profile name</span><span class="input"><input id="save-name" maxlength="100" autocomplete="off" placeholder="e.g. Morning espresso" value="${safe(kind==='recipe'?body.name:previous?.name||'')}"></span></label>
 <label class="field"><span>Notes (optional)</span><span class="control"><textarea rows="3" maxlength="3000" id="notes" placeholder="Coffee, taste, or mixing notes">${safe(previous?.notes||'')}</textarea></span></label></div>
 <p class="caption">${kind==='recipe'?'Saves this concentrate and its dropper settings.':kind==='drink'?'Saves both drinks, their concentrates and base water.':'Saves the water inputs and applies them to both drinks.'} Profiles stay in this browser.</p>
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
 if(kind==='drink')data.mixId=profile.id
 if(kind==='water')data.mixer.water=copy(body)
 const saved=persist()
 close();render();toast(saved?(overwrite?'Profile updated':'Profile saved'):'Saved in this tab only. Export a backup.')
}
function profileCard(p){
 const {kind,id,name,notes,body}=p
 const sym={recipe:'flask',drink:'cup',water:'water'}[kind]
 const caption=kind==='recipe'?`${grams(body.water)} distilled water · ${fmt(body.target,5)} ppm/drop in a ${fmt(body.volume)} mL cup`:kind==='drink'?`A ${fmt(body.volumes[0])} mL · B ${fmt(body.volumes[1])} mL · ${modeName[body.water.mode]}`:modeName[body.mode]
 return `<article data-filter="${safe(keyName(name+notes+(kind==='recipe'?recipeKeywords(body):'')))}" class="card profile-card">
  <div class="line"><span class="type">${icon(sym,18)}${groups[kind]}</span>${ib('ask-delete:'+id,'trash','Delete '+name)}</div>
  <h2>${safe(name)}</h2><p class="caption">${caption}</p>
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
function results(m){
 if(!validMixer(m))throw Error('Use positive drink volumes, valid water values and nonnegative drop counts.')
 const {water}=baseWater(m.water)
 const batches=m.rows.map(row=>calc(row.recipe,data.settings))
 return m.volumes.map((v,j)=>drink(batches.map((batch,i)=>({batch,drops:m.rows[i].drops[j]})),v,water,data.settings))
}
function mixer(){
 const m=data.mixer
 main.innerHTML=sectionTitle('Drink mixer',btn('water',icon('water',19)+'Base water','btn secondary')+saveButton('drink'))+
 `<article class="card mixer-card">
 <div class="line mix-head">${heading('pipette','Concentrates')}${btn('pick',icon('plus',17)+'Add concentrate','text-btn')}</div>
 <p class="hint">Set the water in each cup, then dose it with drops of finished concentrate.</p>
 <div class="mix-grid mix-vol">
 <div>${btn('water',icon('water',18)+modeName[m.water.mode]+icon('down',15),'text-btn')}</div>
 ${m.volumes.map((v,i)=>field(`Drink ${i?'B':'A'} · volume`,'vol.'+i,v,'mL')).join('')}</div>
 ${m.rows.map(({recipe:r,drops},i)=>`
 <div class="mix-grid dose-row">
 <div class="dose-label"><div class="item-info"><b>${safe(r.name)}</b><small>${fmt(r.measured,6)} g/drop</small></div>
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
 <div class="sub">ppm as CaCO₃${data.settings.adjusted?' · Adjusted':''} · ${fmt(sum(m.rows.map(r=>doseWeight(r.recipe,r.drops[j]))),5)} g concentrate</div></section>`).join('')}</div>
 ${res.some(x=>x.raw[7]>50)?notice('Estimated nitrate exceeds 50 mg/L, the WHO drinking-water guideline. Check your base water, stock strength and dose.'):''}
 <section class="card details-box">
 <div class="line ion-head"><h2>${icon('chart',21)}Mineral profile</h2>${selections([['raw','ppm'],['eq','as CaCO₃'],['mg','mg added']],unitView,'display')}</div>
 <div class="table-wrap"><table class="ions"><thead><tr><th>Ion</th><th>Drink A</th><th>Drink B</th></tr></thead><tbody>${ionRows([a[unitView],b[unitView]],(l,i)=>pair(`<span>${l}</span> <small>${symbols[i]}</small>`,a[unitView][i],b[unitView][i]))}</tbody></table></div>
 ${ionNote(a,b)}<p class="caption">Amounts added exclude the base water. Both ppm views include it.</p>
 ${detail('Ratios as CaCO₃',`<table class="ions"><thead><tr><th>Ratio</th><th>Drink A</th><th>Drink B</th></tr></thead><tbody>${symLabels.map((s,i)=>`<tr><th>${s}</th><td>${ratio(a.ratios[i])}</td><td>${ratio(b.ratios[i])}</td></tr>`).join('')}</tbody></table>`)}
 ${detail('Ion mass per drop',`<div class="table-wrap"><table><thead><tr><th>mg/drop</th>${m.rows.map(row=>`<th>${safe(row.recipe.name)}</th>`).join('')}</tr></thead><tbody>${ionRows(perDrop,(l,i)=>`<tr><th>${symbols[i]}</th>${perDrop.map(values=>`<td>${fmt(values[i],7)}</td>`).join('')}</tr>`)}</tbody></table></div>`)}
 </section>`
}
function addToDrink(r){
 if(!validRecipe(r))return toast('Check the recipe inputs first.')
 try{calc(r,data.settings)}catch(e){toast(e.message);return}
 const m=data.mixer
 let row=m.rows.find(x=>JSON.stringify(r)===JSON.stringify(x.recipe))
 if(!row){
  const rr=copy(r)
  if(m.rows.some(x=>x.recipe.name===rr.name)){
   let n=2;while(m.rows.some(x=>x.recipe.name===rr.name.slice(0,84)+' ('+n+')'))n++
   rr.name=rr.name.slice(0,84)+' ('+n+')'
  }
  row={recipe:rr,drops:[0,0]};m.rows.push(row)
 }
 persist();goto('mixer');toast(`${row.recipe.name} is in the mixer`)
}
function showWater(){
 const w=workingWater,ro=w.mode==='ro'
 const waterProfiles=data.profiles.filter(p=>p.kind==='water')
 popup('water','Base water for both drinks',`
 <div class="water-modes">${selections([['pure','Distilled'],['known','Known minerals'],['ro','RO']],w.mode,'water-mode')}</div>
 ${waterProfiles.length?`<div class="tags">${waterProfiles.map(p=>btn('use-water:'+p.id,icon('save',15)+safe(p.name),'tag')).join('')}</div>`:''}
 ${w.mode==='pure'?'<p class="caption">Start both drinks with zero background minerals.</p>':`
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
  case 'jump':document.getElementById(k)?.scrollIntoView({block:'start'});break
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
   if(page==='mixer')addToDrink(rec);else selectRecipe(rec,id)
   break
  }
  case 'new':editRecipe(true);break
  case 'edit':editRecipe();break
  case 'remove-part':editor.recipe.parts[i]=0;editor.order=editor.order.filter(n=>n!==i);$('#parts').innerHTML=editorRows();break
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
   if(editor.startNew)selectRecipe(rec)
   else {data.current=copy(rec);checked.clear();persist();close();calculator()}
   break
  }
  case 'reset':selectRecipe(data.original,data.currentId);toast('Recipe settings restored');break
 case 'resize':resizeBottle();break
 case 'apply-size':{
  const next=previewBottle()
  if(!next)return
  if(next.water===r.water){close();break}
  data.current=next;checked.clear();persist();close();calculator();toast('Bottle size updated');break
 }
  case 'calibrate':calibrationDialog();break
  case 'apply-calibration':{
   const value=measurement()
   if(!positive(value)||!Number.isInteger(calibration.drops)||!positive(calibration.drops))return showError('Enter a valid measurement.')
   r.measured=Number(value.toPrecision(12));if($('#nominalToo').checked){r.nominal=r.measured;checked.clear()}
   persist();close();calculator();break
  }
  case 'set-ppm':{
   const {concentration}=calc(r,data.settings)
   popup('stock','Set unit concentration',`
    ${field('Stock strength as CaCO₃','stock',fmt(concentration,8),'ppm')}
    <div class="well" id="stock-info"></div>
    ${formEnd('Set target','apply-stock')}`)
   previewStock(concentration)
   $('[data-key="stock"]').focus();$('[data-key="stock"]').select();break
  }
  case 'apply-stock':{
   const n=number($('[data-key="stock"]').value)
   if(!positive(n))return showError('Enter a positive concentration.')
   const next={...r,target:Number((n*r.nominal/r.volume).toPrecision(14))}
   calc(next,data.settings);data.current=next;checked.clear();persist();close();calculator();toast('Target per drop updated');break
  }
 case 'theme':
  data.prefs.theme=syncTheme()?'light':'dark'
  persist();header()
  $('[data-action="theme"]').focus({preventScroll:true})
  break
 case 'settings':settings();break
 case 'pref':updatePref(k,j,el);break
 case 'reset-settings':settings(true);break
 case 'apply-settings':{
  if(!validConstants(workingSettings))return showError('Check the binding sites and stock. Malate and citrate must be positive. Silica must be above zero and at most 1,000,000 ppm.')
  if(!validPrefs(workingPrefs))return showError('Use positive values in New recipe defaults.')
  const {unit,...newPrefs}=workingPrefs
  if(['mal','cit','silica'].some(k=>data.settings[k]!==workingSettings[k]))checked.clear()
  data.settings=copy(workingSettings);data.unit=unit;data.prefs=newPrefs
  const saved=persist()
  close();render();toast(saved?'Settings updated':'Settings updated for this tab')
  break
 }
  case 'copy-list':copyText(recipeText(),'Weights copied');break
  case 'copy-config':copyText(config(r),'Recipe code copied');break
  case 'unit':data.unit=k;persist();updateBatch();break
  case 'check':{
   if(checked.has(i))checked.delete(i);else checked.add(i)
   const focus=el.matches(':focus-visible');updateBatch()
   if(focus)$(`[data-action="check:${i}"]`)?.focus({preventScroll:true})
   if(checked.size===itemsOf(calc(r,data.settings)).length)toast('Batch complete')
   break
  }
  case 'clear-steps':checked.clear();updateBatch();break
  case 'reweigh':checked.clear();updateBatch()
  // fall through
  case 'weigh':step=Math.max(0,itemsOf(calc(r,data.settings)).findIndex(x=>!checked.has(x.i)));mixStep();break
  case 'next-step':{
   const list=itemsOf(calc(r,data.settings));checked.add(list[step].i);step=list.findIndex(x=>!checked.has(x.i));updateBatch();mixStep();break
  }
  case 'use':addToDrink(r);break
  case 'shelf':{
   if(!data.shelf)data.shelf=[]
   const add=!data.shelf.includes(i)
   if(add)data.shelf.push(i);else data.shelf=data.shelf.filter(n=>n!==i)
   el.querySelector('.tick').classList.toggle('on',add);el.setAttribute('aria-checked',String(add));shelfCount();persist();break
  }
  case 'mark-all':case 'clear-shelf':data.shelf=a==='mark-all'?compounds.map(c=>c.i):null;persist();shelf();break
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
   const b=calc(rec,data.settings)
   popup('info',safe(rec.name),`<div class="stack"><b>${grams(rec.water)} distilled water</b>${b.list.map(c=>`<div class="part">${gem(c.i,c.color)}${labelMineral(c)}<b>${mass(c.g)}</b></div>`).join('')}<b>${weight(b.total,'g')} finished concentrate</b></div>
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
  case 'apply-water':baseWater(workingWater);m.water=copy(workingWater);persist();close();mixer();break
  case 'display':unitView=k;updateMixer();break
 }
}
document.addEventListener('click',e=>{
 const el=e.target.closest('button[data-action]')
 if(el)try{act(el.dataset.action,el)}catch(error){showError(error.message)}
})
document.addEventListener('input',e=>{
 const el=e.target
 if(el.id==='recipe-name')editor.recipe.name=el.value
 if(el.matches('[data-search],#available'))filterResults()
 if(!el.dataset.key)return
 const [group,k,j]=el.dataset.key.split('.'),n=number(el.value)
 const zero=['dose','water'].includes(group)||group==='s'&&k==='phos'||group==='w'&&k==='tdsOut'
 el.setAttribute('aria-invalid',String(zero?!nonnegative(n):!positive(n)))
 switch(group){
  case 'r':
   data.current[k]=n
   if(k!=='measured'&&k!=='alt')checked.clear()
   updateBatch();persist();break
  case 'part':editor.recipe.parts[k]=n;break
  case 'cal':calibration[k]=n;measurement();break
  case 's':workingSettings[k]=n;break
  case 'pref':workingPrefs[k]=n;break
  case 'stock':previewStock(n);break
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
