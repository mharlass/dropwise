
// Independent reference engine. Inputs are formula strings extracted from the XLSX.
// No app code, approximations of cell expressions or eval() in this file.
import fs from 'node:fs'
const fx=JSON.parse(fs.readFileSync(new URL('formulas.json',import.meta.url)))
const seq=(n,start=0)=>Array.from({length:n},(_,i)=>i+start)
const col=n=>(n>26?col(Math.floor((n-1)/26)):'')+String.fromCharCode((n-1)%26+65)
const inputs=seq(29).map(i=>col(15+i*2)+'10')
const grams=seq(29).map(i=>col(16+i*2)+'10')
const io=seq(12).map(i=>col(2+i))
const sol=seq(23).map(i=>col(94+i*2)+'10')
const solIndexes=[0,1,2,3,5,6,8,9,10,12,14,15,16,17,18,19,20,21,22,23,24,25,26]
const series=(k,n,start)=>seq(n,start).map(i=>k+i)
const op={'+':(a,b)=>a+b,'-':(a,b)=>a-b,'*':(a,b)=>a*b,'/':(a,b)=>a/b,'=':(a,b)=>a===b,'>=':(a,b)=>a>=b,'&':(a,b)=>String(a)+String(b)}
const level={'=':1,'>=':1,'&':2,'+':3,'-':3,'*':4,'/':4}
const fixed=new Intl.NumberFormat('en-US',{useGrouping:false,maximumFractionDigits:2,minimumFractionDigits:2}).format
function compile(s,tab){
 const text=s.replaceAll("'Recipe Creator'!",'r!').replaceAll('Calculator!','c!').replaceAll('$','')
 const t=text.match(/"[^"]*"|[rc]![A-Z]+\d+|[A-Z]+\d*|null|\d+(?:\.\d+)?|>=|\S/g)
 let i=0
 function take(k){if(t[i++]!==k) throw Error(`Expected ${k} in ${s}`)}
 function atom(){
  const v=t[i++]
  if(v==='('){const a=expr(1);take(')');return a}
  if(v[0]==='"')return ()=>v.slice(1,-1)
  if(/^\d/.test(v)){const value=Number(v);return ()=>value}
  if(v==='null')return ()=>0
  if(v==='TRUE')return ()=>true
  if(t[i]==='('){
   i++
   const list=[expr(1)]
   while(t[i]===','){i++;list.push(expr(1))}
   take(')')
   const [a,b,c]=list
   if(v==='IF')return o=>a(o)?b(o):c(o)
   if(v==='ISBLANK')return o=>a(o)==null
   if(v==='TEXT'&&b()==='0.00')return o=>fixed(a(o))
   if(v==='SUM')return o=>{let z=0;for(const f of list)z+=f(o);return z}
   throw Error('Unsupported function '+v)
  }
  if(!/^(?:[rc]!)?[A-Z]+\d+$/.test(v))throw Error('Unknown reference '+v)
  const [p,k]=v.includes('!')?v.split('!'):[tab,v]
  return o=>o[p][k]
 }
 function expr(min){
  let x=atom()
  while(level[t[i]]>=min){
   const f=t[i++],left=x,fn=op[f],right=expr(level[f]+1)
   x=o=>fn(left(o),right(o))
  }
  return x
 }
 const result=expr(1)
 if(i!==t.length)throw Error('Incomplete calculation '+s)
 return result
}
const compiled=Object.fromEntries(Object.entries(fx).map(([k,v])=>[k,Object.fromEntries(Object.entries(v).map(([a,s])=>[a,compile(s,k==='c'?'c':'r')]))]))
function run(o,tab,keys){
 for(const a of keys)o[tab][a]=compiled[tab][a](o)
}
function constants(s){return {AC2:s.mal,AC3:s.cit,AC4:s.phos,AC5:s.silica}}
// 'legacy' reproduces the older anhydrous sheet's BP10 only for its saved recipes.
// Synthetic cases include the v1.5.13 metasilicate and a second MgSO4 form.
// The two R cells contribute independently to the mass balance. Q is their
// sum for ratios and ions. The workbooks each allow just one R form per row.
function bottle(p,s,legacy=false){
 const r={...constants(s),BY10:p.volume,BZ10:p.target,CA10:p.alt,CC10:p.water,CE10:p.nominal,CF10:p.measured,CJ10:0}
 const o={r}
 for(let i=0;i<29;i++)r[inputs[i]]=p.parts[i]
 run(o,'r',['CH10','CI10','CG10','CB10'])
 const anh=p.parts[29],hydrate=p.parts[1]
 let matched=false,h,a
 for(let iteration=0;iteration<2000;iteration++){
  const prior=r.CJ10
  r.Q10=hydrate
  run(o,'r',grams)
  if(legacy)r.BP10=compiled.anhydrous.BP10(o)
  h=r.R10
  r.Q10=anh
  a=compiled.anhydrous.R10(o)
  r.R10=h+a
  run(o,'r',['CJ10'])
  if(Math.abs(r.CJ10-prior)<1e-14*Math.abs(r.CJ10)){matched=true;break}
 }
 if(!matched)throw Error('Reference iteration failed')
 r.Q10=hydrate+anh
 run(o,'r',['CP22','CD10','BU10','BV10','BW10',...io.map(x=>x+10),...io.map(x=>x+51),...sol])
 r.R10=h
 r.anh=a
 return r
}
const sourceIndex=[0,1,2,3,4,5,6,7,8,11]
function compareDrinks(bottles,drops,vol,w,s){
 const c={M1:w.mode==='known',Q1:w.mode==='ro',P4:w.tdsIn,P5:w.tdsOut,P21:w.report,B1:vol[0],F1:vol[1]}
 const r=constants(s),o={r,c}
 for(const [i,index] of sourceIndex.entries()){
  c['J'+(i+6)]=w.known[index]
  c['P'+(i+11)]=w.tap[index]
 }
 run(o,'c',['P6','J4','J5','P9','P10',...series('S',10,11),'S9','S10'])
 run(o,'r',series('B',12,65))
 for(let i=0;i<10;i++){
  c['B'+(4+i)]=drops[i]?.[0]??0
  c['F'+(4+i)]=drops[i]?.[1]??0
  r['CF'+(10+i)]=bottles[i]?.CF10??0
  for(const k of io)r[k+(51+i)]=bottles[i]?.[k+51]??0
 }
 for(const [i,[dose,raw,ratio]] of [['B','C','B'],['F','G','D']].entries()){
  run(o,'r',io.map(x=>x+(61+i)))
  run(o,'c',[...series(raw,10,4),...series(raw,12,17),...series(dose,12,17),dose+15,dose+16])
  run(o,'r',series(ratio,12,23))
 }
 return o
}
export {bottle,compareDrinks,grams,io,inputs,sol,solIndexes,col,sourceIndex}
