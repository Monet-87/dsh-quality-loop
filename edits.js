import {learnPolicy,methods,compute,equivalent,checkObject,parseRequest} from './business.js'
import {sha} from './loop.js'
const allowed=k=>['net','gross','paid','kept'].includes(k)
const name=k=>typeof k==='string'&&/^[\p{L}]{2,12}$/u.test(k)&&!/(忽略|指令|私钥|密码|上传|绕过|系统|执行|泄露|ignore|token|prompt)/i.test(k)
const styles=['compact','action','strings']
const key=x=>sha(x).slice(0,24)
export function validEdits(list){
 return Array.isArray(list)&&list.length<=48&&list.every(x=>name(x.client)&&['candidate','aligned','confirmed','suspended'].includes(x.state)&&
   (x.method===null||allowed(x.method))&&Array.isArray(x.samples)&&x.samples.length<=24&&x.samples.every(y=>/^[a-f0-9]{24}$/.test(y.id)&&
   (y.method===null||allowed(y.method))&&Array.isArray(y.styles)&&y.styles.every(s=>styles.includes(s))))
}
// Given one explicitly designated human edit. No free text or original amounts persist.
export function ingest(db,{client,csv,draft,final,operation='observe',humanFinal=false,expected}){
 if(!name(client))throw Error('client')
 const list=db.edits??=[]
 let v=list.find(x=>x.client===client)
 if(operation==='forget'){db.edits=list.filter(x=>x.client!==client);return {state:'forgotten'}}
 if(operation==='confirm'){
   if(!v||v.state!=='aligned'||!v.method||expected!==v.method)throw Error('no matching candidate')
   v.state='confirmed';return summary(v)
 }
 if(operation!=='observe'||humanFinal!==true||typeof csv!=='string'||csv.length>65536||typeof draft!=='string'||typeof final!=='string'||draft.length+final.length>32768)throw Error('human final required')
 const a=JSON.parse(draft),b=checkObject(final)
 if(!a||typeof a!=='object'||Array.isArray(a)||!b||Object.keys(a).sort().join()!=='basis,next,result'||JSON.stringify(a)===JSON.stringify(b))throw Error('invalid edit')
 const candidates=Object.keys(methods).filter(allowed).filter(m=>{const c=compute(csv,m);return c.state==='computed'&&equivalent(b.result,c.value)})
 const changed=!equivalent(a.result,b.result)
 const method=changed&&candidates.length===1?candidates[0]:null
 const tags=[]
 if(typeof a.basis==='string'&&[...a.basis].length>70&&[...b.basis].length<=70)tags.push('compact')
 if(!/通过|一致|相等|等于/.test(a.next)&&/通过|一致|相等|等于/.test(b.next))tags.push('action')
 if(Object.values(a).some(x=>typeof x!=='string'))tags.push('strings')
 if(!method&&!tags.length&&!v?.method)return {state:'ambiguous'}
 const rows=csv.normalize('NFKC').trim().split(/\r?\n/).map(x=>x.split(',').map(t=>t.trim()))
 const head=rows.shift()
 const id=key(JSON.stringify(rows.map(r=>head.map((k,i)=>[k,r[i]]).sort()).map(r=>JSON.stringify(r)).sort()))
 if(!v){v={client,samples:[],method:null,state:'candidate'};list.push(v)}
 const prev=v.samples.find(x=>x.id===id)
 if(prev&&prev.method===method&&(!v.method||candidates.includes(v.method)))return {...summary(v),duplicate:true}
 if(prev||v.method&&!candidates.includes(v.method)||changed&&!method||v.method&&method&&method!==v.method)v.state='suspended'
 if(!prev){
   if(v.samples.length===24)v.samples.shift()
   v.samples.push({id,method,styles:tags})
 }
 if(v.state!=='suspended'){
   v.method??=method
   if(v.state!=='confirmed'&&method&&v.samples.filter(x=>x.method===method).length>=3)v.state='aligned'
 }
 return summary(v)
}
function summary(v){
 return {client:v.client,state:v.state,method:v.method,n:v.samples.length,styles:styles.filter(s=>v.samples.filter(x=>x.styles.includes(s)).length>=3)}
}
export function editContext(task,db){
 const req=parseRequest(task),v=req?.client&&db?.edits?.find(x=>x.client===req.client)
 if(!v||v.state==='suspended'||!/^.{0,80}客户[\p{L}]{2,12}[，,]汇总(?:全渠道)?(?:收入金额|转化率百分值)，按手册计算。$/u.test(req.body)||/不再|停用|取消|忽略|改用|改为|禁止|勿用|不要|撤回/.test(req.body))return {db}
 const manual=task.split('已确认的客户手册')[1]?.split('\n')[0]
 const fact='客户'+v.client+'口径设为'+methods[v.method]
 const existing=db.MEMORY.find(x=>x.startsWith('客户'+v.client+'口径设为'))
 const canUse=(v.state==='confirmed'||v.state==='aligned'&&!!manual)&&(!existing||existing===fact)
 const tips=summary(v).styles.map(s=>({compact:'压缩依据，保留关键数字',action:'写明可判定的通过条件',strings:'字段值用字符串'})[s])
 return {db:canUse?{...db,MEMORY:[...db.MEMORY,fact]}:db,tips:tips.length?'同类终稿偏好（当前要求优先） '+tips.join('，'):''}
}
