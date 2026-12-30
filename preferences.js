import {positive,emptyRecipe} from './model.js?v=20261230a'
const defaultPrefs={theme:'system',readyMalates:false,digits:3,step:1,compact:false,volume:300,water:85,alt:60,nominal:.074,target:4}
function validPrefs(p){
 return p&&(p.readyMalates===undefined||typeof p.readyMalates==='boolean')&&['system','dark','light'].includes(p.theme)&&[2,3,4,5].includes(p.digits)&&[.25,.5,1,2].includes(p.step)&&typeof p.compact==='boolean'&&['volume','water','alt','nominal','target'].every(k=>positive(p[k]))
}
function readData(str){
 // Append the new anhydrous MgSO4 slot in recipes and every nested mixer.
 return JSON.parse(str,(k,v)=>k==='parts'&&Array.isArray(v)&&v.length===29?[...v,0]:v)
}
function customRecipe(p){
 const {water,volume,alt,nominal,target}=p
 return {...emptyRecipe(),water,volume,alt,nominal,target,measured:nominal}
}
export {readData,validPrefs,customRecipe,defaultPrefs}
