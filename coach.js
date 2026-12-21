import {proofRisk} from './basis.js'
import {renderCandidate} from './certify.js'
import {editContext} from './edits.js'
import {decide,parseDecision} from './decision.js'
import {guidance,checkObject,equivalent,parseRequest,unitRisk} from './business.js'
import {classifyTask,directive,buildGuide} from './engine.js'
import {brief,risks,scrutinize} from './focus.js'
import {inspect} from './review.js'
import {safeRecall} from './learning.js'
import {sha} from './loop.js'
export function guideTrace(ctx){
 return {guideHash:sha(ctx.note),policyUsed:!!ctx.policyUsed,calculation:ctx.calc?.state??null}
}
export function coach(task,db,flags={},mode='auto',lessons=[]){
 const info=classifyTask(task),text=directive(task)
 const {calculator=true,quality=true,learning=false}=flags
 if(mode==='off'||info.kind!=='task'||info.signals.flags.injectionRisk)return {note:'',info,text}
 const special=info.language==='zh'&&/(?:仅|只)(?:输出|返回)\s*(?:一个|单个)?JSON/i.test(task)&&/result、basis、next/.test(task)
 const memory=learning?editContext(task,db):{db:null}
 const ctx=info.language==='zh'?guidance(task,memory.db,{quality:special&&quality,calculator,learning}):{note:''}
 if(calculator&&!ctx.calc&&info.language==='zh'){
   const decision=decide(parseDecision(task))
   if(decision.state==='computed'){
     ctx.calc=decision
     ctx.note+='独立复算结果 '+decision.value+'。可核查依据 '+decision.proof+'。验证方式 '+decision.check+'。'
   }else{
     const v=ctx.note.match(/(?:= |指定方向差)(未知|-?\d+(?:\.\d+)?)(?:%|个百分点)/u)?.[1]
     if(v)ctx.calc=v==='未知'?{state:'unknown'}:{state:'computed',value:v}
   }
 }
 if(quality&&special){
   const cues=[]
   if(ctx.calc?.state==='computed'&&/三个字符串字段/.test(task)){
     const proposal=renderCandidate(task,ctx.calc)
     if(proposal.candidate){
       ctx.note='独立计算参考，核对题设、口径和约束后填写，原要求优先。'+proposal.candidate
       if(memory.tips)ctx.note+='\n'+memory.tips
     }
   }
   if(/后两项各不超过70/.test(task))cues.push('basis 只写一行短算式，next 只写一项复核及通过条件，分别尽量控制在45字内。')
   if(/三个字符串字段/.test(task))cues.push('result 也必须加双引号。')
   if(ctx.calc?.state==='computed')cues.push('逐字核对 result 与复算数值 '+ctx.calc.value+'，保留符号。')
   if(!ctx.calc&&/最大|最短|最小|最早|分配|重叠/.test(task))cues.push('区分可行解和最优解，复核约束与上下界，尝试反例。')
   if(memory.tips)cues.push(memory.tips)
   if(!ctx.note.startsWith('独立计算参考'))ctx.note=[ctx.note,...cues].filter(Boolean).join('\n')
 }
 if(!special&&quality){
   const short=mode==='auto'&&!lessons.length&&!/[\r\n]/.test(task)&&!info.signals.flags.exactInclude&&!info.signals.flags.exactExclude
   const guide=(short?brief(text,info,risks(text)):null)??buildGuide({text:task,mode,lessons})
   ctx.note=[guide,ctx.note].filter(Boolean).join('\n')
 }
 if(learning&&db&&!parseRequest(task)?.client){
   const saved=safeRecall(db,text,{calculator:false})
   if(saved&&ctx.note.length+saved.length<=5200)ctx.note+=saved
 }
 return {...ctx,info,text,special,original:task}
}
export function reviewDraft(ctx,answer){
 const report=inspect(ctx.text,answer,ctx.info)
 if(!ctx.special)return scrutinize(ctx.text,answer,ctx.info,report)
 const {issues,checks}=report,o=checkObject(answer)
 const flag=(code,fix)=>{if(!issues.some(v=>v.code===code))issues.push({code,fix,kind:'objective'})}
 if(!o)flag('json','只给 {"result":"数字或未知","basis":"短算式","next":"核对与通过条件"}，各值必须加双引号，禁止重复键、额外键或外部解释。')
 else{
   if(!/\d/.test(o.basis)&&ctx.text.includes('原始数字'))flag('evidence','在依据引用原始数字及核算关系，缺值说明缺失字段。')
   if([o.basis,o.next].some(x=>[...x].length>70)&&/后两项各不超过70/.test(ctx.text))flag('length','依据与下一步分别控制在70个字符内。')
   const risk=proofRisk(ctx.original??ctx.text,o,ctx.calc)
   if(risk){
     const old=issues.find(i=>i.code==='consistency')
     if(old)Object.assign(old,{fix:risk,kind:'objective'})
     else flag('consistency',risk)
   }
   if(ctx.calc){
     checks.push('metric')
     if(ctx.calc.kind&&ctx.calc.proof.length<=58&&!/\d/.test(o.basis))flag('evidence','核对可行解 '+ctx.calc.proof)
     if(unitRisk(ctx.calc,o))flag('metric','沿用来源表数值，未注明单位时不得自行补充或换算金额单位。')
     if(ctx.calc.state==='computed'&&!equivalent(o.result,ctx.calc.value))
       flag('metric','独立复算为'+ctx.calc.value+'，请对照原始数据及口径检查，修正不一致的字段。')
     if(ctx.calc.state==='unknown'&&o.result!=='未知')flag('metric','原始记录异常，校验依据不足时返回未知。')
   }
 }
 report.status=issues.length?'revise':'checked'
 return report
}

export function canUseLocal(ctx,report,independent,answer){
 return report.status==='revise'&&independent?.state==='candidate'&&
   independent.from==='last'&&independent.candidate!==answer&&!ctx.info.signals.flags.injectionRisk&&
   !ctx.info.signals.flags.permissionRisk&&report.issues.every(i=>['consistency','length'].includes(i.code))&&
   reviewDraft(ctx,independent.candidate).status==='checked'
}
