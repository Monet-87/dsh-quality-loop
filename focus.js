// Deterministic prompts and bounded risk checks. Only the caller's framed task is authoritative.
import {advice,workflow} from './review.js'

const ledger = /待发消息|消息表|outbox|待发送事件/i
const shipped = /发货|出库|收到.{0,4}货|配送|送达|履约|签收/
const confound = /同期|与此同时|同时|同期内|期间还有|对照组|另有|自然流量|自然访客|其他因素/
const causal = /归因|因果|导致|带来|推广|广告|投放|营销|活动.{0,8}(效果|有效)|促进|起效/
const acquisition = /安装|下载|注册|访问量|浏览量|使用量|使用次数/
const sale = /付费|订阅|购买|成交/
const limitRe = /(?:总?预算(?:的?上限|不能超过|不得超过|不超过|最多|限制)?|最高可用|限额|最多花|总价上限|预算控制在)\s*(?:为|是|仅有|只有|[:：])?\s*(\d{1,9}(?:\.\d{1,2})?)\s*(万元?|千元?|元|块)/
const quoteRe = /(?:方案|供应商|选项|套餐)?\s*([A-Z])(?:方案|套餐)?\s*(?:报价|需花|需要|要|需|成本|价格|定价|花费|售价|总价|为|是|[:：])+\s*(\d{1,9}(?:\.\d{1,2})?)\s*(万元?|千元?|元|块)/g
const cents=(v,u)=>Math.round(Number(v)*100)*(u.startsWith('万')?10000:u.startsWith('千')?1000:1)
function costs(t){
 const caps=Array.from(t.matchAll(new RegExp(limitRe,'g')))
 if(caps.length!==1||/每月|每年|每台|单价|阶梯|税前|税后|美元|港元|折扣|可超|上浮|含税|未税|优惠|另计|[美欧]金/.test(t))return
 const max=cents(caps[0][1],caps[0][2]), prices=new Map()
 for(const [,key,v,u] of t.matchAll(quoteRe)){
   const cost=cents(v,u)
   if(!Number.isSafeInteger(cost)||prices.has(key))return
   prices.set(key,cost)
 }
 if(prices.size&&Number.isSafeInteger(max))return {max,prices}
}
export function risks(t){
 if(!t||t.length>16000)return {}
 return {
   budget:costs(t),
   attribution:confound.test(t)&&causal.test(t),
   proxy:acquisition.test(t)&&sale.test(t)&&/(?:未|缺|无|没有|无法|未知|仅知|不能|只有|只给|仅有|能否|是否|可否|能说明|仅显示|如何判断|不等于)/.test(t),
   event:ledger.test(t)&&shipped.test(t)
 }
}
export function brief(t,info,r){
 const f=info.signals.flags
 if(info.language!=='zh'||f.permissionRisk||f.highStakes||f.injectionRisk||f.timeliness)return null
 const tips=[]
 if(r.budget){
   const {max,prices}=r.budget
   const over=[...prices].filter(([,v])=>v>max).map(([k])=>k)
   tips.push('按同一币种和周期筛掉超预算方案。'+(over.length?'按原报价超限的有 '+over.join('、')+'。':''))
 }
 if(r.attribution)tips.push('区分同期变化和因果贡献。检查其他解释，给出可验证增量的低成本对照。')
 if(r.proxy)tips.push('区分安装、使用和实际付费。缺少交易证据时保留原指标，付费量标未知。')
 if(r.event)tips.push('分开验证事件写入、消费去重与实际履约，核对业务单号和下游记录。')
 const key=workflow(t)
 if(!tips.length&&key)tips.push(advice(key))
 if(!tips.length&&info.level==='deep')return null
 if(!tips.length&&/翻译|润色|改写|简述|摘要|起名|标题/.test(t))tips.push('忠实原意，保留专名和数字，只给所需成品。')
 if(!tips.length)return null
 const strict=/JSON|格式|字数|不超过|必须|仅输出|只输出|禁止|不得|行数|字符/.test(t)
 return ['按原要求直接交付。',...tips,strict?'核对格式、字段与各自限额。':'','缺证据勿断言，保留正确内容。'].join('')
}
const uncertain=/(?:不|未|没|无|难|缺|假设|假如|错误|误称|存疑|待查|若|如果|除非|反例|示例|错误示范|不能|避免|质疑|[?？])/u
function asserted(a,re){
 return a.split(/[。！？!?\n；;]/).some(s=>re.test(s)&&!uncertain.test(s)&&!/[“”「」]/.test(s))
}
export function scrutinize(t,a,info,report){
 if(typeof a!=='string'||!a.trim()||a.length>65536||info.kind!=='task'||info.signals.flags.injectionRisk||info.language!=='zh'||!t||t.length>16000)return report
 if(/(?:翻译|照抄|逐字|原样|虚构|保留原文|反面示范|列出错误示例)/.test(t))return report
 const r=risks(t),found=[]
 const flag=(code,fix,kind='risk')=>found.push({code,fix,kind})
 if(r.budget){
   const {max,prices}=r.budget
   for(const p of a.matchAll(/(?:推荐|首选|优先选|建议(?:选用|选择|采购|采用|选|买)|决定采用|应选|就选|选择)\s*(?:方案|供应商|套餐)?\s*([A-Z])(?![a-zA-Z])/g)){
     const v=prices.get(p[1]),prefix=a.slice(Math.max(0,p.index-40),p.index).split(/[。；！\n]/).pop()
     if(v>max&&!uncertain.test(prefix)&&!/[暂非别勿莫“「]/.test(prefix)&&!/^(?:[、和或]|与|仅当)/.test(a.slice(p.index+p[0].length))){
       flag('budget-cap',p[1]+' 按原报价 '+v/100+' 元，高于上限 '+max/100+' 元。复核币种与周期，超限时改选可行方案或说明无解。','objective')
       break
     }
   }
 }
 if(r.proxy&&asserted(a,/(?:\d[\d,.万亿]*\s*(?:名|位|人|个)?\s*(?:已)?(?:付费(?:用户|人数|会员)?|购买者|订阅用户|成交用户)|(?:付费人数|付费用户|购买人数|订阅人数|成交人数)\s*(?:有|达|为|是|[:：])?\s*\d)/)){
   const missing=/(?:没有|未(?:提供|披露|显示|公布|给出|知|列出)|缺少|不详|未知|无).{0,7}(?:付费|订阅|购买|成交)|(?:付费|购买|订阅|成交)(?:人数|量|数据|用户数)?.{0,3}(?:未知|未披露|未提供|不详|不可见)/.test(t)
   if(missing||!/(?:\d+\s*(?:名|位|个|人)?(?:已)?(?:付费|订阅|购买|成交)|(?:付费|购买|订阅|成交)(?:人数|用户数|量)?\s*(?:为|是|[:：])?\s*\d+)/.test(t))
     flag('proxy','安装或访问不提供实际交易人数。查订阅或成交记录，缺失时只保留原指标。')
 }
 if(r.event&&asserted(a,/(?:一定|证明|说明|肯定|确保|所以|已经|可见|确定|已|必然|表明).{0,12}(?:发货|出库|收到.{0,4}货|送达|配送|履约|签收)|(?:只发了?一次货|只收到一次货)/))
   flag('event-boundary','消息写入不能单独证明履约次数。按业务单号核对消费、去重和出库或签收回执。')
 if(r.attribution&&asserted(a,/(?:证明|说明|确定|证实|归功于|全靠|必然|显然|可以断定).{0,12}(?:广告|投放|活动|营销|推广|转化|因果)|(?:投放|广告|活动|推广|营销).{0,8}(?:确实有效|一定有效|导致|带来|贡献了|直接促成)/))
   flag('causal','检查同时变化的因素。将时间相关与因果贡献分开，用可比对照或分组验证。')
 if(found.length){
   report.issues.unshift(...found)
   report.checks.push(...found.map(x=>x.code))
   report.status='revise'
 }
 return report
}
// Advisory notices stay visible but do not schedule another generation.
export const needsRepair=r=>r.issues.some(i=>i.kind!=='hint'||i.code==='evidence')

