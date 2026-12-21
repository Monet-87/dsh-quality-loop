// Profiling accepts caller-owned observations only. Never infer trust from the task text.
export function capability(o={}){
 const model=typeof o.model==='string'?o.model.toLowerCase().split('/').at(-1):''
 const h=o.history
 if(h&&Number.isSafeInteger(h.n)&&h.n>=30&&[h.native,h.assisted,h.msRatio,h.tokenRatio].every(Number.isFinite)&&
    [h.native,h.assisted].every(x=>0<=x&&x<=1)&&h.msRatio>0&&h.tokenRatio>0){
   if(h.native>=.95||h.assisted<h.native||h.assisted-h.native<.02&&(h.tokenRatio>1||h.msRatio>1))return 'verify'
   if(h.assisted-h.native>=.08&&h.msRatio<=1.1&&h.tokenRatio<=1.15)return 'assist'
 }
 if(o.effort==='verify'||o.effort==='assist')return o.effort
 return /^(?:kimi-)?k3\.1-pro(?:$|-)|^gpt-6\.3-astra(?:$|-)/.test(model)?'verify':
 /^(?:deepseek-|kimi-k3$|k3$)/.test(model)?'assist':'default'
}
export function dispatch(p,task,o){
 const tier=capability(o)
 if(tier==='default'||o.profile&&o.profile!=='full'||o.contract||o.recipe||o.selection||o.rules||o.types)return p
 if(o.highRisk||o.blocker||o.risky)return p
 const smallK=typeof o.model==='string'&&/^(?:kimi-)?k3$/i.test(o.model.split('/').at(-1))
 const direct={...p,route:'verify-first',messages:[task]}
 if(!smallK&&p.kind==='project'&&o.stages?.length<=12&&o.tests?.length<=32&&Array.isArray(o.stages)&&o.stages.length&&o.stages.every(t=>Array.isArray(t?.x)&&Array.isArray(t?.y))&&Array.isArray(o.tests)&&o.tests.length&&o.tests.every(t=>Array.isArray(t?.x)&&Array.isArray(t?.y))){
  // Remove only structured fixtures which remain available for local verification.
  let core=task
  for(const sample of [o.stages.map(t=>t.y),...o.tests]){
   const literal=JSON.stringify(sample)
   if(literal.length>=120&&core.length-literal.length>140&&core.indexOf(literal)===core.lastIndexOf(literal))core=core.replace(literal,'[本地核验]')
  }
  return {...direct,route:'compact-project',messages:['用最短清晰实现。每个模块只读上游数组，逐个独立实现。不演算样例，无注释，严格JSON。\n'+core]}
 }
 if(['project','code'].includes(p.kind))return direct
 if(p.kind==='sql')return direct
 if(!o.schema)return p
 if(tier==='verify'){
  // A mandatory program probe cannot be applied to a scalar answer.
  if(o.probes||o.challenge||o.stages||o.oracle||o.tests)return p
  return {...direct,mode:'record'}
 }
 const specification=s=>s.replace(/^(?:仅|只)(?:返回|交付|输出)(?:严格)?JSON[，,。：:]?/i,'返回对象的')
 if(p.kind==='compute'&&p.mode==='program'&&o.probes){
   const core=specification(p.messages[0])
   const columns=core.match(/行\[([^\]\n]{1,90})\]/)?.[1]?.split(/[,，]/)
   if(smallK&&!/版本|修订|去重|最新/.test(core)&&columns&&new Set(columns).size===columns.length&&columns.every(c=>/^[\p{L}][\p{L}0-9_]{0,16}$/u.test(c))){
    return {...p,route:'named-query',helpers:true,columns,messages:[
     '只交短JS函数体，禁止注释。x是对象数组，每行字段名'+JSON.stringify(columns)+'，按名称访问。G(x,"字段名")按字段分组，返回每组行数组组成的数组。sum(数值数组)求和，先分组再组内筛选，末行return对象。\n'+core]}
   }
   return {...p,route:'compact-query',helpers:true,messages:[
    '仅交付短JS函数体，输入数组x，末尾return对象。无注释。内置G(x,列号)按列分组返回行数组的数组，V(x,键列,版本列)按键保留最高版本（并列取后行），sum(数值数组)。先确定全集再过滤。\n'+core]}
 }
 if(p.kind==='record'&&p.mode==='record'&&!o.probes&&!o.oracle&&!o.samples&&/(?:超过|之后|之前|且|否则|不晚于|依次|同时|可能|必要|适用|天|日|每|至多|至少|大于|不低于)/.test(task)){
  const numeric=(task.match(/\d+/g)||[]).length
  if(numeric>=3&&!/解释|写作|文案|翻译|润色|摘要/.test(task)){
   return {...p,mode:'program',scalar:true,route:'logic-program',messages:[
    '只交JS函数体，无输入。用原始常量写判断表达式，禁止预填布尔结论。核对首尾、例外及未知条件。只写简短代码，末尾return对象。\n'+specification(task)]}
  }
 }
 return p
}
export function queryBody(body,columns){
 const library='const G=(a,j)=>{const m=new Map;for(const t of a){if(!m.has(t[j]))m.set(t[j],[]);m.get(t[j]).push(t)}return [...m.values()]},V=(a,j,v)=>G(a,j).map(g=>g.reduce((p,t)=>p[v]>t[v]?p:t));'
 const projection=columns?'const keys='+JSON.stringify(columns)+';x=x.map(t=>{if(!Array.isArray(t)||t.length!==keys.length)throw Error("column mismatch");return Object.fromEntries(keys.map((k,i)=>[k,t[i]]))});':''
 return projection+library+'return (function(){\n'+body+'\n})()'
}
export function affordable(o,phase){
 const c=o.costLimit
 if(c===undefined)return true
 if(!c||typeof c!=='object'||Array.isArray(c)||Object.keys(c).some(k=>!['ms','tokens'].includes(k)))return false
 const keys=['tokens','ms']
 if(!keys.some(k=>Object.hasOwn(c,k)))return false
 for(const key of keys){
  if(!Object.hasOwn(c,key))continue
  const v=c[key]
  if(!v||![v.used,v.max,v[phase]].every(n=>Number.isSafeInteger(n)&&n>=0&&n<1e12)||!v[phase]||v.used+v[phase]>v.max)return false
 }
 return true
}