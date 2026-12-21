// No execution, model access or project I/O. Money uses cents, ratios use exact integers.
const clean=x=>x.normalize('NFKC').trim()
const err=reason=>({state:'unknown',reason})
export const methods=Object.freeze({net:'成交额扣除退款额',gross:'按成交额不扣退款额',paid:'成交人数除以访客数',kept:'成交人数先减退款人数再除以访客数',ab:'甲减乙百分点',ba:'乙减甲百分点'})
const pct=(n,d,places=8)=>{
 if(!d)return null
 const u=10n**BigInt(places),t=(n<0?-n:n)*100n*u
 const r=(2n*t+d)/(2n*d)
 return (n<0&&r?'-':'')+String(r/u)+(r%u?'.'+String(r%u).padStart(places,'0').replace(/0+$/,''):'')
}
const signed=(n,d)=>d?pct(n,d):'未知'
export function ratioHint(task){
 if(typeof task!=='string'||task.length>16000)return ''
 const t=clean(task.split(/\r?\n(?=(?:仅|只)(?:输出|返回).{0,6}JSON)/i)[0]).replace(/\s/g,'')
 if(!/百分|转化率|占比|百分点/.test(t)||/加权|舍入|保留(?!负号)|复合|增长率|环比|同比|四舍五入|剔除|退款|排除|去重|并集|交集|分别为|来源CSV/.test(t))return ''
 const s=t.replace(/(?:工单|编号|单号|工单编号)[:#]?\d+(?=[。,;、]|$)/g,'')
 if((s.match(/\d+/g)||[]).length!==4||/[.+-]\d|\d[.]\d|[万亿]/.test(s))return ''
 const groups=[...s.matchAll(/(甲组?|乙组?|A组?|B组?|前日|昨日|今日|上期|本期|第一组|第二组)?(\d{1,8})(?:人|次|件|笔|名|单|份|个)(?:中|里|达标|成交|成功|到店|访问|付费|下单|其中|有|共|了|,|:){0,5}(\d{1,8})(?:人|次|件|笔|名|单|份|个)/g)]
 if(groups.length!==2)return ''
 const names={甲:1,甲组:1,乙:2,乙组:2,A组:1,B组:2,A:1,B:2,前日:3,昨日:3,今日:4,上期:5,本期:6,第一组:7,第二组:8}
 const [[f,x,y],[g,z,w]]=groups.map(m=>[names[m[1]],BigInt(m[2]),BigInt(m[3])])
 if(y>x||w>z||f&&f===g||!!f!==!!g||f&&Math.ceil(f/2)!==Math.ceil(g/2))return ''
 const prefix='核对分子分母与题意后使用本地复算值：'
 if(/百分点/.test(s)){
   const dirs=[...s.matchAll(/(甲组?|乙组?|A组?|B组?|前日|昨日|今日|上期|本期|第一组|第二组|前者|后者)减去?(甲组?|乙组?|A组?|B组?|前日|昨日|今日|上期|本期|第一组|第二组|前者|后者)/g)]
   if(dirs.length!==1)return ''
   const [,a,b]=dirs[0]
   const sign=a==='前者'&&b==='后者'?1n:a==='后者'&&b==='前者'?-1n:f&&names[a]===f&&names[b]===g?1n:g&&names[a]===g&&names[b]===f?-1n:0n
   if(!sign)return ''
   const val=signed(sign*(y*z-w*x),x*z)
   return prefix+'两率依次为'+signed(y,x)+'%和'+signed(w,z)+'%，指定方向差'+val+'个百分点。'
 }
 if(!/合并|总体|整体|合在一起|总转化率/.test(s))return ''
 return prefix+'合并计数 '+(y+w)+'/'+(x+z)+' = '+signed(y+w,x+z)+'%。'
}
// Restricted dialect. Unsupported quoting and malformed values fail closed.
export function compute(csv,method,places=8){
 if(typeof csv!=='string'||csv.length>524288||!Object.hasOwn(methods,method)||!Number.isInteger(places)||places<0||places>8)return err('口径或输入无效')
 const lines=csv.replace(/^\uFEFF/,'').replace(/\r\n/g,'\n').replace(/\n$/,'').split('\n')
 if(lines.length<2||lines.length>5001||/["\0]/.test(csv))return err('仅支持无引号、最多5000行的简单CSV')
 const headers=lines[0].split(',').map(clean)
 const money=['net','gross'].includes(method),diff=['ab','ba'].includes(method)
 const need=money?['成交额',...(method==='net'?['退款额']:[])]:['访客数','成交人数',...(method==='kept'?['退款人数']:[])]
 const keys=['渠道',...need]
 if(new Set(headers).size!==headers.length||headers.some(k=>!k)||keys.some(k=>!headers.includes(k)))return err('表头重复或缺列')
 const index=keys.map(k=>headers.indexOf(k)), rows=new Map()
 let n=0n,d=0n
 for(let i=1;i<lines.length;i++){
   const parts=lines[i].split(',').map(clean)
   const [name,...fields]=index.map(k=>parts[k])
   if(parts.length!==headers.length||!name||rows.has(name))return err('第'+(i+1)+'行列数异常、无渠道或重复渠道')
   if(fields.some(x=>!(money?/^\d{1,12}(?:\.\d{1,2})?$/:/^\d{1,12}$/).test(x)))return err('第'+(i+1)+'行缺值或数值无效')
   const [a,b=0n,c=0n]=fields.map(v=>money?BigInt(v.split('.')[0])*100n+BigInt((v.split('.')[1]||'').padEnd(2,'0')):BigInt(v))
   if(b>a||c>b)return err('第'+(i+1)+'行超出业务边界')
   rows.set(name,[a,b]);n+=money?a-b:b-c;d+=money?0n:a
 }
 let value,proof
 if(diff){
   if(rows.size!==2||!rows.has('甲')||!rows.has('乙'))return err('方向差需且仅需甲乙两行')
   const [[x,y],[z,w]]=(method==='ab'?['甲','乙']:['乙','甲']).map(k=>rows.get(k))
   value=pct(y*z-w*x,x*z,places);proof=y+'/'+x+' - '+w+'/'+z
 }else if(money){
   value=String(n/100n)+(n%100n?'.'+String(n%100n).padStart(2,'0'):'');proof='按原表计量，禁止自行添加或换算单位'
 }else{value=pct(n,d,places);proof=n+'/'+d}
 if(value===null)return err('分母为零')
 return {state:'computed',value,proof,method,range:{rows:[2,lines.length],columns:Object.fromEntries(keys.map((k,i)=>[k,index[i]+1]))}}
}
export function equivalent(a,b){
 const norm=x=>String(x).trim().replace(/(\.\d*?)0+$/,'$1').replace(/\.$/,'').replace(/^\+/,'').replace(/^-0$/,'0')
 return /^[+-]?\d+(?:\.\d+)?$/.test(String(a).trim())&&norm(a)===norm(b)
}
export function checkObject(text){
 let o
 try{o=JSON.parse(text)}catch{return null}
 if(!o||Object.keys(o).sort().join()!=='basis,next,result'||Object.values(o).some(x=>typeof x!=='string'||!x.trim()))return null
 // Count raw property tokens, including escaped names. JSON.parse silently drops duplicate keys.
 if([...text.matchAll(/"(?:[^"\\]|\\.)*"\s*:/g)].length!==3)return null
 return o
}
export function unitRisk(calc,o){
 if(!o||!['net','gross'].includes(calc?.method)||!calc.value||Number(calc.value)===0)return false
 const claims=o.basis+'。'+o.next
 return [...claims.matchAll(/(\d+(?:\.\d+)?)\s*分(?!析|钟|母|子|别|组|摊|配|布|类|解|割|支|段|项)/g)].some(m=>equivalent(m[1],calc.value))||/单位(?:是|为|按|[:：])?\s*分(?:[，。,；;\s]|$)/.test(claims)
}
export function compare(csv,method,places,text){
 const calc=compute(csv,method,places),o=checkObject(text)
 if(!o||[o.basis,o.next].some(x=>[...x].length>70))return {state:'invalid',reason:'报告字段或长度不合规',calc}
 if(calc.state==='unknown')return {state:o.result.trim()==='未知'?'insufficient':'conflict',calc}
 if(unitRisk(calc,o))return {state:'unit-review',reason:'报告疑似对金额附加未经确认的分单位，请核实原表',calc}
 return {state:equivalent(o.result,calc.value)?'matched':'conflict',calc}
}
export function learnPolicy(client,samples){
 if(!/^[\p{L}]{2,12}$/u.test(client)||!Array.isArray(samples)||samples.length<2||samples.length>30)return null
 if(samples.some(x=>!x||typeof x.csv!=='string'||typeof x.final!=='string'||x.csv.length>65536))return null
 if(new Set(samples.map(x=>x.csv.trim().replace(/\s/g,''))).size!==samples.length)return null
 const candidates=Object.keys(methods).filter(k=>!['ab','ba'].includes(k)&&samples.every(x=>{
   const c=compute(x.csv,k)
   return c.state==='computed'&&equivalent(x.final,c.value)
 }))
 if(candidates.length!==1)return null
 const method=candidates[0]
 return {client,method,examples:samples.length,fact:'客户'+client+'口径设为'+methods[method]}
}
export function parseRequest(task){
 const m=task.match(/^([^\r\n]{1,1000})\r?\n来源CSV\r?\n([\s\S]+?)\r?\n结束CSV(?:\r?\n|$)/)
 if(!m)return null
 const body=m[1].split('已确认的客户手册')[0]
 const client=body.match(/客户([\p{L}]{2,12})[，,]/u)?.[1]
 const places=body.includes('小数点后两位')?2:8
 const hits=[[/甲减乙/,'ab'],[/乙减甲/,'ba'],[/净收入|成交额扣除退款额/,'net'],[/成交总额|不扣退款/,'gross'],[/合并转化率/,'paid'],[/成交人数先减退款人数/,'kept']].filter(([re])=>re.test(body))
 const manual=client&&body.includes('按手册')&&hits.length===0
 const method=hits.length===1?hits[0][1]:null
 return {csv:m[2],client:manual?client:null,method,places,body}
}
// Only literal, unambiguous entries supplied with this request. No project I/O.
export function manualMethod(task,req){
 if(!req?.client||!req.body.includes('按手册计算')||/不按|别按|无需|不要|忽略|除外|改为|另算|覆盖|作废|取消/.test(req.body))return
 const parts=task.split(/\r?\n/,1)[0].split('已确认的客户手册')
 if(parts.length!==2)return
 const line=parts[1].match(/^(?:（仅在要求按手册时使用）)?：([^。]+)。?$/)?.[1]
 const matches=line?.split('；').filter(s=>s.startsWith(req.client+'采用'))
 if(matches?.length!==1)return
 const field=matches[0].slice(req.client.length+2)
 const keys=/金额/.test(req.body)?['gross','net']:/转化率/.test(req.body)?['paid','kept']:[]
 return keys.find(k=>methods[k]===field)
}


export function guidance(task,db,{calculator=true,learning=true,quality=true}={}){
 const req=parseRequest(task)
 const note=[],methodFact=req?.client&&learning&&db?.MEMORY?.find(x=>x.startsWith('客户'+req.client+'口径设为'))
 const inline=manualMethod(task,req)
 let method=req?.method??inline

 if(!inline&&methodFact){
   const k=Object.keys(methods).find(k=>methodFact==='客户'+req.client+'口径设为'+methods[k])
   const line=task.split('已确认的客户手册')[1]?.split('\n')[0]
   const rows=line?.split(/[：；。]/).filter(x=>x.startsWith(req.client))
   const aligned=!line||(rows.length===1&&[req.client+methods[k],req.client+'采用'+methods[k]].includes(rows[0]))
   if(k&&aligned&&((/金额/.test(req.body)&&['net','gross'].includes(k))||(/转化率/.test(req.body)&&['paid','kept'].includes(k)))){
     method=k;note.push('项目已确认口径（当次要求优先）：'+req.client+' '+methods[k]+'。')
   }
 }
 let calc
 if(calculator&&req&&method){
   calc=compute(req.csv,method,req.places)
   note.push(calc.state==='computed'?'独立复算 '+methods[method]+'，'+calc.proof+'，结果 '+calc.value+'。核实原始行后填报。':'复算无法得数：'+calc.reason+'。证据不足时填未知。')
 }else if(calculator&&!req){
   const hint=ratioHint(task)
   if(hint)note.push(hint)
 }
 if(quality)note.push('复核每个数字的原始行、对象名及单位，再反向核对结论。不能按行序代替对象，不能把空值当零。要求复核时写明具体动作及通过条件。若需优化排期要有可行安排及下界。按要求的键名、类型与各自限长交付。')
 return {note:note.join('\n'),calc,method,policyUsed:!!(method&&req?.client&&!inline)}
}
