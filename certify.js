import {parseRequest,checkObject,equivalent} from './business.js'
import {sha} from './loop.js'
function csvProof(req,c){
 if(!req||!['net','gross','paid','kept'].includes(c.method))return
 const [head,...rows]=req.csv.trim().split(/\r?\n/).map(row=>row.split(',').map(x=>x.trim()))
 const vals=k=>rows.map(r=>r[head.indexOf(k)])
 const add=a=>a.reduce((n,x)=>n+x,0n)
 const terms=a=>a.length<2?a.join(''):'('+a.join('+')+')'
 if(['net','gross'].includes(c.method)){
   const cents=a=>add(a.map(x=>{const [j,f='']=x.split('.');return BigInt(j+f.padEnd(2,'0'))}))
   const g=vals('成交额'),r=vals('退款额'),net=c.method==='net'
   const n=cents(g)-(net?cents(r):0n)
   if(!equivalent(c.value,String(n/100n)+'.'+String(n%100n).padStart(2,'0')))return
   return terms(g)+(net?'-'+terms(r):'')+'='+c.value
 }
 const paid=add(vals('成交人数').map(BigInt)),kept=c.method==='kept',refund=kept?add(vals('退款人数').map(BigInt)):0n
 const n=paid-refund,d=add(vals('访客数').map(BigInt))
 if(d<=0n||c.proof!==n+'/'+d)return
 const unit=10n**BigInt(req.places),y=100n*n*unit/d,z=y+BigInt(2n*((100n*n*unit)%d)>=d)
 if(!equivalent(c.value,String(z/unit)+(req.places?'.'+String(z%unit).padStart(req.places,'0'):'')))return
 return (kept?'成交'+paid+'减退款'+refund+'，':'')+n+'/'+d+'×100'+(n*100n*unit%d?'≈':'=')+c.value
}
// A separately labelled, deterministic proposal. Never overwrites the draft or claims that a file was changed.
export function certify(task,text,ctx){
 const c=ctx.calc,base={inputHash:sha(task),draftHash:sha(text)}
 if(!ctx.special||c?.state!=='computed')return {...base,state:'unverified'}
 const obj=checkObject(text)
 if(!obj||!equivalent(obj.result,c.value))return {...base,state:'blocked',reason:obj?'result-conflict':'schema',value:c.value}
 return renderCandidate(task,c,obj,base)
}
export function renderCandidate(task,c,obj={result:String(c.value)},base={}){
 let basis
 try{basis=c.kind?c.proof:csvProof(parseRequest(task),c)}catch{}
 if(!basis||[...basis].length>70)return {...base,state:'unverified'}
 const next=({
   schedule:'逐项核对工时，每项恰用一次，峰值等于结果且再少1分钟不可行才通过',
   select:'复查入选项目不重复且总成本未超预算，收益等于穷举最大值才通过',
   allocate:'复算整数份和余数次序，并列按约定，合计与总名额相同且目标组一致才通过',
   windowFree:'合并完整区间，检查占用与空闲之和等于窗口时长并复算空闲值',
   stock:'检查整箱到货后达标，正数时少一箱不达标才通过'
 })[c.kind]||'逐行核对原表、退款口径和单位，独立合计与结果相等才通过'
 if(!/^[+-]?\d{1,20}(?:\.\d{1,8})?$/.test(obj.result))return {...base,state:'unverified'}
 const candidate=JSON.stringify({result:obj.result,basis,next})
 return {...base,state:'candidate',candidate,candidateHash:sha(candidate),check:c.check||'原表逐列复核',value:c.value,witness:c.witness}
}
export function guardedRevision(prompt,report,task,text,ctx){
 if(!ctx?.special||!report.issues.some(x=>x.code==='consistency'))return prompt
 const c=certify(task,text,ctx)
 if(!c.candidate)return prompt
 return prompt+'\n原数值已与独立复算一致。请保留结果，改正依据和动作，核对以下本地候选并遵守原要求。\n'+c.candidate
}
export function selectCandidate(task,text,initial,ctx){
 const result=certify(task,text,ctx)
 if(result.state==='blocked'&&initial&&result.reason==='result-conflict'){
    const previous=certify(task,initial,ctx)
    if(previous.state==='candidate')return {...previous,from:'initial',rejected:result}
 }
 return {...result,from:'last'}
}
