// Dropwise • AGPL-3.0 • Original, inline artwork for the recipe selector and bottle.
import {presets} from './model.js'

const tasting = {
 laurentide: ['Bright, floral & tropical', 'Very light roasts, especially pour-over', 'Blush'],
 nordic: ['Crisp, clean & delicate', 'Light-roast filter coffee or espresso', 'Glacier'],
 espresso: ['Juicy, with lingering fruit', 'Light to medium espresso', 'Dash'],
 tethys: ['Round, sweet & mellow', 'Chocolatey espresso or darker filter roasts', 'Hush']
}
const general = [
 ['Balanced hardness & buffer','An all-in-one dose for filter or espresso'],
 ['Bright, with silicate','Light-roast filter coffee'],
 ['Magnesium hardness','Adding hardness to low-mineral water'],
 ['Calcium hardness','Adding calcium to low-mineral water'],
 ['Calcium & sulfate','Adjusting hardness with a calcium slurry'],
 ['Bicarbonate buffer','Softening sharp acidity in a cup'],
 ['Malate buffer','Adjusting alkalinity with malate'],
 ['Silica dispersion','Comparing mouthfeel in filter or espresso']
]
// Match the actual recipe, even if a profile was renamed. The two editions have
// different row orders. A custom formula should never inherit a preset's taste notes.
const families=['laurentide','nordic','espresso','tethys','laurentide','nordic','tethys','espresso']
export function identity(recipe){
 const index=presets.findIndex(p=>p.parts.every((n,i)=>n===recipe.parts[i]))
 const kind=families[index-8]||'dropwise'
 const [taste,pair,character='Blue glass']=tasting[kind]||general[index]||['Custom blend','Experiment with a dose in Drink impact']
 const group=index<0?'Custom':index<8?'Original':index<12?'Round 2 DIY':'Anhydrous'
 return {kind,taste,pair,character,group,index}
}
// Bottle profiles and the four "Pure glass" colorways. Each dropper uses its
// liquid colors for the collar and its outline color for the rubber bulb.
const bottles={
 laurentide:{
  ink:'#893247',top:'#ffbb64',mid:'#ff725f',low:'#d9376a',light:'#ffeaae',face:'#552338',
  body:'M82 61V76C82 87 50 86 50 121V168Q50 202 84 202H132Q166 202 166 168V121C166 86 134 87 134 76V61Z',
  glint:'M82 91Q61 99 61 119'
 },
 nordic:{
  ink:'#0e4b66',top:'#a9f7f0',mid:'#2bc9c1',low:'#087f9d',light:'#c9fcff',face:'#0d3856',
  body:'M82 61V76C82 85 60 88 57 109L45 178Q41 201 64 201H152Q175 201 171 178L159 109C156 88 134 85 134 76V61Z',
  glint:'M80 91Q69 97 67 110L64 127'
 },
 espresso:{
  ink:'#651738',top:'#ff9fb2',mid:'#e54176',low:'#9e1545',light:'#ffbd97',face:'#4a1235',
  body:'M82 61V74C82 86 48 85 48 113V177Q48 201 73 201H143Q168 201 168 177V113C168 85 134 86 134 74V61Z',
  glint:'M77 91Q57 102 58 122'
 },
 tethys:{
  ink:'#653930',top:'#ffd487',mid:'#da8840',low:'#9b492c',light:'#ffe5ab',face:'#452533',
  body:'M82 61V82C82 94 42 89 42 128V164Q42 201 81 201H135Q174 201 174 164V128C174 89 134 94 134 82V61Z',
  glint:'M78 97Q53 103 53 127'
 },
 dropwise:{
  ink:'#193f9f',top:'#58c5ff',mid:'#317dff',low:'#3e3ad8',light:'#a5eaff',face:'#102471',
  body:'M82 61V75C82 87 48 90 46 123V163Q46 201 78 201H138Q170 201 170 163V123C168 90 134 87 134 75V61Z',
  glint:'M81 93Q58 105 58 126'
 }
}

const sparkle=(x,y,r,color='#fff')=>`<path fill="${color}" transform="translate(${x} ${y}) scale(${r})" d="M0-1 .27-.27 1 0 .27.27 0 1-.27.27-1 0-.27-.27Z"/>`
const bubble=(cx,cy,r)=>`<circle cx="${cx}" cy="${cy}" r="${r}" fill="#fff" stroke="#fff" stroke-width="1.3" opacity=".42"/><circle cx="${cx-r*.28}" cy="${cy-r*.3}" r="${r*.28}" fill="#fff"/>`

// Keep the eyes in their own group so a blink doesn't squash the cheeks or mouth.
function expression(kind,ink){
 const sleepy=kind==='tethys', ice=kind==='nordic'
 const curve=(d,w)=>`<path d="${d}" stroke="${ink}" stroke-width="${w}"/>`
 const eye=x=>sleepy?curve(`M${x-8}-3q7 13 16 0`,4.4)
  :kind==='espresso'&&x>0?curve('M33-6L21 1L33 6',4.5)
  :`<ellipse cx="${x}" rx="6.6" ry="9" fill="${ink}"/><circle cx="${x-1.6}" cy="-3.3" r="2.45" fill="#fff"/>`
 const grin=`<path d="M-10 9Q0 13 10 9Q9 23 0 23Q-10 22-10 9Z" fill="${ink}" stroke="${ink}" stroke-width="1.5"/>
  <path d="M-7 19Q0 13 7 19Q0 26-7 19" fill="#ff97a8"/>`
 return `<g class="expression" transform="${ice?'translate(108 151) scale(.95)':'translate(108 146)'}">
  <g fill="#ffb4bc" opacity=".88"><ellipse cx="-38" cy="11" rx="9" ry="5"/><ellipse cx="38" cy="11" rx="9" ry="5"/></g>
  <g class="eyes">${eye(-24)}${eye(24)}</g>
  ${sleepy||ice?curve('M-9 10Q0 21 9 10',4):grin}
 </g>`
}

function dropper(ink,collar){
 const bulb='M86 46C92 35 90 27 91 19C93 0 123 0 125 19C126 27 124 35 130 46Z'
 return `<g class="dropper" stroke="${ink}">
  <path d="${bulb}" fill="${ink}" stroke="white" stroke-width="6"/>
  <path d="${bulb}" fill="${ink}" stroke-width="2.6"/>
  <path d="M98 23Q98 13 106 13" stroke="white" stroke-width="4.3" opacity=".68"/>
  <path d="M98 30v2" stroke="white" stroke-width="4" opacity=".38"/>
  <rect x="76" y="58" width="64" height="13" rx="6" fill="#f3faff" stroke-width="2.8"/>
  <rect x="72" y="41" width="72" height="24" rx="6" fill="${collar}" stroke-width="3"/>
  <path d="M79 48v10m8-10v10m8-10v10m8-10v10m10-10v10m8-10v10m8-10v10m8-10v10" opacity=".48" stroke-width="2.8"/>
  <path d="M79 46H101" stroke="white" opacity=".84" stroke-width="3.3"/>
 </g>`
}

let serial=0
export function flask(info,small=false){
 const kind=info.kind, id='flask-'+(++serial)
 const {body,glint,ink,top,mid,low,light,face}=bottles[kind]
 const fill=key=>`url(#${id}-${key})`
 const gradient=(key,colors,x)=>`<linearGradient id="${id}-${key}" x2="${x}" y2="1">${colors.map((c,i)=>`<stop offset="${i/(colors.length-1)}" stop-color="${c}"/>`).join('')}</linearGradient>`
 const particles=[0,1,2,3,4,5].map(i=>`<i style="--dx:${[-78,55,-32,7,80,40][i]}px;--dy:${[-80,-101,-115,-90,-55,-68][i]}px;--delay:${i*41}ms"></i>`).join('')
 return `<button type="button" class="flask-button${small?' mini':''}" data-action="animate" aria-label="Animate the ${info.character} dropper bottle" title="Tap to animate">
 <svg class="flask-art" aria-hidden="true" viewBox="0 0 216 222" fill="none" stroke-linecap="round" stroke-linejoin="round" xmlns="http://www.w3.org/2000/svg">
 <defs>
  ${gradient('glass',['#fff','#f3faff',light,'#cff2fa'],.86)}
  ${gradient('liquid',[top,mid,low],.33)}
  ${gradient('collar',[light,mid,low],.35)}
  <clipPath id="${id}-cut"><path d="${body}"/></clipPath>
 </defs>
 <ellipse class="character-shadow" cx="108" cy="209" rx="58" ry="6" fill="${ink}" opacity=".13"/>
 <g class="star-ring">${sparkle(38,68,8,top)}${sparkle(191,113,10)}${sparkle(23,158,6)}${bubble(174,49,6)}${bubble(31,108,4)}</g>
 <g class="mascot">
  <path d="${body}" stroke="#fff" stroke-width="8"/>
  <path d="${body}" fill="${fill('glass')}" stroke="${ink}" stroke-width="3.3"/>
  <g clip-path="${fill('cut')}">
   <path class="pipette" d="M101 63V165L105 177H111L115 165V63Z" stroke="${ink}" stroke-opacity=".46" stroke-width="2.6" fill="${top}" fill-opacity=".52"/>
   <path d="M106 70V131" stroke="#fff" stroke-width="4"/>
   <g transform="translate(5.4 4.7) scale(.95 .949)" clip-path="${fill('cut')}">
    <g class="liquid">
     <path d="M5 114Q76 86 110 108T215 94V220H5Z" fill="${light}"/>
     <path d="M10 111Q62 127 106 111T207 111V224H10Z" fill="${fill('liquid')}" stroke="#fff" stroke-width="2.1"/>
    </g>
    <path d="M34 164Q138 211 181 114V208H35Z" fill="${low}" opacity=".2"/>
    <path d="M39 170Q110 211 182 162" stroke="${light}" stroke-width="4" opacity=".46"/>
    ${bubble(76,179,4.2)}${bubble(146,171,5)}${bubble(135,111,3)}${bubble(94,103,4)}
   </g>
   <path d="${glint}" stroke="#fff" stroke-width="6" opacity=".78"/>
   <path d="M91 72V78" stroke="#fff" stroke-width="4.8"/>
  </g>
  ${dropper(ink,fill('collar'))}
  ${expression(kind,face)}
  ${sparkle(133,180,6,light)}
 </g></svg>
 <span class="flask-fx" aria-hidden="true">${particles}</span></button>`
}
const moves=['hop','spin','bubbles','hearts','dance']
let remaining=[],last
const timers=new WeakMap()
export function animateFlask(button){
 // Deal all five reactions in random order before reusing one.
 if(!remaining.length)remaining=moves.slice()
 const options=remaining.filter(m=>m!==last)
 const move=options[Math.floor(Math.random()*options.length)]
 remaining=remaining.filter(m=>m!==move)
 last=move
 clearTimeout(timers.get(button))
 delete button.dataset.move
 void button.offsetWidth
 button.dataset.move=move
 timers.set(button,setTimeout(()=>{delete button.dataset.move;timers.delete(button)},1460))
}
