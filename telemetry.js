import {createHash,randomUUID} from 'node:crypto'
import {homedir} from 'node:os'
import {join} from 'node:path'
import {existsSync,lstatSync,realpathSync,mkdirSync,appendFileSync,statSync,renameSync,readFileSync} from 'node:fs'
export const digest=s=>createHash('sha256').update(s).digest('hex')
export const ticket=()=>({id:randomUUID(),start:Date.now()})
export function location(cwd){
 const physical=realpathSync(cwd)
 return join(homedir(),'.dsh-quality-loop','audit-v4',digest(process.platform==='win32'?physical.toLowerCase():physical).slice(0,24))
}
export function usage(u){
 if(!u)return null
 const input=u.prompt_tokens??u.input_tokens??u.inputTokens??u.input
 const output=u.completion_tokens??u.output_tokens??u.outputTokens??u.output
 const total=u.total_tokens??u.totalTokens??(input+output)
 if(![input,output,total].every(n=>Number.isSafeInteger(n)&&n>=0)||total!==input+output)return null
 return {input,output}
}
export function record(cwd,host,a,ok){
 const dir=location(cwd),f=join(dir,'events.jsonl'),now=a.ended??Date.now()
 const valid=Number.isSafeInteger(a.start)&&a.start<=now&&now-a.start<=86400000
 const u=a.meters??[], complete=u.length&&u.every(Boolean)
 const sum=k=>complete?u.reduce((n,x)=>n+x[k],0):null
 const event={version:'0.7.0',evidence:a.evidence?.state??null,host,at:now,id:/^[a-f0-9-]{36}$/i.test(a.id)?a.id:randomUUID(),
 passive:!!a.passive,guideHash:a.guideTrace?.guideHash??null,policyUsed:a.guideTrace?.policyUsed??null,calculation:a.guideTrace?.calculation??null,
 taskHash:digest(a.task),answerHash:a.final?digest(a.final.trim()):null,ms:valid?now-a.start:null,
 state:ok?'done':'error',review:a.report?.status??'unchecked',checks:a.report?.checks?.length??0,
 gaps:a.report?.issues?.length??null,revised:!!a.revised,calls:u.length||null,input:sum('input'),output:sum('output'),
 toolCalls:a.toolCalls??null,toolFailures:a.toolFailures??null,revisionTokens:complete&&!a.revised?0:complete&&a.revised?u.at(-1).input+u.at(-1).output:null}
 mkdirSync(dir,{recursive:true,mode:0o700})
 if(lstatSync(dir).isSymbolicLink()||existsSync(f)&&lstatSync(f).isSymbolicLink())throw Error('audit link')
 if(existsSync(f)&&statSync(f).size>4194304)renameSync(f,join(dir,'prior.jsonl'))
 appendFileSync(f,JSON.stringify(event)+'\n',{mode:0o600})
 return event
}
export function events(cwd){
 const dir=location(cwd)
 return ['prior.jsonl','events.jsonl'].flatMap(name=>{
   const file=join(dir,name)
   if(!existsSync(file))return []
   if(lstatSync(dir).isSymbolicLink()||lstatSync(file).isSymbolicLink()||statSync(file).size>5000000)throw Error('invalid audit')
   return readFileSync(file,'utf8').split('\n').filter(Boolean).map(x=>JSON.parse(x))
 })
}
