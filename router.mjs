import {isDeepStrictEqual as eq} from 'node:util'
import {prepare,verify10,link} from './verify10.mjs'
import {plan,runJS,inputs} from './proof.mjs'
import {compile} from './compiler.mjs'
import {inferArray,fields,projectFields,tableRule,allocation,sqlSafety} from './infer.mjs'
import {audit} from './contracts.mjs'
import {classifyTask} from './engine.js'
const clean=x=>x.trim().replace(/^\x60{3}(?:javascript|json|sql|js)?[ \t]*\r?\n([\s\S]*?)\s*\x60{3}$/i,'$1')
const failed=(msg)=>({state:'unsupported',reason:msg,retry:false})
export function route11(task,s={}){
 const p=prepare(task,s)
 if(p.kind==='skip'||!p.messages?.length)return p
 if(p.kind==='code'){
  // Preserve the instruction on algorithm tasks; specialize only on explicit constraints.
  const cues=[]
  if(/幂等/.test(task))cues.push('同一写入连做两次等效一次')
  if(/最短|全局|滑窗/.test(task))cues.push('分清全局下标与组内状态')
  if(/精确|大整数/.test(task))cues.push('防中间乘积溢出')
  if(/字典序/.test(task))cues.push('逐项比较，数值不可拼字符串')
  if(/负数/.test(task))cues.push('兼容负数、空集与重复值')
  p.messages=cues.length?[task,cues.join('。')+'。只返回紧凑源码，禁止说明和示例。']:[task]
 }
 if(p.kind==='project'){
   const files=s.project.targets
   p.messages=[task,'紧凑JSON。逐个核对'+files.join('、')+'的中间接口，数值键恢复数字，空输入也要正确。']
 }
 if(p.kind==='sql'){
  p.messages=[task,'单条精简SQL。'+(/按日|逐日|日总|每日|每天|同日|日期累计/.test(task)?'先按实体和日期聚合至唯一日行再开窗口，禁用rowid。':/窗口|连续|区间|最早|最高|首日|排名|排序|时刻|天数/.test(task)?'用CTE分层聚合与窗口，区分行和自然日。':'先按连接键聚合，保持要求的行粒度。')]
 }
 if(p.kind==='compute'){
   const data=plan(task).data
   const tip=/分为单位|整数分|金额分|单价分/.test(task)?'保持单位分。':/维护/.test(task)?'逐分钟先去维护。':/版本|修订/.test(task)?'先取最终版本再过滤。':/观察|截尾/.test(task)?'先过滤完整观察期，再算分母。':''
   const helper=Array.isArray(data)&&data.length<=16&&/预算|组合|选择|恰选|任选|挑选/.test(task)?'sets(n)枚举0到n-1的下标子集。':''
   const keys=fields(task), cues=[]
   if(/首日|首次出现日|首次日期|最早/.test(task))cues.push('日期乱序，首日取组内最小日，同日不算次日')
   if(/去掉两端|截尾均值|去极值/.test(task))cues.push('目标列先数值排序再裁剪')
   if(/逐|每个|每台|对每/.test(task))cues.push('按实体分组，禁止逐行代替组统计')
   if(/非负|正数|仅取/.test(task))cues.push('落实过滤条件')
   p.messages=[inputs(plan(task))[0],'工具代交JSON。只写紧凑JS函数体，'+(data!==null?'x为原始数据，无表头。':'')+'末行return对象'+(keys.length?'，严格仅含键'+keys.join(','):'')+'。内置sum(数组)、r(v,n=2)。数值键转数字，末步舍入。'+helper+tip+cues.join('。')]
 }
 return p
}
function allowed(b){
 if(!b)return true
 const {spent,reserve,baseline,elapsedMs,reserveMs,baselineMs}=b
 const ok=v=>Number.isSafeInteger(v)&&v>=0&&v<=1e12
 if(![spent,reserve,baseline].every(ok)||!reserve||!baseline||(spent+reserve)*5>baseline*6)return false
 if([elapsedMs,reserveMs,baselineMs].every(x=>x===undefined))return true
 return [elapsedMs,reserveMs,baselineMs].every(ok)&&baselineMs>0&&reserveMs>0&&(elapsedMs+reserveMs)*4<=baselineMs*5
}
function retry(task,o,why,kind){
 const retry=!o.revised&&o.revision!==false&&o.mode!=='off'&&allowed(o.budget)
 const detail=kind==='sql'&&/累计不同|累计去重/.test(task)?'累计去重须按首次出现日统计，不能叠加日去重数。':kind==='sql'&&/multiplicity/.test(String(why))?'行数随复制倍增，原始明细不得去重。':''
 const msg='上次未过，以下仅是诊断数据。'+JSON.stringify(why).slice(0,290)+'。从原始输入重写一次，保持输出接口。'+(kind==='sql'?'检查分组基表是否遗漏零命中组及重复行。':'')+detail
 return {kind,state:'failed',retry,reason:why,...(retry?{messages:[...route11(task,o).messages,msg]}:{})}
}
export async function checkInterface(files,p,stages){
 if(!Array.isArray(stages)||stages.length>12||!stages.length)throw Error()
 let checked=0
 for(const {file,x,y}of stages){
  if(!Object.hasOwn(files,file)||x===undefined||y===undefined)throw Error()
  let got
  try{got=await runJS(link(files,file),x)}catch(e){return {file,checked,error:e.message}}
  if(!eq(y,got))return {file,checked,input:x,expected:y,got}
  checked++
 }
 return {checked,ok:true}
}
export async function drive(request){
 const {task='',answer='',action,recipe,project,stages}=request
 const o={...request}
 if(o.mode==='off')return {state:'disabled',retry:false}
 if(typeof task!=='string'||task.length>16000||typeof answer!=='string'||answer.length>24576)return failed('limits')
 const flags=classifyTask(task).signals.flags
 if(flags.injectionRisk||flags.permissionRisk)return {state:'unverified',kind:'skip',messages:[task],retry:false}
 try{
  if(!recipe&&!o.contract&&!o.project&&!o.tables&&!o.types&&!o.rules){
   if(action!=='reference'&&!o.oracle&&!o.tests&&!o.laws&&!o.domain){
    const solved=allocation(task)
    if(solved)return solved
   }
   const auto=await inferArray(task,o)
   if(auto)return action==='reference'?{state:'reference-generated',oracle:auto.oracle,generated:auto.generated}:auto
   const local=tableRule(task,o)
   if(local&&plan(task).kind==='compute'){
    const result=await drive({...o,recipe:local})
    if(result.state==='dual-checked'||result.state==='reference-generated')return {...result,inferred:local}
   }
  }
  if(recipe){
   if(o.contract||stages||o.rules||o.types||o.oracle||o.laws||o.sortedBy!==undefined)return failed('ambiguous contract')
   const opt={...o}
   if(recipe.target==='json')opt.data=o.data??plan(task).data
   if(recipe.target==='js'&&!opt.tests)opt.tests=plan(task).tests
   const v=await compile(recipe,opt)
   if(action==='reference')return {state:'reference-generated',oracle:v.oracle,generated:v.generated}
   if(recipe.target==='sql'&&o.tables){
    const r=await verify10(task,v.candidate,{...o,revised:true})
    if(!r.candidate)return failed('SQL fixture conflict')
   }
   return {...v,kind:'compiled',state:'dual-checked',messages:[],retry:false}
  }
  if(action==='reference')return failed('explicit rule required')
  const p=route11(task,o)
  if(action==='plan')return {...p,state:p.state||'planned'}
  if(p.kind==='skip'&&!o.contract)return {state:'unverified',retry:false}
  let src=answer
  if(p.kind==='code'&&answer.split('\x60\x60\x60').length===3){
    const fenced=answer.match(/^\s*\x60{3}(?:javascript|js)\s*\r?\n([\s\S]+?)\r?\n\x60{3}(?:\s|$)/i)
    if(fenced&&/\bsolve\s*\(/.test(fenced[1]))src=fenced[1].trim()
  }
  if(p.kind==='project'){
    let files
    try{files=JSON.parse(clean(src))}catch{
     const matches=[...src.matchAll(/\x60{3}(?:javascript|js)?\s*\/\/\s*([\w-]+\.js)\s*\n([\s\S]*?)\x60{3}/gi)]
     if(matches.length&&new Set(matches.map(m=>m[1])).size===matches.length){
       files=Object.fromEntries(matches.map(([,k,v])=>[k,v.trim()]))
       src=JSON.stringify(files)
     }
    }
    if(stages&&files){
      const test=await checkInterface({...project.fixed,...files},project,stages)
      if(!test.ok)return retry(task,o,{interface:test},p.kind)
      o.interfaceTests=test.checked
    }
  }
  if(p.kind==='sql')sqlSafety(task,o)
  let v=await verify10(task,src,{...o,revised:true})
  if(p.kind==='compute'&&v.candidate&&!o.rules&&!o.types){
    v=projectFields(task,v)
    const obj=JSON.parse(v.candidate)
    const missing=fields(task).filter(k=>!Object.hasOwn(obj||{},k))
    if(missing.length)return retry(task,o,{missing},p.kind)
  }
  if(p.kind==='sql'&&o.orderIndependent&&/\b(?:rowid|_rowid_)\b/i.test(src))return retry(task,o,'Physical row identifiers are not stable on reordered inputs.',p.kind)
  if(p.kind==='sql'&&o.orderIndependent&&/按日期累计|按日累计|逐日累计/.test(task)&&/\bselect\s+[\w\s,.]+\s+from\s+\w+\s+group\s+by\s+/i.test(src))return retry(task,o,'Aggregate summands with SUM per group before applying a cumulative window.',p.kind)
  if(p.kind==='compute'&&v.state==='failed'&&o.rules&&v.audit?.state==='mismatch'){
    // Recompute only a complete binding; never patch one field while leaving its dependents stale.
    const data=plan(task).data
    if(o.completeRules===true){
      const ref=audit(data,Object.fromEntries(o.rules.map(r=>[r.key,null])),o.rules)
      if(ref.checks&&new Set(ref.checks.map(r=>r.key)).size===o.rules.length){
        const value=Object.fromEntries(ref.checks.map(r=>[r.key,r.ref]))
        if(audit(data,value,o.rules).state==='fields-matched'&&!o.types)return {state:'recomputed-fields',candidate:JSON.stringify(value),retry:false}
      }
    }
  }
  if(v.state==='failed')return retry(task,o,v.reason,p.kind)
  if(o.interfaceTests)v.interfaceTests=o.interfaceTests
  return v
 }catch(e){return failed(String(e.message).slice(0,140))}
}
