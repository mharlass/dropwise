 
const lines={
 moon:'M20.9 13.6A9 9 0 0 1 10.4 3.1a9 9 0 1 0 10.5 10.5Z',
 sun:'M17 12a5 5 0 1 1-10 0 5 5 0 0 1 10 0ZM12 2v2m0 16v2M2 12h2m16 0h2M4.93 4.93l1.42 1.42m11.3 11.3 1.42 1.42M4.93 19.07l1.42-1.42m11.3-11.3 1.42-1.42',
 calculator:'M6 2h12a2 2 0 0 1 2 2v16a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2ZM8 6.8h8M8 11h.2M12 11h.2M16 11h.2M8 14.6h.2M12 14.6h.2M16 14.6v3.6M8 18.2h.2M12 18.2h.2',
 flask:'M8 3h8M10 3v6L3.8 19Q2.6 21 5 21h14q2.3 0 1.2-2L14 9V3M7 14q2-1 5 0t5 0',
 cup:'M3 9h14v5q0 7-7 7t-7-7ZM17 10h2a3 3 0 1 1 0 6h-2M6 3v2m4-2v2m4-2v2',
 folder:'M3 6a2 2 0 0 1 2-2h5l2 3h7a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2Z',
 book:'M12 6Q8 3 2 5v15q6-2 10 1 4-3 10-1V5q-6-2-10 1Zm0 0v15',
 box:'M12 2 2.8 7v10l9.2 5 9.2-5V7L12 2ZM3 7l9 5 9-5M12 12v10M7.5 4.5l9 5',
 settings:'M9.6 3.5 10 2h4l.5 2a8 8 0 0 1 3 1.7l2-.5 2 3.5-1.6 1.4a8 8 0 0 1 0 3.8l1.6 1.4-2 3.5-2-.5a8 8 0 0 1-3 1.7l-.5 2h-4l-.5-2a8 8 0 0 1-3-1.7l-2 .5-2-3.5 1.6-1.4a8 8 0 0 1 0-3.8L2.5 8.7l2-3.5 2 .5a8 8 0 0 1 3-1.7ZM15.5 12a3.5 3.5 0 1 1-7 0 3.5 3.5 0 0 1 7 0Z',
 sliders:'M3 6h4m4 0h10M3 12h10m4 0h4M3 18h4m4 0h10M7 6a2 2 0 1 0 4 0 2 2 0 1 0-4 0Zm6 6a2 2 0 1 0 4 0 2 2 0 1 0-4 0Zm-6 6a2 2 0 1 0 4 0 2 2 0 1 0-4 0Z',
 save:'M5 5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16l-7-4.5L5 21Z',
 import:'M12 3v12m-5-5 5 5 5-5M3 15v4a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-4',
 upload:'M12 15V3m-5 5 5-5 5 5M3 15v4a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-4',
 drop:'M12 2C10 6 4.5 11 4.5 14.5a7.5 7.5 0 1 0 15 0C19.5 10.5 14 6 12 2ZM8 14q0 3 3 4',
 pipette:'M3 21l.8-4.4L14.2 6.2l3.6 3.6L7.4 20.2ZM12 4l8 8M14.4 6.4l3.1-3.1a2.3 2.3 0 0 1 3.2 3.2l-3.1 3.1M7 14h6',
 reset:'M3.3 4v5h5m-5 0a9 9 0 1 1 .6 7',
 down:'m6 9 6 6 6-6',right:'m9 6 6 6-6 6',plus:'M5 12h14M12 5v14',minus:'M5 12h14',close:'M6 6l12 12M6 18 18 6',
 edit:'m4 16 12-12a2.8 2.8 0 0 1 4 4L8 20l-5 1ZM14 6l4 4',
 list:'M10 6h11M10 12h11M10 18h11M2 5.5l1.5 1.8L6.5 4M2 11.5l1.5 1.8 3-3.3M2 17.5l1.5 1.8 3-3.3',
 copy:'M10 8h9q2 0 2 2v9q0 2-2 2h-9q-2 0-2-2v-9q0-2 2-2ZM15 5V4q0-1-2-1H5q-2 0-2 2v8q0 2 2 2h.2',
 check:'m4.5 12 5 5L20 6.5', trash:'M3 6h18M9 6V3h6v3M5 6l1 14q0 1 2 1h8q2 0 2-1l1-14M10 10v7m4-7v7',
 chart:'M4 20V10m5 10V4m5 16v-7m5 7V7',
 search:'M18 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 0 1 15 0ZM16 16l5 5',
 scale:'M6 3h12q3 0 3 3v12q0 3-3 3H6q-3 0-3-3V6q0-3 3-3Zm1 5q5-3 10 0l-2 4H9Zm5 4 1-3',
 info:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0ZM12 11v5m0-9v.3',
 warn:'M10 4q2-3 4 0l8 14q1 2-2 2H4q-3 0-2-2ZM12 9v4m0 3v.2',
 water:'M2 7q2-3 5.2 0t5.2 0 5.2 0Q20 9 22 7M2 12q2-3 5.2 0t5.2 0 5.2 0q2.4 2 4.4 0M2 17q2-3 5.2 0t5.2 0 5.2 0q2.4 2 4.4 0'
}
function icon(name,size=20){
 return `<svg class="icon" aria-hidden="true" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><path d="${lines[name]}"/></svg>`
}
const palettes={purple:['#e4d7ff','#b999ff','#8d65ee','#683dd3'],teal:['#b8f4e3','#65e8c1','#35bf9c','#20988d'],sky:['#d0ecff','#96d1ff','#5ca0fa','#4075de'],pink:['#ffd4c3','#ffad8b','#ff8162','#e65441'],yellow:['#ffefad','#ffda67','#ffb42b','#ed8c20']}
function gem(i,color){
 if(i===-1)return `<svg fill="none" class="gem" aria-hidden="true" viewBox="0 0 40 40"><path fill="#3281fa" d="M20 2C16 9 7 18 7 25a13 13 0 1 0 26 0C33 18 24 9 20 2"/><path fill="#73c9ff" d="M20 2C16 9 7 18 7 25q0 6 4 9 13-6 14-24Z"/><path d="M12.5 23q.6-3 5-8" stroke="#fff" stroke-linecap="round" stroke-width="3"/></svg>`
 const [a,b,c,d]=palettes[color]
 const cube=(x,y,r,k)=>`<g transform="translate(${x} ${y}) rotate(${r}) scale(${k})"><path fill="${a}" d="M0 5 10 0 20 5 10 11Z"/><path fill="${b}" d="M0 5 10 11V23L0 17Z"/><path fill="${c}" d="M10 11 20 5V17L10 23Z"/><path d="m1 5 9 6 9-6M10 11v10" stroke="white" opacity=".8"/></g>`
 const shard=(x,y,r,k)=>`<g transform="translate(${x} ${y}) rotate(${r}) scale(${k})"><path fill="${b}" d="M0 0-9-5-8-25 0-34 7-26 8-7Z"/><path fill="${a}" d="M-8-25 0-34 1-19Z"/><path fill="${c}" d="M7-26 1-19 0 0 8-7Z"/><path fill="${d}" opacity=".72" d="M0 0 8-7 6-14Z"/><path fill="${b}" d="M0-34 1-19 7-26Z"/><path stroke="white" d="M-7-25 1-19 6-25M1-19 0-3" opacity=".7"/></g>`
 return `<svg fill="none" class="gem" viewBox="0 0 42 42" aria-hidden="true">${[3,4,6,7,10].includes(i)?cube(2,12,-7,1.08)+cube(23,18,8,.95)+cube(19,1,7,.6):[8,9,22,23,24].includes(i)?`<path fill="${b}" d="M1 30 9 17 20 9 33 16 41 30 23 37 10 35Z"/><path fill="${c}" d="m1 30 15-3 7 10-13-2Zm22 7 9-16 9 9Z"/><path fill="${a}" d="M1 30 9 17 20 9 33 16 24 15 16 27Z"/><path fill="${d}" d="m33 16 8 14-9-9Z"/><path fill="#fff" d="m12 18 7-6-3 6Z"/><circle fill="${c}" cx="5" cy="12" r="2"/><circle fill="${b}" cx="36" cy="10" r="2.3"/>`:shard(20,37,-31,.8)+shard(19,38,10,1.05)+shard(23,39,42,.73)+shard(16,39,-6,.48)}</svg>`
}
function waves(){
 return `<svg class="waves" viewBox="0 0 560 190" preserveAspectRatio="none" fill="none" aria-hidden="true">
 <path fill="#83d9ff" opacity=".48" d="M112 190C271 183 225 108 371 127S468 27 560 46V190Z"/>
 <path fill="#6ba6ff" opacity=".39" d="M184 190C280 122 343 192 430 112Q486 60 560 94V190Z"/>
 <path fill="#4590ff" opacity=".54" d="M263 190C389 89 444 222 560 94V190Z"/>
 <path d="M133 190C300 173 229 125 379 143S490 50 560 68" stroke="white" stroke-width="1.7" opacity=".74"/>
 <path fill="#407df4" opacity=".43" d="M291 190Q366 160 447 165T560 135V190Z"/></svg>`
}

export {icon,gem,waves}
