import {proof} from './runtime.mjs'
// Portable stdin protocol. Never interpolate user content into commands.
import {needsRepair} from './focus.js'
import {selectCandidate,guardedRevision} from './certify.js'
import {coach,reviewDraft,guideTrace,canUseLocal} from './coach.js'
import {acceptFiles,load} from './acceptance.js'
import {decide,parseDecision} from './decision.js'
import {acceptWorkbook,readSheet,toCSV} from './workbook.js'
import {retention} from './retention.js'
import {skillLab} from './skill-lab.js'
import {learnPolicy,compute} from './business.js'
import {stress,benefit} from './stress.js'
import {artifact,evidence} from './loop.js'
import {ticket,record,usage,events} from './telemetry.js'
import {readFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {classifyTask,buildGuide,directive} from './engine.js'
import {inspect,repairPrompt} from './review.js'
import {openLearning,safeRecall} from './learning.js'
import {createCurator} from './curator.js'
import {trace} from './evidence.js'
import {checkQuality} from './verify.js'
async function run(input) {
  const {action,task,answer,initial,rules}=input
  if(['plan','execute','recompute','reference'].includes(action))return proof(input)
  if(action==='decision'){
    const problem=input.problem??parseDecision(task),result=decide(problem)
    return {problem,...result}
  }
  if(action==='accept-workbook')return acceptWorkbook(process.cwd(),input)
  if(action==='skill-lab')return skillLab(process.cwd(),input)
  if(action==='accept-files')return acceptFiles(process.cwd(),input)
  if(action==='calculate')return compute(input.csv,input.method,input.places)
  if(action==='stress')return stress(input.cases)
  if(action==='retention')return retention(input.pairs)
  if(action==='benefit')return benefit(input.pairs)
  if(action==='learn-policy'){
    const proposal=learnPolicy(input.client,input.samples)
    return proposal?{state:'candidate',...proposal}:{state:'ambiguous'}
  }
  if(action==='artifact')return artifact(process.cwd(),input)
  if(action==='audit')return events(process.cwd())
  if(action==='check') return checkQuality({text:answer,rules})
  const learning=input.learning===true
  if(!learning&&['remember','manage','review-pending','list','final-edit'].includes(action))return {state:'disabled',reason:'learning-opt-in'}
  const store=learning?openLearning(process.cwd()):null
  if(action==='final-edit'&&store){
    const {client,operation,humanFinal,expected}=input
    if(['forget','confirm'].includes(operation))return store.observeEdit({client,operation,expected})
    const cwd=process.cwd(),source=input.source
    const ext=source.toLowerCase().endsWith('.xlsx')?'.xlsx':'.csv'
    const a=load(cwd,source,ext),b=load(cwd,input.draft,'.json'),c=load(cwd,input.final,'.json')
    const csv=ext==='.xlsx'?toCSV(readSheet(a.data,input.sheet),input.range):a.text
    if(a.hash!==load(cwd,source,ext).hash||b.hash!==load(cwd,input.draft,'.json').hash||c.hash!==load(cwd,input.final,'.json').hash) return {state:'changed'}
    return store.observeEdit({client,csv,draft:b.text,final:c.text,humanFinal})
  }
  if(action==='review-pending'&&store){
    const c=createCurator({mode:process.env.QUALITY_REVIEW_MODE==='deepseek'?'deepseek':'local'})
    c.queue(store);await c.flush();c.stop();return {ok:true}
  }
  if(action==='list'&&store) return store.read()
  if(action==='manage'&&store){store.manage(input.skill,input.operation);return {ok:true}}
  if(typeof task!=='string'||!task.trim()||task.length>16000) throw Error()
  if(action==='remember'&&store) return {ok:store.remember(task)||store.capture(task)}
  const text=directive(task),info=classifyTask(task)
  if(action==='trace') return trace(text,input)
  if(action==='guide'){
    const ctx=coach(task,store?.read(),{learning:!!store},input.mode)
    return {ticket:{...ticket(),...guideTrace(ctx)},guide:ctx.note}
  }
  if(action==='certify'&&typeof answer==='string')return selectCandidate(task,answer,initial,coach(task,store?.read(),{learning:!!store},input.mode))
  if(!['review','finish'].includes(action)||typeof answer!=='string') throw Error()
  const ctx=coach(task,store?.read(),{learning:!!store},input.mode)
  const report=reviewDraft(ctx,answer)
  const status=evidence(text,answer)
  if(status.state==='unsupported'){
    report.status='revise';report.issues.push({code:'evidence',fix:'独立回读前请勿声称执行完成。'})
  }
  const checks=rules?checkQuality({text:answer,rules}):undefined
  if(action==='finish'&&store&&report.status==='checked'&&(!checks||checks.ok)&&answer.trim()&&answer.length<=65536){
    const first=typeof initial==='string'?inspect(text,initial,info).issues.map(x=>x.code):[]
    const id=createHash('sha256').update(JSON.stringify([task,answer])).digest('hex')
    store.observe({task:text,id,report,initial:first,verified:checks?.ok})
    const c=createCurator({mode:process.env.QUALITY_REVIEW_MODE==='deepseek'?'deepseek':'local'})
    c.queue(store);await c.flush();c.stop()
  }
  if(checks&&!checks.ok){
    report.status='revise'
    report.issues.unshift({code:'explicit-rule',kind:'objective',fix:'按 checks 中未通过的规则逐项核对格式和数值，保留其他内容。'})
  }
  const independent=ctx.special?selectCandidate(task,answer,initial,ctx):undefined
  const local=action==='review'&&input.mode!=='off'&&canUseLocal(ctx,report,independent,answer)&&(!rules||checkQuality({text:independent.candidate,rules}).ok)
  const retry=action==='review'&&!local&&initial===undefined&&input.revised!==true&&needsRepair(report)&&
    !ctx.info.signals.flags.injectionRisk&&!ctx.info.signals.flags.permissionRisk&&input.mode!=='off'
  let receipt
  if(action==='finish'&&input.telemetry===true){
    const trace=guideTrace(ctx)
    try{receipt=record(process.cwd(),'workbuddy',{guideTrace:input.ticket?.guideHash===trace.guideHash?trace:null,id:input.ticket?.id,start:input.ticket?.start,task:text,final:answer,evidence:status,report,revised:!!initial&&answer!==initial,meters:Array.isArray(input.usage)?input.usage.map(usage):[]},true)}
    catch{receipt={error:'audit unavailable'}}
  }
  return {verification:{scope:'rules-only',businessVerified:false},receipt,report,checks,independent,localCandidate:!!local,retry,revision:retry?guardedRevision(repairPrompt(report,info.language==='en'),report,task,answer,ctx):''}
}
try{
  const input=readFileSync(0,'utf8').replace(/^\uFEFF/,'')
  if(input.length>200000) throw Error()
  console.log(JSON.stringify(await run(JSON.parse(input))))
}catch{ console.error('Invalid input or unavailable project memory. No quality verdict.');process.exitCode=1 }
