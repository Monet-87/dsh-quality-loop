import {isDeepStrictEqual as same} from 'node:util'
import {runJS,plan} from './proof.mjs'
import {mutations} from './verify10.mjs'
const check=x=>{if(!x)throw Error('invalid verification contract')}
const int=x=>Number.isSafeInteger(x)&&Math.abs(x)<=1e9
const only=(x,keys)=>x&&typeof x==='object'&&!Array.isArray(x)&&Object.keys(x).every(k=>keys.includes(k))
// Full, explicit subset contract. Avoid inferring business semantics from a few numbers.
export function choice(o, draft, optimize){
 const s=o.selection, x=plan(o.task).data
 check(only(s,['count','bands','bounds','rank','totals'])&&Array.isArray(x)&&x.length>0&&x.length<=16&&Array.isArray(x[0])&&x[0].length>0&&x[0].length<=24&&x.every(r=>Array.isArray(r)&&r.length===x[0].length&&r.every(int)))
 const n=x.length, id=i=>int(i)&&i>=0&&i<n,col=i=>int(i)&&i>=0&&i<x[0].length
 const {count:k,bands=[],bounds=[],rank,totals}=s
 check(int(k)&&k>0&&k<=n&&Array.isArray(rank)&&rank.length&&rank.length<=8&&rank.every(t=>Array.isArray(t)&&t.length===2&&col(t[0])&&[1,-1].includes(t[1])))
 check(totals&&typeof totals==='object'&&!Array.isArray(totals)&&Object.keys(totals).length<=24&&Object.entries(totals).every(([a,b])=>/^[a-zA-Z]\w{0,40}$/.test(a)&&a!=='pick'&&col(b)))
 check([bounds,bands].every(z=>Array.isArray(z)&&z.length<=32&&z.every(t=>Array.isArray(t)&&t.length===3&&int(t[1])&&int(t[2])&&t[1]<=t[2])))
 check(bounds.every(([j])=>col(j))&&bands.every(([a])=>Array.isArray(a)&&a.length<=n&&a.every(id)&&new Set(a).size===a.length))
 const lex=(a,b)=>{for(let i=0;i<a.length;i++)if(a[i]!==b[i])return a[i]-b[i];return 0}
 function inspect(pick){
  if(!Array.isArray(pick)||pick.length!==k||!pick.every((v,i)=>id(v)&&(!i||v>pick[i-1])))return {issue:'pick 必须严格升序、数量正确且不越界'}
  const sums=x[0].map((_,j)=>pick.reduce((t,i)=>t+x[i][j],0))
  for(const [a,l,h] of bands){
   const hits=a.filter(i=>pick.includes(i)).length
   if(hits<l||hits>h)return {issue:{indices:a,min:l,max:h,hits}}
  }
  for(const [j,l,h]of bounds)if(sums[j]<l||sums[j]>h)return {issue:{col:j,min:l,max:h,got:sums[j]}}
  return {value:{pick,...Object.fromEntries(Object.entries(totals).map(([name,j])=>[name,sums[j]]))},key:[...rank.map(([j,d])=>sums[j]*d),...pick]}
 }
 if(!optimize){
  const a=inspect(draft?.pick)
  if(a.issue)return a
  if(!same(a.value,draft))return {issue:'按 pick 逐列复算 totals 并核对字段'}
  let tries=0
  for(let i=0;i<k;i++)for(let j=0;j<n;j++)if(!draft.pick.includes(j)){
   const z=inspect(draft.pick.with(i,j).sort((a,b)=>a-b));tries++
   if(!z.issue&&lex(z.key,a.key)<0)return {issue:{better:z.value.pick}}
  }
  return {generated:tries,state:'feasible-neighbours-checked'}
 }
 // Incremental search. Recheck winner and excluded competitors by separate bit-mask traversal.
 let win,score,seen=0
 const sums=x[0].map(()=>0),counts=bands.map(()=>0)
 function visit(p,start){
  if(p.length===k){
   if(bounds.some(([j,l,h])=>sums[j]<l||sums[j]>h)||bands.some(([,l,h],i)=>counts[i]<l||counts[i]>h))return
   const key=rank.map(([j,d])=>sums[j]*d).concat(p)
   if(!score||lex(key,score)<0){score=key;win=p}
   return
  }
  for(let i=start;i<=n-k+p.length;i++){
   const update=d=>{x[i].forEach((v,j)=>sums[j]+=d*v);bands.forEach(([a],j)=>counts[j]+=d*Number(a.includes(i)))}
   update(1);visit([...p,i],i+1);update(-1)
  }
 }
 visit([],0)
 if(!win)return {state:'infeasible',retry:false}
 const a=inspect(win);check(!a.issue&&same(a.key,score))
 for(let m=1;m<1<<n;m++){
  let bits=m,ids=[]
  while(bits){const b=bits&-bits;ids.push(31-Math.clz32(b));bits^=b}
  if(ids.length!==k)continue
  const z=inspect(ids);seen++
  if(!z.issue)check(lex(z.key,score)>=0)
 }
 return {state:'dual-checked',candidate:JSON.stringify(a.value),generated:seen,retry:false,solver:true,kind:'compute',messages:[]}
}
export function relate(o,a){
 const rel=o.relations
 check(Array.isArray(rel)&&rel.length&&rel.length<=32)
 const term=k=>{if(typeof k==='number'){check(int(k));return k}check(typeof k==='string'&&Object.hasOwn(a,k)&&int(a[k]));return a[k]}
 for(const row of rel){
  check(Array.isArray(row)&&row.length===3)
  const [keys,op,right]=row
  check(Array.isArray(keys)&&keys.length>0&&keys.length<=32&&['<=','>=','==','<','>'].includes(op))
  const l=keys.reduce((t,k)=>t+term(k),0),r=term(right)
  if(!({'<=':l<=r,'>=':l>=r,'==':l===r,'<':l<r,'>':l>r})[op])return {issue:{relation:row,left:l,right:r}}
 }
 return {state:'relations-passed',checked:rel.length}
}
export async function counter(o,code){
 const c=o.challenge
 const p=plan(o.task,o)
 check(p.kind==='code'&&Array.isArray(p.tests)&&p.tests.length&&p.tests.length<=16)
 const seed=p.tests[0].x
 check(Array.isArray(seed)&&seed.length<=64&&seed.every(int))
 const xs=[[],[0],[-1,0,1],[1,1,-1],[3,-2,3,0],...mutations(seed).slice(0,6)]
 if(c?.mode==='oracle'){
  check(typeof c.source==='string'&&c.source.trim()!==code.trim())
  for(const t of p.tests)if(!same(await runJS(c.source,t.x),t.y))return {uncertain:true}
  for(const x of xs){
   const y=await runJS(c.source,x),got=await runJS(code,x)
   if(!same(y,got))return {issue:{x,expected:y,got}}
  }
 }else{
  check(['shift','scale','reverse','repeat'].includes(c?.mode))
  for(const x of xs){
   const v=await runJS(code,x)
   const tx=({shift:x.map(a=>a+2),scale:x.map(a=>a*2),reverse:x.slice().reverse(),repeat:x.concat(x)})[c.mode]
   const expected=c.mode==='shift'?v+2:c.mode==='scale'?v*2:v
   if(['shift','scale'].includes(c.mode))check(Number.isSafeInteger(v))
   const got=await runJS(code,tx)
   if(!same(expected,got))return {issue:{seed:x,transformed:tx,expected,got}}
  }
 }
 return {generated:xs.length}
}

export function partitions(o){const c=o.challenge
 if(c?.mode==='partition'){
  // A grouped query over a declared independent integer key must distribute over disjoint partitions.
  const {table,key,out}=c,t=o.tables?.[table]
  check(t&&Object.keys(o.tables).length===1&&Object.hasOwn(t.fields,key)&&Number.isSafeInteger(out)&&out>=0&&Array.isArray(o.expected))
  const ix=Object.keys(t.fields).indexOf(key),rows=t.rows
  check(rows.every(r=>int(r[ix]))&&o.expected.every(r=>int(r[out])))
  const vals=[...new Set(rows.map(r=>r[ix]))].sort((a,b)=>a-b)
  if(vals.length<2)return []
  const parts=[vals.slice(0,1),vals.slice(1),vals.filter((_,i)=>i%2===0)]
  return parts.map(a=>({tables:{[table]:{...t,rows:rows.filter(r=>a.includes(r[ix]))}},expected:o.expected.filter(row=>a.includes(row[out])),keys:a}))
 }
 return []
}
