// Integer constraints are opt-in, finite and data-only. No embedded expression evaluation.
import {isDeepStrictEqual as eq} from 'node:util'
const requireThat=x=>{if(!x)throw Error('invalid or excessive constraint system')}
const int=n=>Number.isSafeInteger(n)&&Math.abs(n)<=1000000
const vector=(a,n)=>Array.isArray(a)&&a.length===n&&a.every(int)
export function bounded(spec){
 const {domain,cost,linear=[],boolean=[]}=spec
 requireThat(Object.keys(spec).every(k=>['domain','cost','linear','boolean'].includes(k)))
 requireThat(Array.isArray(domain)&&domain.length&&domain.length<=16&&domain.every(x=>int(x)&&x>=0&&x<=64))
 const n=domain.length,N=domain.reduce((a,x)=>a*(x+1),1)
 requireThat(vector(cost,n)&&Array.isArray(linear)&&Array.isArray(boolean))
 const size=linear.length+boolean.length
 requireThat(size>0&&size<=64&&N<=65536&&N*size*n<=9000000)
 for(const row of linear){
  requireThat(Array.isArray(row)&&row.length===3)
  const [a,op,b]=row
  requireThat(vector(a,n)&&['=','!=','<=','>=','>','<'].includes(op)&&int(b))
 }
 for(const row of boolean){
  requireThat(Array.isArray(row)&&row.length===3)
  const [a,l,h]=row
  requireThat(Array.isArray(a)&&a.length>0&&a.length<=n&&new Set(a.map(Math.abs)).size===a.length&&a.every(v=>int(v)&&domain[Math.abs(v)-1]===1))
  requireThat(int(l)&&int(h)&&0<=l&&l<=h&&h<=a.length)
 }
 // Solver A visits feasible prefixes in lexicographic order, pruning linear interval bounds.
 const rules=[...linear]
 for(const [a,l,h] of boolean){
  const coeff=domain.map(()=>0)
  for(const v of a)coeff[Math.abs(v)-1]=Math.sign(v)
  const neg=a.filter(v=>v<0).length
  rules.push([coeff,'>=',l-neg],[coeff,'<=',h-neg])
 }
 let count=0,best=Infinity,witness=[],x=[]
 function dfs(i,value){
  for(const [a,op,b]of rules){
   let lo=0,hi=0
   for(let j=0;j<n;j++){
    if(j<i){lo+=a[j]*x[j];hi+=a[j]*x[j]}
    else{const v=a[j]*domain[j];lo+=Math.min(0,v);hi+=Math.max(0,v)}
   }
   if(op==='='?(lo>b||hi<b):op==='!='?(lo===hi&&lo===b):op==='<'?lo>=b:op==='>'?hi<=b:op==='<='?lo>b:hi<b)return
  }
  if(i===n){count++;if(value<best){best=value;witness=x.slice()}return}
  for(let j=0;j<=domain[i];j++){x[i]=j;dfs(i+1,value+j*cost[i])}
 }
 dfs(0,0)
 // Verifier B uses a different traversal, no prefix pruning and original cardinalities.
 let seen=0,min=Infinity,proof=[]
 const dot=(a,z)=>a.reduce((s,v,i)=>s+v*z[i],0)
 for(let code=N-1;code>=0;code--){
  let t=code,z=Array(n)
  for(let j=n-1;j>=0;j--){const base=domain[j]+1;z[j]=t%base;t=Math.floor(t/base)}
  if(!boolean.every(([a,l,h])=>{
   const k=a.filter(v=>v<0?z[-v-1]===0:z[v-1]===1).length
   return k>=l&&k<=h
  }))continue
  if(!linear.every(([a,op,b])=>{
   const d=dot(a,z)-b
   return {'=':d===0,'!=':d!==0,'>':d>0,'<':d<0,'>=':d>=0,'<=':d<=0}[op]
  }))continue
  seen++
  const score=dot(cost,z)
  if(score<=min){min=score;proof=z}
 }
 if(seen!==count||min!==best||!eq(proof,witness))throw Error('independent check disagreed')
 return {count,best:count?best:0,witness}
}
export function constraintResult(o){
 if(!o.bounded)return null
 const text=o.task.split('\n约束=')
 requireThat(text.length===2&&o.bounded===true&&eq(o.schema,{count:'number',best:'number',witness:'array'}))
 requireThat(!['contract','selection','recipe','project','tables','tests','relations','checks','challenge','probes','laws','rules','stages','types','oracle','domain','samples'].some(k=>o[k]!==undefined))
 const result=bounded(JSON.parse(text[1]))
 return {state:'dual-checked',solver:true,route:'finite',retry:false,candidate:JSON.stringify(result),coverage:'explicit finite contract only'}
}