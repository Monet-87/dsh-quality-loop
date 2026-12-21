import {ratioHint} from './business.js'
import {sha} from './loop.js'
// Only transform data that exposes two explicit labels. Never ask an LLM to invent a reference.
export function variants(task){
 if(typeof task!=='string'||!task||task.length>4096)throw Error('invalid task')
 const out=[['original',task],['noise','工单编号2026。'+task]]
 const pair=task.match(/(甲组\d+人中\d+人[^，,。\n]*)([，,])(乙组\d+人中\d+人[^，,。\n]*)/)
 if(pair)out.push(['swap',task.replace(pair[0],()=>pair[3]+pair[2]+pair[1])])
 const other=task.replace('甲减乙','甲组减去乙组').replace('乙减甲','乙组减去甲组').replace('合并转化率','两组合在一起的转化率')
 if(other!==task)out.push(['synonym',other])
 return out
}
export function stress(cases,fn=ratioHint){
 if(!Array.isArray(cases)||!cases.length||cases.length>500)throw Error('invalid cases')
 const trials=[]
 for(const {task,expected} of cases){
   if(!/^(未知|[+-]?\d{1,10}(\.\d{1,8})?)$/.test(String(expected)))throw Error('expected required')
   const hash=sha(task)
   for(const [kind,q] of variants(task)){
     const hint=fn(q)
     const value=hint.match(/(?:= |指定方向差)(未知|-?\d+(?:\.\d+)?)(?:%|个百分点)/u)?.[1]
     const ok=value==='未知'?expected==='未知':value!==undefined&&Number(value)===Number(expected)
     trials.push({hash,kind,variant:sha(q),expected,value:value??null,status:ok?'pass':hint?'wrong':'abstain'})
   }
 }
 return {trials,unique:new Set(trials.map(x=>x.hash)).size,pass:trials.filter(x=>x.status==='pass').length,wrong:trials.filter(x=>x.status==='wrong').length,abstain:trials.filter(x=>x.status==='abstain').length}
}
// Independent sample = question, not model calls. Require aligned versions/configuration.
export function benefit(pairs){
 if(!Array.isArray(pairs)||!pairs.length||pairs.length>5000)throw Error('invalid pairs')
 const seen=new Set(),byTask=new Map(),proofs=new Set()
 let win=0,loss=0,off=0,on=0
 for(const p of pairs){
   const {questionHash:q,round,offProof:a,onProof:b}=p
   if(!/^[a-f0-9]{64}$/.test(q)||!Number.isInteger(round)||round<1||round>100||seen.has(q+':'+round)||
     [p.on,p.off].some(t=>typeof t!=='boolean')||a===b||[a,b].some(t=>typeof t!=='string'||!t.trim()||proofs.has(t)))throw Error('invalid or reused pair')
   proofs.add(a);proofs.add(b);seen.add(q+':'+round)
   const v=byTask.get(q)||{n:0,delta:0}
   v.n++;v.delta+=Number(p.on)-Number(p.off);byTask.set(q,v)
   win+=Number(p.on&&!p.off);loss+=Number(!p.on&&p.off);off+=+p.off;on+=+p.on
 }
 const clusters=[...byTask.values()]
 if(clusters.some(x=>x.n!==clusters[0].n)||pairs.some(x=>x.round>clusters[0].n))throw Error('unbalanced comparison')
 const delta=100*(on-off)/pairs.length
 let seed=61117
 const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
 const draws=Array.from({length:3000},()=>{
   let sum=0
   for(let i=0;i<clusters.length;i++)sum+=clusters[Math.floor(rand()*clusters.length)].delta
   return sum*100/pairs.length
 }).sort((a,b)=>a-b)
 const interval=[draws[74],draws[2924]]
 return {tasks:clusters.length,n:pairs.length,k:clusters[0].n,off,on,win,loss,tie:pairs.length-win-loss,delta,interval,
   recommendation:loss?'review-loss':clusters.length<20||clusters[0].n<3?'need-evidence':interval[0]>0&&delta>=5?'candidate':'unproven'}
}
