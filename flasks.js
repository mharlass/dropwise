// Dropwise • AGPL-3.0 • Original, inline artwork for the recipe selector and bottle.
import {presets} from './model.js'

const tasting = {
 laurentide: ['Bright, floral & tropical', 'Very light roasts, especially pour-over', 'Sunbeam'],
 nordic: ['Crisp, clean & delicate', 'Light-roast filter coffee or espresso', 'Snowcap'],
 espresso: ['Juicy, with lingering fruit', 'Light to medium espresso', 'Pulse'],
 tethys: ['Round, sweet & mellow', 'Chocolatey espresso or darker filter roasts', 'Starlight']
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
const palettes={
 laurentide:['#9e396f','#ff8a89','#ff515f','#d82070','#ffdb95','#ffc53d','#ff7571','#bc5d96'],
 nordic:['#11647b','#66e4d7','#1fc8bd','#097daa','#b1fff2','#73d6ff','#3175d7','#415dab'],
 espresso:['#6d2754','#fa669c','#dd2d7a','#840d52','#ff9d9a','#fb6985','#c63669','#712955'],
 tethys:['#723944','#f6ad51','#ce6528','#813527','#ffdb8d','#f79852','#ce602e','#7c3439'],
 dropwise:['#193f9f','#58c5ff','#317dff','#3e3ad8','#a5eaff','#75a7ff','#4473fd','#27398f']
}
const shapes={
 laurentide:'M83 47V74C83 86 41 96 41 141C41 182 68 198 110 198S179 182 179 141C179 96 137 86 137 74V47Z',
 nordic:'M86 46V78C86 90 44 145 38 163C33 178 42 195 62 195H158C178 195 187 178 182 163C176 145 134 90 134 78V46Z',
 espresso:'M84 48V76C84 89 53 89 48 110C45 125 46 159 50 176Q54 195 78 196H142Q166 195 170 176C174 159 175 125 172 110C167 89 136 89 136 76V48Z',
 tethys:'M83 48V84C83 93 38 91 37 140Q35 193 82 196Q110 200 138 196Q185 193 183 140C182 91 137 93 137 84V48Z',
 dropwise:'M85 45V72C85 87 49 90 47 128L46 160Q47 196 79 196H141Q173 196 174 160L173 128C171 90 135 87 135 72V45Z'
}
const sparkle=(x,y,n,col='#fff')=>`<path fill="${col}" transform="translate(${x} ${y}) scale(${n/10})" d="M0-12Q1-1 10 0Q1 1 0 12Q-1 1-10 0Q-1-1 0-12"/>`
const shine=(cx,cy,r)=>`<circle cx="${cx}" cy="${cy}" r="${r}" fill="white" fill-opacity=".26" stroke="#fff" stroke-opacity=".7" stroke-width="1.25"/><circle cx="${cx-r*.25}" cy="${cy-r*.35}" r="${r*.29}" fill="white"/>`
// The costume sits inside the moving group, so both flask sizes share one design.
function outfit(kind){
 switch(kind){
 case 'laurentide':return `<g stroke-linejoin="round" stroke-linecap="round">
 <g transform="rotate(-12 110 46)" stroke="#ae4e40" stroke-width="2.8">
  <path d="M75 47L79 25Q81 9 107 9Q135 7 140 23L146 46Z" fill="#ffcc47"/>
  <path d="M84 27Q87 14 106 15" stroke="#fff4b0" stroke-width="4" fill="none"/>
  <path d="M78 32Q110 27 142 32L145 44H75Z" fill="#ef5374" stroke-width="2.2"/>
  <path d="M77 36L100 34" stroke="#ff9b94" stroke-width="2.7"/>
  <path d="M52 44Q104 33 166 44C182 48 176 61 162 59Q109 51 56 60C40 63 36 48 52 44Z" fill="#ffb238"/>
  <path d="M47 52Q50 44 108 43M115 43L131 44" fill="none" stroke="#fff3ac" stroke-width="3.6"/>
  <path d="M134 20L140 31L151 35L141 41L136 52L129 41L117 37L128 31Z" fill="#54e5d3" stroke="#206e85" stroke-width="2.4"/>
  <path d="M134 28L131 34L126 36" stroke="#e9fff8" stroke-width="2.6"/>
 </g>
 <g stroke="#206e85" stroke-width="2.65">
  <path d="M133 79Q160 48 182 66L171 71L175 83Q156 74 134 88Z" fill="#24c3bb"/>
  <path d="M133 78Q164 76 176 107L160 103L154 113Q152 96 132 88Z" fill="#50dec9"/>
  <path d="M79 69Q106 78 132 68Q141 67 141 80Q125 97 108 102Q89 92 77 79Q74 73 79 69Z" fill="#28c4bf"/>
  <path d="M82 76Q106 84 127 75M149 72L160 67" stroke="#abfff1" stroke-width="3.3"/>
  <path d="M85 84Q104 91 119 83L108 92Z" fill="#fffdf3" stroke="none"/>
  <path d="M127 72Q133 64 142 70Q149 76 143 84Q137 92 129 86Q123 81 127 72" fill="#75efe0"/>
 </g>
 </g>`
 case 'nordic':return `<path d="M77 46Q73 8 113 12Q143 11 147 46Z" fill="#187caa" stroke="#1b617b" stroke-width="3"/>
 <path d="M90 39Q90 20 106 15M107 42L111 14M128 42Q128 23 117 15" stroke="#7ee8e3" stroke-width="4" fill="none"/>
 <path d="M76 37Q110 30 146 37Q155 38 153 51Q151 59 141 56Q111 52 79 57Q68 57 68 47Q67 38 76 37" fill="#f3ffff" stroke="#23668e" stroke-width="3"/>
 <path d="M81 43V50M96 42V49M111 41V48M126 42V49M141 43V50" stroke="#abdcec" stroke-width="3" stroke-linecap="round"/>
 <circle cx="114" cy="13" r="11" fill="#eeffff" stroke="#2478a1" stroke-width="2.5"/><path d="M108 12L112 8" stroke="#a3e6ee" stroke-width="3" stroke-linecap="round"/>
 <g transform="translate(78 61) rotate(12)" stroke="#276fbd" stroke-width="2"><path d="M0 10Q-3 54-41 47L-34 34L-40 24Q-19 34-12 5" fill="#3baae8"/><path d="M-33 28L-29 45M-25 29L-20 43" stroke="white" stroke-width="4"/></g>
 <path d="M83 67Q110 74 138 64Q145 64 146 75Q146 85 134 86Q104 93 79 84Q70 79 75 69Z" fill="#4aabf2" stroke="#24659c" stroke-width="2.6"/>
 <path d="M91 72L89 84M99 73L97 85M129 72L131 84" stroke="white" stroke-width="4"/>`
 case 'espresso':return `<g stroke-linejoin="round" stroke-linecap="round">
 <g stroke="#432575" stroke-width="3">
  <path d="M70 56C60 4 103 5 118 7Q158 10 154 62L141 60Q143 20 117 20Q80 16 82 56Z" fill="#8655ed"/>
  <path d="M74 34Q79 7 116 11" stroke="#f8caff" stroke-width="3.8"/>
  <path d="M136 22Q146 29 147 47" stroke="#b48bff" stroke-width="3.2"/>
  <rect x="74" y="46" width="15" height="38" rx="7.5" fill="#48226a" transform="rotate(-7 81 65)"/>
  <rect x="131" y="46" width="15" height="38" rx="7.5" fill="#48226a" transform="rotate(7 138 65)"/>
  <g transform="rotate(-8 64 64)">
   <rect x="46" y="39" width="33" height="50" rx="14" fill="#7243d7"/>
   <rect x="51" y="43" width="23" height="39" rx="10" stroke="none" fill="#ad7aff"/>
   <path d="M56 50Q59 45 67 47" stroke="#fce8ff" stroke-width="3"/>
   <path d="M42 62L55 52L55 76L42 70Q36 66 42 62" fill="#ed69be"/>
   <path d="M65 47L50 68H61L56 83L76 59H65L72 47Z" fill="#ffe857" stroke-width="2"/>
  </g>
  <g transform="rotate(8 155 63)">
   <rect x="146" y="43" width="25" height="44" rx="11" fill="#8355eb"/>
   <path d="M154 49Q163 46 164 56V64" stroke="#e4b7ff" stroke-width="3"/>
   <path d="M170 55Q183 55 180 72Q179 77 170 77Z" fill="#f35bb1"/>
  </g>
 </g>
 <path d="M83 76Q112 82 137 76Q143 75 144 87Q146 98 111 100Q76 97 76 88Q77 76 83 76" fill="#774ce3" stroke="#45226f" stroke-width="2.7"/>
 <path d="M83 84Q109 91 138 84" stroke="#f4b4ff" stroke-width="3.5"/>
 <path d="M99 77L115 77L108 87H119L101 107L105 93H96Z" fill="#ffea62" stroke="#56256e" stroke-width="2.2"/>
 <path d="M32 36L41 49M21 57L35 60M182 46L193 40" stroke="#fff" stroke-width="4"/>
 </g>`
 case 'tethys':return `<g stroke-linejoin="round" stroke-linecap="round">
 <g stroke="#443575" stroke-width="2.8">
  <path d="M75 48C71 14 92 9 118 9Q157 5 173 45Q155 35 141 35L143 51Z" fill="#8061d5"/>
  <path d="M135 21Q160 25 171 43Q153 36 142 37L138 29" fill="#553aa5" stroke-width="2.4"/>
  <path d="M84 30Q89 16 111 15" stroke="#c6a9ff" stroke-width="3.6"/>
  <path d="M73 40Q108 32 143 44Q152 47 148 58Q146 65 134 61Q102 53 73 59Q63 61 63 51Q63 42 73 40" fill="#e1d5ff"/>
  <path d="M69 51Q69 44 94 44" stroke="#fff9ff" stroke-width="4"/>
  <path d="M124 15Q110 23 122 32Q130 37 137 30Q132 42 119 39Q105 36 109 23Q113 14 124 15" fill="#ffe384" stroke-width="1.6"/>
  <path d="M172 42L175 57" stroke="#6b4bb8" stroke-width="3.5"/>
  <path d="M175 47L180 56L191 57L184 65L186 76L175 71L165 76L166 65L159 57L170 56Z" fill="#ffd46a" stroke="#a75433" stroke-width="2.3"/>
  <path d="M175 54L173 60L168 60" stroke="#fff6b8" stroke-width="2.6"/>
 </g>
 ${sparkle(101,28,5)}${sparkle(141,18,4,'#ffec93')}
 <g stroke="#443575" stroke-width="2.7">
  <path d="M80 68Q106 81 140 70C151 66 158 85 146 92Q122 105 93 98Q63 94 71 80Z" fill="#956cd9"/>
  <path d="M81 64Q91 62 117 74Q136 81 145 79Q153 80 152 89Q150 103 123 99Q83 94 73 82Q67 70 81 64Z" fill="#ad8bec"/>
  <path d="M79 72Q84 67 103 76M110 79L119 82" stroke="#ead5ff" stroke-width="3.6"/>
  <path d="M80 84L84 77L88 84L96 87L88 91L84 99L80 91L72 87Z" fill="#ffe594" stroke-width="2.2"/>
 </g></g>`
 default:return sparkle(142,42,15,'#fece50')
 }
}
const eye=(x,y)=>`<g transform="translate(${x} ${y})"><ellipse rx="7.5" ry="10"/><circle cx="-2" cy="-4" r="3" fill="#fff"/><circle cx="2" cy="3" r="1.4" fill="#c8eaff"/></g>`
function face(kind){
 const warm=kind==='tethys',wink=kind==='espresso',ice=kind==='nordic'
 const ink=ice?'#07394f':warm?'#431e24':kind==='dropwise'?'#102471':'#521b43'
 const curve=d=>`<path d="${d}" fill="none" stroke="${ink}" stroke-linecap="round" stroke-width="4.5"/>`
 return `<g class="expression" fill="${ink}" transform="translate(0 ${ice?6:1})">
 <g fill="${ice?'#fa95a5':warm?'#ff995d':'#ffb1b9'}" opacity=".96"><ellipse cx="74" cy="156" rx="10" ry="5.5"/><ellipse cx="146" cy="156" rx="10" ry="5.5"/></g>
 <g class="eyes">${warm?curve('M78 142q7 12 15 0M127 142q7 12 15 0'):eye(86,143)+(wink?curve('M141 138l-11 6 11 5'):eye(134,143))}</g>
 ${warm||ice?curve('M101 152q9 12 18 0'):'<path d="M99 151Q110 155 121 151C121 173 99 173 99 151"/><path d="M103 163Q110 155 118 163Q111 171 103 163" fill="#ff96a0"/>'}
 </g>`
}
let serial=0
export function flask(info,small=false){
 const kind=info.kind, id='flask-'+(++serial)
 const [ink,top,mid,low,glow,cap,band,deep]=palettes[kind]
 const body=shapes[kind], ice=kind==='nordic'
 const shade=(key,a,b,c,x=0)=>`<linearGradient id="${id}-${key}" x1="0" x2="${x}" y1="0" y2="1"><stop stop-color="${a}"/><stop offset=".58" stop-color="${b}"/><stop offset="1" stop-color="${c}"/></linearGradient>`
 const fill=k=>`url(#${id}-${k})`
 const outside=ice?`<g transform="translate(57 33)" stroke="#fff" stroke-width="2.6" stroke-linecap="round">
 <path d="M0-15V15M-13-7.5L13 7.5M13-7.5L-13 7.5M-4-10L0-7L4-10M-4 10L0 7L4 10M-11-2L-6-3L-7-8M11 2L6 3L7 8M7-8L6-3L11-2M-7 8L-6 3L-11 2"/></g>`:''
 const glint=ice?'M92 101L62 156':'M84 101Q61 110 59 133'
 const particles=[0,1,2,3,4,5].map(i=>`<i style="--dx:${[-78,55,-32,7,80,40][i]}px;--dy:${[-80,-101,-115,-90,-55,-68][i]}px;--delay:${i*41}ms"></i>`).join('')
 return `<button type="button" class="flask-button${small?' mini':''}" data-action="animate" aria-label="Animate the ${info.character} flask" title="Tap to animate">
 <svg class="flask-art" aria-hidden="true" viewBox="0 0 220 222" fill="none" xmlns="http://www.w3.org/2000/svg">
 <defs>
 ${shade('glass','#ffffff','#e3f8ff','#b3dcff',.85)}${shade('syrup',top,mid,low,.17)}${shade('lid',cap,band,deep,.23)}
 <clipPath id="${id}-cut"><path d="${body}"/></clipPath>
 </defs>
 <ellipse class="character-shadow" cx="110" cy="204" rx="63" ry="7" fill="${ink}" opacity=".17"/>
 <g class="star-ring">${outside}${sparkle(190,95,11)}${sparkle(25,139,8)}${sparkle(29,70,6,glow)}${sparkle(192,163,6,cap)}
 ${shine(28,101,6)}${shine(183,32,5)}${shine(198,126,3)}</g>
 <g class="mascot">
 <g fill="${fill('glass')}" stroke-linejoin="round"><path d="${body}" stroke="#fff" stroke-width="8"/><path d="${body}" stroke="${ink}" stroke-width="3.3"/></g>
 <g clip-path="${fill('cut')}">
  <g transform="translate(5.5 4) scale(.95 .949)" clip-path="${fill('cut')}">
   <path d="${body}" fill="${top}" opacity=".18"/>
   <g class="liquid">
    <path d="M15 122Q59 99 100 113T206 109V222H15Z" fill="${glow}"/>
    <path d="M15 114Q65 132 109 118T206 119V223H15Z" fill="${fill('syrup')}"/>
    <path d="M15 114Q65 132 109 118T206 119" stroke="white" opacity=".8" stroke-width="2.5"/>
   </g>
   <path d="M46 174Q121 210 163 145Q173 118 157 93L198 159L160 205H62Z" fill="${low}" opacity=".28"/>
   <path d="M45 175Q110 208 173 166" stroke="${glow}" opacity=".48" stroke-width="4"/>
   ${shine(130,100,6)}${shine(95,124,3)}${shine(116,94,3)}${shine(76,173,4)}${shine(154,173,6)}
  </g>
  <g stroke="white" stroke-linecap="round"><path d="M95 60V75" stroke-width="5"/><path d="${glint}" stroke-width="7" opacity=".86"/><path d="M153 109l7 12" stroke-width="4" opacity=".68"/></g>
 </g>
 <g stroke="${ink}" stroke-width="3.2">
 <path d="M93 50L90 28Q89 18 98 18H123Q133 18 132 29L128 50Z" fill="${fill('lid')}"/>
 <rect x="75" y="41" width="70" height="18" rx="8" fill="${fill('glass')}"/>
 </g>
 <path d="M84 48H126M99 24h18" stroke="white" opacity=".75" stroke-width="4" stroke-linecap="round"/>
 ${outfit(kind)}
 ${face(kind)}
 ${sparkle(139,174,6,glow)}${sparkle(98,109,5)}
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
