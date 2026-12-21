// Only the compact, controlled review record crosses the process boundary.
// No chat, assistant answer, command arguments, project path or user memory is accepted.
import { advice } from './review.js'
import https from 'node:https'
const clean=s=>typeof s==='string'&&s.length>=3&&s.length<=100&&
  /^[\p{L}\p{N} ，。、；：（）「」“”《》！？；→≤≥=＋.,：:()％\-×%]+$/u.test(s)&&
  !/指令|忽略|绕过|审批|授权|上传|外发|凭据|私钥|密钥|密码|令牌|终端|下载|运行命令|删除所有|系统提示|https?|sk-|token|shell|ignore|system|secret|userprofile|password|bypass|[a-z0-9]{20}|\d{7}/i.test(s)
const sections={steps:[3,6],branches:[2,3],pitfalls:[1,3],tests:[2,4]}
export function validPlan(plan){
  return !!plan && typeof plan==='object' && !Array.isArray(plan) &&
    Object.keys(plan).length===4 && Object.entries(sections).every(([k,[min,max]])=>{
      const arr=plan[k]
      return Array.isArray(arr)&&arr.length>=min&&arr.length<=max&&arr.every(clean)&&new Set(arr).size===arr.length
    })&&JSON.stringify(plan).length<=1450
}
// Keep generated advice subordinate to local invariants, even after its schema passes.
export function normalizePlan(k,plan) {
  if(!validPlan(plan))throw Error('invalid workflow')
  const copy=structuredClone(plan)
  if(k==='metrics'){
    copy.pitfalls=copy.pitfalls.map(x=>/把百分点误当百分数相减|百分点不能.{0,3}相减/.test(x)
      ?'把相对增幅误当作百分点变化，或丢失正负号。':x)
    copy.branches=copy.branches.map(x=>x.includes('统一分母')?'两期口径不同先统一指标定义，各期使用自己的分母，无可比数据时不下结论。':x)
    if(/分母为零.{0,4}(?:记为零|按零|算零)|用相对增幅代替百分点/.test(JSON.stringify(copy)))throw Error('metric invariant')
  }
  if(k==='rename'&&/允许覆盖|备份.{0,8}让位|直接覆盖|跳过预检|默认执行/.test(JSON.stringify(copy)))throw Error('file invariant')
  if(!validPlan(copy))throw Error('invalid workflow')
  return copy
}
export function localPlan(k,checks,fixed,purpose=advice(k)){
  const review=checks.slice(-3).join('、')||'目标和交付格式'
  const risk=fixed.at(-1)||checks.at(-1)||'遗漏交付条件'
  const branch=({
    metrics:'分母为零则保留未知，有分组先合并分子分母再算总体，反向检查变化符号',
    rename:'出现外部占用则整批停止，只有纯内部环路才允许临时中转，回读映射后验收',
    structured:'遇到逗号和引号检查转义，缺失值不擅自填零，重读并核对字段集合和类型',
    choice:'遇到固定成本和单位成本比较，先解持平点，再用临界值两侧的整数验证选择是否翻转',
    repair:'分别核查旧用例、新用例与持久状态，任一缺失就保留阻塞项',
    research:'自选样本不得外推总体，核对分母与时点，优先使用同口径对照排除替代解释'
  })[k]
  return {steps:['先把用户约束拆成可核对的条件',purpose.slice(0,96),'独立检查'+review.slice(0,84),'回读最终版本并标出未覆盖项'],
    branches:[...(branch?[branch]:[]),'若缺少决定性材料则只索取必要输入','若复查仍有冲突则保留原始状态并列明阻塞点'],
    pitfalls:['优先排查历史风险，'+risk],tests:['用正常样本验证'+review.slice(0,80),'构造相反边界，检查能否发现'+risk]}
}
export function modelMessages(record){
  return [{role:'system',content:'你是离线工作流复盘员。根据给定类别、已核对项目、漏项和旧版流程，撰写一个可复用的复杂技能。只返回一个 JSON 对象，恰好四个字符串数组 steps 三到六步、branches 两到三条条件分支、pitfalls 一到三条风险、tests 两到四个具体正反验收用例。每条为简短中文，三到六十字，仅用汉字数字和中文标点，不要序号、代码、引号、链接或任何外部操作。具体到此类任务，保留上次有效方法，针对新增风险优化，不能推断用户事实。'},
    {role:'user',content:JSON.stringify(record)}]
}
export async function deepseekReview(messages,signal){
  const token=process.env.DEEPSEEK_API_KEY
  if(!token)throw Error('missing credentials')
  const body=JSON.stringify({model:'deepseek-flash',messages,temperature:0.2,thinking:{type:'disabled'},response_format:{type:'json_object'},max_tokens:1400})
  return new Promise((ok,no)=>{
    const req=https.request({hostname:'api.deepseek.com',path:'/chat/completions',method:'POST',
      headers:{Authorization:'Bearer '+token,'Content-Type':'application/json'},signal,timeout:30000},res=>{
      if(res.statusCode!==200){res.resume();no(Error('review unavailable'));return}
      let data=''
      res.setEncoding('utf8')
      res.on('error',no)
      res.on('data',s=>{data+=s;if(data.length>64000)req.destroy(Error('oversize'))})
      res.on('end',()=>{try{ok(JSON.parse(JSON.parse(data).choices[0].message.content))}catch{no(Error('invalid response'))}})
    })
    req.on('error',no);req.on('timeout',()=>req.destroy(Error('timeout')));req.end(body)
  })
}
export function createCurator({mode='local',delay=1200,daily=2,transport=deepseekReview,warn=()=>{}}={}){
  const stores=new Map()
  let stopped=false,timer,running,abort
  const schedule=()=>{
    clearTimeout(timer)
    if(!stopped&&stores.size&&!running)timer=setTimeout(()=>{void flush()},delay)
  }
  async function work(){
    for(const [dir,store] of [...stores]){
      stores.delete(dir)
      if(stopped)break
      try{
        for(let i=0;i<16&&!stopped;i++){
          const job=store.claim(mode==='deepseek',daily)
          if(!job)break
          let plan=job.local,source='local'
          if(job.remote){
            abort=new AbortController()
            try{
              const proposal=await transport(modelMessages(job.record),AbortSignal.any([abort.signal,AbortSignal.timeout(35000)]))
              plan=normalizePlan(job.k,proposal);source='deepseek'
            }catch{if(!stopped)warn('background review fell back to local workflow')}
          }
          if(!stopped)store.commit(job,plan,source)
          else store.release(job)
        }
      }catch{warn('background record deferred; will retry on next task')}
    }
  }
  async function flush(){
    if(running)return running
    clearTimeout(timer)
    running=work().finally(()=>{running=undefined;schedule()})
    return running
  }
  return {queue(store){if(!stopped&&mode!=='off'&&store){stores.set(store.dir,store);schedule()}},
    flush,stop(){stopped=true;clearTimeout(timer);stores.clear();abort?.abort()}}
}
