import {isDeepStrictEqual as eq} from 'node:util'
import {runJS,plan} from './proof.mjs'

// Two implementations per family. Numeric parameters come from the task, never from observed answers.
const families={
 next:[
  function(x,k){return x.map((n,i)=>x.findIndex((v,j)=>j>i&&v>=n+k))},
  function(x,k){let y=x.map(()=>-1),open=[];for(let i=0;i<x.length;i++){open=open.filter(j=>{if(x[i]-x[j]<k)return true;y[j]=i;return false});open.push(i)}return y}
 ],
 gap:[
  function(x,k){function f(i){return i<0?0:Math.max(f(i-1),x[i]+f(i-k))}return f(x.length-1)},
  function(x,k){const f=[0];for(let i=1;i<=x.length;i++)f.push(Math.max(f[i-1],x[i-1]+f[Math.max(0,i-k)]));return f[x.length]}
 ],
 shortest:[
  function(x,k){for(let n=1;n<=x.length;n++)for(let j=n;j<=x.length;j++)if(x.slice(j-n,j).reduce((a,b)=>a+b,0)>=k)return [j-n,j];return []},
  function(x,k){let best=[],s=[0],q=[],p=0;for(let i=0;i<=x.length;i++){if(i)s.push(s[i-1]+x[i-1]);while(p<q.length&&s[i]-s[q[p]]>=k){const j=q[p++];if(!best.length||i-j<best[1]-best[0])best=[j,i]}while(q.length>p&&s[q.at(-1)]>=s[i])q.pop();q.push(i)}return best}
 ],
 segments:[
  function(x,k){const f=[0];for(let i=0;i<x.length;i++){let s=0,m=f[i];for(let j=i;j>=0;j--){s+=x[j];if(s===k)m=Math.max(m,f[j]+1)}f.push(m)}return f[x.length]},
  function(x,k){let n=0,s=0;const seen=new Set([0]);for(const a of x){s+=a;if(seen.has(s-k)){n++;s=0;seen.clear()}seen.add(s)}return n}
 ]
}

// Strict subset planning grammar: one objective, 1-4 upper bounds, lexicographic tie-breaks.
// Independently traverse the feasible tree and the full subset mask space.
export function allocation(task){
 const p=plan(task),s=task.split('\n数据')[0]
 const m=s.match(/^(?:计算|优化|计算优化|分析)[，,]仅返回严格JSON对象。行\[([一-龥,，]+)\][，,]下标从0起。选择至多(\d+)项[，,]([^。]+)。([^。]+)。返回([^。]+)。?$/)
 if(!m||p.kind!=='compute')return
 const cols=m[1].split(/[,，]/),a=p.data,limit=Number(m[2])
 const valid=n=>Number.isSafeInteger(n)&&n>=0&&n<=1e7
 if(cols.length<2||cols.length>5||new Set(cols).size!==cols.length||!Array.isArray(a)||!a.length||a.length>16||!valid(limit)||!a.every(x=>Array.isArray(x)&&x.length===cols.length&&x.every(valid)))return
 const index=name=>cols.indexOf(name.replace(/^总/,''))
 const cap=new Map()
 for(const v of m[3].split(/[，,、]/)){
   const z=v.match(/^([一-龥]+?)(?:不超过|最多|<=)(\d+)$/)
   if(!z||index(z[1])<0||cap.has(index(z[1]))||!valid(+z[2]))return
   cap.set(index(z[1]),+z[2])
 }
 const rank=m[4].split(/[，,、]/),obj=rank.shift()?.match(/^([一-龥]+)最大优先$/)
 if(!obj||index(obj[1])<0||cap.has(index(obj[1]))||cap.size!==cols.length-1||rank.pop()!=='再升序下标列表字典序小')return
 const value=index(obj[1]),order=[]
 for(const v of rank){
   const f=v.match(/^再([一-龥]+)(?:少|小|低)$/)
   if(!f||!cap.has(index(f[1])))return
   order.push(index(f[1]))
 }
 const names=new Map()
 for(const v of m[5].split(/[、，,]/)){
   const z=v.match(/^([一-龥]+)([A-Za-z][A-Za-z0-9_]*)$/)
   if(!z)return
   const j=z[1]==='选中下标数组'?-1:index(z[1])
   if(j<0&&z[1]!=='选中下标数组'||names.has(j))return
   names.set(j,z[2])
 }
 if(names.size!==cols.length+1||new Set(names.values()).size!==names.size)return
 let best
 const visit=(i,sum,pick)=>{
   if(pick.length>limit)return
   for(const [j,c]of cap)if(sum[j]>c)return
   if(i===a.length){
     const score=[-sum[value],...order.map(j=>sum[j]),...pick,-1]
     let j=0
     if(best)while(j<score.length&&score[j]===best.score[j])j++
     if(!best||score[j]<best.score[j])best={sum,pick,score}
     return
   }
   visit(i+1,sum,pick)
   visit(i+1,sum.map((n,j)=>n+a[i][j]),[...pick,i])
 }
 visit(0,cols.map(()=>0),[])
 let min,chosen
 for(let b=0;b<1<<a.length;b++){
   let count=0,letters='',tot=Array(cols.length).fill(0)
   for(let i=0;i<a.length;i++)if(b>>i&1){
     count++;letters+=String.fromCharCode(65+i)
     for(let j=0;j<cols.length;j++)tot[j]+=a[i][j]
   }
   if(count>limit||tot.some((v,i)=>cap.has(i)&&v>cap.get(i)))continue
   const key=[1e9-tot[value],...order.map(i=>tot[i])].map(x=>String(x).padStart(10,'0')).join('')+letters
   if(!min||key<min){min=key;chosen={tot,letters}}
 }
 if(!eq(chosen.tot,best.sum)||!eq([...chosen.letters].map(c=>c.charCodeAt(0)-65),best.pick))return
 const v=Object.fromEntries([...names].map(([j,k])=>[k,j<0?best.pick:best.sum[j]]))
 return {kind:'allocation',state:'dual-checked',candidate:JSON.stringify(v),messages:[],retry:false,checkedMasks:1<<a.length}
}
export function sqlSafety(task,o){
 const s=task.split('样本')[0]
 if(o.orderIndependent&&o.tables&&!o.multiplicity&&Object.keys(o.tables).length===1&&o.expected?.length&&o.expected.every(r=>r.length===2&&Number.isInteger(r[1]))&&/高于|超过|低于/.test(s)&&/平均|均值/.test(s)&&/行数/.test(s)&&!/去重|不同|排名|仅前|窗口|连续|累计/.test(s)){
   o.multiplicity={table:Object.keys(o.tables)[0],scale:[1]}
 }
}


// Infer only a complete flat set of unambiguous scalar reductions with one simple predicate.
// The compiler rejects unsupported input domains and rechecks the results by a second algorithm.
export function tableRule(task,o){
 if(o.recipe||o.contract||o.tests||o.rules||o.project||o.tables||o.types)return
 const s=task.split('\n数据')[0],keys=fields(task)
 const h=s.match(/行[【\[]([^】\]]{1,100})[】\]]([^。]*。)?([^。]+)。?$/)
 if(!h||!keys.length)return
 const cols=h[1].split(/[,，、]/).map(x=>x.trim())
 if(!cols.every(c=>/^[一-龥]{1,12}$/.test(c))||cols.length!==new Set(cols).size)return
 let body=h[3]
 if(h[2]&&!/^[，,]?(均为数字|可含负值|可负|均为整数|非空整数)*。$/.test(h[2]))return
 let filter
 const cond=body.match(/^(?:仅|只取|筛选)([一-龥]+?)(非负|正数|为正|为负|不小于|不大于|>=|<=|>|<|=|!=)(-?\d*)[，,]/)
 if(cond){
  const [,c,rel,v]=cond,op=({'非负':'>=','正数':'>','为正':'>','为负':'<','不小于':'>=','不大于':'<='})[rel]||rel
  if(!cols.includes(c)||(!v)!==['非负','正数','为正','为负'].includes(rel))return
  filter=[cols.indexOf(c),op,Number(v||0)]
  body=body.slice(cond[0].length)
 }
 // Read the key boundaries instead of splitting a metric name such as 总和.
 const metrics=[]
 for(const key of keys){
   let idx=body.indexOf(key)
   if(idx<1)return
   const name=body.slice(0,idx).replace(/^(?:和|、|，|,)?(?:求|输出|返回)?/,'')
   body=body.slice(idx+key.length)
   if(['总行数','行数','记录数'].includes(name)){metrics.push(['count']);continue}
   const opts=[]
   for(const [j,c]of cols.entries()){
    for(const [k,list]of Object.entries({sum:[c+'总和',c+'合计'],unique:['不同'+c+'个数',c+'去重数'],min:[c+'最小值'],max:[c+'最大值'],span:[c+'极差']})){
     if(list.includes(name))opts.push([k,j])
    }
   }
   if(opts.length!==1)return
   metrics.push(opts[0])
 }
 if(body)return
 return {target:'json',metrics,names:keys,width:cols.length,...filter?{filter}:{}}
}
export async function inferArray(task,o){
 if(o.oracle||o.domain||o.laws||o.sortedBy!==undefined||o.project||o.contract||o.tables||o.recipe)return
 const {tests,kind}=plan(task,o),s=task.split('\n用例')[0]
 if(kind!=='code'||!Array.isArray(tests)||tests.length<2||tests.length>12||!tests.every(t=>Array.isArray(t?.x)&&t.x.length<=15&&t.x.every(v=>Number.isInteger(v)&&Math.abs(v)<1e6)))return
 if(!/整数数组/.test(s)||/循环|环形|取模|复杂度|大整数|恰好选|至多选|最多选\d|对数时间|线性时间|不允许|额外|只能|限制|排除|除外|绝对值|严格大于|逆序|排序/.test(s))return
 const patterns={
 next:/右(?:侧|边)(?:首个|第一个)至少比(?:它|当前值)大(\d+)的下标[，,]不(?:存在|满足)(?:填|返回)-1/,
 gap:/(?:下标差|位置间隔)至少(\d+)[，,].{0,6}最大(?:总)?和[，,]可(?:全不选|不选)/,
 shortest:/和(?:至少|不低于)(\d+)的最短连续段\[起点[,，]结束点不含\][，,]并列取最早[，,]无则\[\]/,
 segments:/最多(?:选|取)(?:几个|多少个)互不(?:相交|重叠)的连续(?:非空)?段.{0,6}每段和(?:都)?(?:等于|为)(-?\d+)/
 }
 for(const [family,pat]of Object.entries(patterns)){
  const m=s.match(pat)
  if(!m)continue
  const k=Number(m[1])
  if(!Number.isSafeInteger(k)||Math.abs(k)>10000||family!=='segments'&&k<=0)return
  const [ref,fast]=families[family]
  const wrap=f=>'function solve(x){return ('+f.toString()+')(x,'+k+')}'
  const candidate=wrap(fast),oracle=wrap(ref)
  if(!tests.every(t=>eq(t.y,ref(t.x,k))))return
  const cases=[[],[0],[k,k,k],[0,k-1,k],[1,-1,k,-k,k],[k+1,2,k-1,1,-1,4],[2,-3,1,0,1,2,k,-1,k]]
  for(const x of [...cases,...tests.map(t=>t.x)]){
   if(!eq(await runJS(candidate,x),ref(x,k)))return
  }
  return {state:'dual-checked',kind:'array',family,parameter:k,candidate,oracle,generated:cases.length,messages:[],retry:false}
 }
}
export function fields(task){
 const s=task.split('\n数据')[0]
 if(!/严格JSON对象/.test(s)||!/无额外字段|仅返回|只返回/.test(s))return []
 const names=s.replace(/JSON/g,'').match(/[A-Za-z_][A-Za-z_0-9]*/g)||[]
 return names.length>=2&&names.length<=10&&new Set(names).size===names.length?names:[]
}
export function projectFields(task,v){
 const keys=fields(task)
 if(!v.candidate||!keys.length)return v
 const x=JSON.parse(v.candidate)
 if(!x||typeof x!=='object'||Array.isArray(x)||!keys.every(k=>Object.hasOwn(x,k)))return v
 const removed=Object.keys(x).filter(k=>!keys.includes(k))
 return removed.length?{...v,removed,candidate:JSON.stringify(Object.fromEntries(keys.map(k=>[k,x[k]])))}:v
}
