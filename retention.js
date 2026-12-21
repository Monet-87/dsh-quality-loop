import {benefit} from './stress.js'
// A calendar check is stricter than a replay. This only analyzes caller-supplied receipts.
// Never approves a rule or grants a permission.
export function retention(rows){
 if(!Array.isArray(rows)||!rows.length||rows.length>5000)throw Error('invalid retention set')
 const rule=rows[0].policyHash,controls=rows[0].controlsHash
 const byRound=new Map(),tasks=new Map(),customers=new Map()
 const check=x=>{if(!x)throw Error('invalid time, pair or cohort')}
 check([rule,controls].every(x=>typeof x==='string'&&/^[a-f0-9]{64}$/.test(x)))
 const stats=benefit(rows)
 for(const p of rows){
   check(p.policyHash===rule&&p.controlsHash===controls&&/^[a-f0-9]{64}$/.test(p.clientHash))
   check([p.offAt,p.onAt].every(x=>Number.isSafeInteger(x)&&x>0&&x<=Date.now()))
   check(Math.abs(p.offAt-p.onAt)<86400000)
   const t=tasks.get(p.questionHash)??{client:p.clientHash,times:[]}
   check(t.client===p.clientHash)
   t.times[p.round-1]=Math.min(p.onAt,p.offAt)
   tasks.set(p.questionHash,t)
   for(const [map,k] of [[byRound,p.round],[customers,p.clientHash]]){
     const item=map.get(k)??{n:0,win:0,loss:0,off:0,on:0}
     item.n++;item.win+=Number(p.on&&!p.off);item.loss+=Number(p.off&&!p.on)
     item.off+=Number(p.off);item.on+=Number(p.on)
     map.set(k,item)
   }
 }
 const windows=[...tasks.values()].map(({times})=>{
   check(times.every((x,i)=>!i||x>=times[i-1]))
   return {span:(times.at(-1)-times[0])/86400000,days:new Set(times.map(t=>Math.floor(t/86400000))).size}
 })
 const minSpanDays=Math.min(...windows.map(x=>x.span)),minDays=Math.min(...windows.map(x=>x.days))
 const calendar=minSpanDays>=14&&minDays>=3
 const state=stats.loss?'review-loss':stats.recommendation!=='candidate'?'insufficient':!calendar?'short-window':
   [...byRound.values()].every(c=>c.win>c.loss)?'eligible-for-review':'unstable'
 return {stats,state,calendar,minSpanDays,minDays,byRound:Object.fromEntries(byRound),clients:[...customers.values()],automaticApproval:false}
}
