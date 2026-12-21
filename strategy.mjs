// Offline planner. Only the host supplies trusted checks, risk, budgets and permissions.
// No external calls, task keywords or hidden answer keys.
const sane=n=>Number.isFinite(n)&&n>=0
const within=(budget,cost)=>['tokens','ms'].every(k=>sane(budget?.[k])&&sane(cost?.[k])&&budget[k]>=cost[k])
const has=(obj,k)=>Object.hasOwn(obj,k)
function order(steps){
 const done=new Set(), sorted=[]
 if(!Array.isArray(steps)||!steps.length||steps.length>128)throw Error('steps')
 const todo=new Map(steps.map(v=>[v.id,v]))
 if(todo.size!==steps.length)throw Error('duplicate step')
 while(todo.size){
  const s=[...todo.values()].find(v=>v.deps.every(k=>done.has(k)))
  if(!s||!s.id||typeof s.id!=='string')throw Error('cycle or unknown dependency')
  if(!s.checks.length||s.checks.some(c=>typeof c.test!=='function'||!sane(c.ms)||!sane(c.risk)||c.risk>1))throw Error('invalid checks')
  done.add(s.id);todo.delete(s.id);sorted.push(s)
 }
 return sorted
}
export async function run({steps,budget,approved=false,repair,estimate,revision=false}){
 const seq=order(steps),trace=[],output=new Map()
 let remaining=within(budget,{tokens:0,ms:0})?{...budget}:{tokens:0,ms:0},attempted=false
 const stop=(state,step,detail)=>({state,step,detail,trace,remaining})
 for(const s of seq){
  if(s.permissionRequired&&approved!==true)return stop('needs-approval',s.id)
  if(s.blocker)return stop('clarify',s.id,s.blocker)
  if(s.highRisk&&!s.checks.some(c=>c.independent))return stop('needs-independent-check',s.id)
 }
 for(const s of seq){
  const args=Object.fromEntries(s.deps.map(k=>[k,structuredClone(output.get(k))]))
  const checks=[...s.checks].sort((a,b)=>b.risk/(b.ms+0.01)-a.risk/(a.ms+0.01))
  if(!has(s,'draft')&&!s.local)return stop('needs-draft',s.id,{goal:s.goal,inputs:args})
  let value=s.local?await s.local(structuredClone(args)):structuredClone(s.draft)
  trace.push([s.id,s.local?'local':'draft'])
  for(;;){
   let failure
   for(const c of checks){
    const start=performance.now()
    let v
    try{v=await c.test(structuredClone(value),structuredClone(args))}
    catch{return stop('unverified',s.id,c.id)}
    remaining.ms=Math.max(0,remaining.ms-(performance.now()-start))
    trace.push([s.id,c.id,v===true?'passed':v===false?'failed':'unknown'])
    if(v!==true&&v!==false)return stop('unverified',s.id,c.id)
    if(!v){failure=c;break}
   }
   if(!failure)break
   if(attempted||revision||!repair||!estimate||s.local)return stop('blocked',s.id,failure.id)
   // Recheck all target invariants after a patch. Descendants run only after success.
   const context={id:s.id,goal:s.goal,inputs:args,candidate:value,failed:failure.id,requirement:failure.requirement}
   const cost=estimate(structuredClone(context))
   if(!within(remaining,cost))return stop('budget',s.id,failure.id)
   attempted=true
   const start=performance.now()
   const revised=await repair(structuredClone(context))
   const actual={ms:Math.max(performance.now()-start,revised?.ms??0),tokens:revised?.tokens}
   if(!within(remaining,actual))return stop('over-budget',s.id,actual)
   for(const k of ['tokens','ms'])remaining[k]-=actual[k]
   trace.push([s.id,'patch'])
   value=revised.value
  }
  output.set(s.id,structuredClone(value))
 }
 return {...stop('checks-passed'),outputs:Object.fromEntries(output)}
}
