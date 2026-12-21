import {isDeepStrictEqual as eq} from 'node:util'
import {runJS} from './proof.mjs'
import {link,sqlBatch} from './verify10.mjs'
const check=x=>{if(!x)throw Error('contract conflict')}
const ident=s=>typeof s==='string'&&/^[A-Za-z][A-Za-z0-9_]{0,48}$/.test(s)
const integer=n=>Number.isSafeInteger(n)&&Math.abs(n)<=1000000
const ops=['sum','count','unique','min','max','span','sumProduct','countPositive']
export function validate(p){
 check(p&&Object.keys(p).every(k=>['width','group','filter','metrics','order','take','target','table','names'].includes(k)))
 check(['js','project','sql','json'].includes(p.target)&&integer(p.width)&&p.width>=1&&p.width<=20)
 const col=x=>Number.isInteger(x)&&x>=0&&x<p.width
 const m=p.metrics
 check(Array.isArray(m)&&m.length>0&&m.length<=16&&m.every(v=>Array.isArray(v)&&ops.includes(v[0])&&v.length===(v[0]==='sumProduct'?3:v[0]==='count'?1:2)&&v.slice(1).every(col)))
 if(p.target==='json'){
  check(p.group===undefined&&p.order===undefined&&p.take===undefined&&p.names?.length===m.length&&p.names.every(ident)&&new Set(p.names).size===m.length)
 }else check(col(p.group)&&p.names===undefined)
 if(p.filter!==undefined)check(Array.isArray(p.filter)&&p.filter.length===3&&col(p.filter[0])&&['>','<','>=','<=','=','!='].includes(p.filter[1])&&integer(p.filter[2]))
 if(p.take!==undefined)check(integer(p.take)&&p.take>=1)
 if(p.order!==undefined)check(Array.isArray(p.order)&&p.order.length===2&&integer(p.order[0])&&p.order[0]>=0&&p.order[0]<=m.length&&[1,-1].includes(p.order[1]))
 if(p.target==='sql')check(ident(p.table));else check(!Object.hasOwn(p,'table'))
}
// Straightforward specification: enumerate distinct keys, rescan each group, sort a copy for extrema.
function reference(rows,p){
 const data=rows.filter(row=>{
  if(!p.filter)return true
  const [j,op,n]=p.filter,x=row[j]
  return ({'>':x>n,'<':x<n,'>=':x>=n,'<=':x<=n,'=':x===n,'!=':x!==n})[op]
 })
 const values=part=>p.metrics.map(([k,i,j])=>{
   if(k==='count')return part.length
   const a=part.map(v=>v[i]).sort((x,y)=>x-y)
   if(k==='sum')return a.reduce((s,x)=>s+x,0)
   if(k==='unique')return a.filter((x,n)=>!n||a[n-1]!==x).length
   if(k==='countPositive')return a.filter(x=>x>0).length
   if(k==='sumProduct')return part.map(r=>r[i]*r[j]).reduce((s,x)=>s+x,0)
   if(!a.length)return null
   return k==='min'?a[0]:k==='max'?a.at(-1):a.at(-1)-a[0]
 })
 if(p.target==='json')return Object.fromEntries(values(data).map((v,i)=>[p.names[i],v]))
 const groups=[...new Set(data.map(row=>row[p.group]))]
 const out=groups.map(x=>[x,...values(data.filter(r=>r[p.group]===x))])
 const [i,d]=p.order||[0,1]
 out.sort((a,b)=>d*(a[i]-b[i])||a[0]-b[0])
 return p.take?out.slice(0,p.take):out
}
// Production implementation: one-pass accumulator vectors and a separate reduction step.
function accumulate(rows,p){
 const groups=new Map()
 const fresh=()=>p.metrics.map(([k])=>k==='unique'?new Set():k==='span'?[Infinity,-Infinity]:k==='min'?Infinity:k==='max'?-Infinity:0)
 if(p.target==='json')groups.set(0,fresh())
 for(const row of rows){
  if(p.filter){
    const [i,o,n]=p.filter,x=row[i]
    if((o==='>'&&x<=n)||(o==='<'&&x>=n)||(o==='>='&&x<n)||(o==='<='&&x>n)||(o==='='&&x!==n)||(o==='!='&&x===n))continue
  }
  const id=p.target==='json'?0:row[p.group]
  if(!groups.has(id))groups.set(id,fresh())
  const a=groups.get(id)
  p.metrics.forEach(([k,i,j],r)=>{
   const v=row[i]
   switch(k){
    case 'sum': a[r]+=v;break
    case 'sumProduct':a[r]+=v*row[j];break
    case 'unique':a[r].add(v);break
    case 'count':a[r]++;break
    case 'countPositive':a[r]+=Number(v>0);break
    case 'min':a[r]=Math.min(a[r],v);break
    case 'max':a[r]=Math.max(a[r],v);break
    case 'span':a[r]=[Math.min(v,a[r][0]),Math.max(v,a[r][1])];break
   }
  })
 }
 return [...groups].map(([k,a])=>[k,...a.map(x=>x instanceof Set?x.size:Array.isArray(x)?isFinite(x[0])?x[1]-x[0]:null:isFinite(x)?x:null)])
}
function finish(a,p){
 if(p.target==='json')return Object.fromEntries(p.names.map((n,i)=>[n,a[0][i+1]]))
 const [i,s]=p.order||[0,1]
 a.sort((x,y)=>x[i]===y[i]?x[0]-y[0]:x[i]>y[i]?s:-s)
 return a.slice(0,p.take||a.length)
}
function sql(p){
 const m=p.metrics.map(([k,i,j])=>{
  const c='c'+i
  if(k==='count')return 'COUNT(*)'
  if(k==='unique')return 'COUNT(DISTINCT '+c+')'
  if(k==='span')return 'MAX('+c+')-MIN('+c+')'
  if(k==='countPositive')return 'SUM(CASE WHEN '+c+'>0 THEN 1 ELSE 0 END)'
  if(k==='sumProduct')return 'SUM('+c+'*c'+j+')'
  return k.toUpperCase()+'('+c+')'
 })
 const [f,o,v]=p.filter||[],w=p.filter?' WHERE c'+f+o+v:''
 const [i,d]=p.order||[0,1]
 return 'SELECT c'+p.group+','+m.join(',')+' FROM "'+p.table+'"'+w+' GROUP BY c'+p.group+' ORDER BY '+(i+1)+(d===-1?' DESC':' ASC')+',1'+(p.take?' LIMIT '+p.take:'')
}
function samples(p){
 const row=v=>Array.from({length:p.width},(_,i)=>i===p.filter?.[0]?p.filter[2]+v:v+i%3)
 const a=Array.from({length:15},(_,i)=>row(i%5-2))
 return [[],[row(0)],[row(-1),row(2)],a,a.slice().reverse(),a.concat([a[0]]),a.map((v,j)=>v.map((x,i)=>i===p.group?j%3:x*(i+1)))]
}
export async function compile(p,options={}){
 validate(p)
 const arg=JSON.stringify(p)
 const oracle='function solve(x){return ('+reference.toString()+')(x,'+arg+')}'
 const impl='function solve(x){const p='+arg+';return ('+finish.toString()+')(('+accumulate.toString()+')(x,p),p)}'
 let candidate=impl,code=impl
 if(p.target==='project'){
   const {fixed,targets,entry}=options.project
   check(targets.length===2)
   const files={[targets[0]]:'module.exports=x=>('+accumulate.toString()+')(x,'+arg+')',[targets[1]]:'module.exports=x=>('+finish.toString()+')(x,'+arg+')'}
   candidate=JSON.stringify(files)
   code=link({...fixed,...files},entry)
 }
 const generated=samples(p)
 if(p.target==='sql'){
   candidate=sql(p)
   const fields=Object.fromEntries(Array.from({length:p.width},(_,i)=>['c'+i,'INTEGER']))
   const checks=sqlBatch(generated.map(rows=>({sql:candidate,tables:{[p.table]:{fields,rows}}})))
   for(const [i,rows] of generated.entries())check(eq(checks[i].rows,reference(rows,p)))
 }else if(p.target==='json'){
   const rows=options.data
   check(Array.isArray(rows)&&rows.length<=4000&&rows.every(r=>Array.isArray(r)&&r.length===p.width&&r.every(integer)))
   const y=finish(accumulate(rows,p),p)
   check(eq(y,reference(rows,p)))
   candidate=JSON.stringify(y)
 }else{
   for(const x of generated)check(eq(await runJS(code,x),reference(x,p)))
 }
 if(options.tests){
  check(Array.isArray(options.tests)&&options.tests.length<=32&&['js','project'].includes(p.target))
  for(const {x,y}of options.tests)check(eq(y,await runJS(code,x))&&eq(y,reference(x,p)))
 }
 return {candidate,oracle,generated:p.target==='json'?0:generated.length,stage:p.target==='project'?{output:'numeric matrix',width:p.metrics.length+1}:undefined}
}
