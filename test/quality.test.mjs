import test from 'node:test'
import assert from 'node:assert/strict'
import {bounded} from '../bounded.mjs'
import {capability,affordable} from '../dispatch.mjs'
import {proof,tool as executionTool} from '../runtime.mjs'
import {spawnSync} from 'node:child_process'
const formula={domain:[1,1,2],linear:[[[1,-1,1],'>=',1]],boolean:[[[1,-2],1,2]],cost:[1,-2,2]}
const request={task:'仅返回严格JSON，有限整数域。\n约束='+JSON.stringify(formula),bounded:true,schema:{count:'number',best:'number',witness:'array'},action:'plan'}
test('finite witness global ties, infeasible, negative and mixed clauses',()=>{
 assert.deepEqual(bounded({domain:[1,1],boolean:[[[1,2],1,1]],cost:[3,3]}),{count:2,best:3,witness:[0,1]})
 assert.deepEqual(bounded({domain:[1],linear:[[[1],'!=',1],[[1],'>',0]],cost:[1]}),{count:0,best:0,witness:[]})
 assert.deepEqual(bounded(formula),{count:7,best:1,witness:[1,0,0]})
})
test('finite arithmetic differential checks against scalar independent loops',()=>{
 for(const op of ['<','<=','>','>=','!=','='])for(let j=-8;j<=8;j++){
  const n=bounded({domain:[4,4],linear:[[[1,-2],op,j]],cost:[-2,4]})
  const all=[]
  for(let a=0;a<=4;a++)for(let b=0;b<=4;b++){
   const c=a-2*b
   if([c<j,c<=j,c>j,c>=j,c!==j,c===j][['<','<=','>','>=','!=','='].indexOf(op)])all.push([a,b])
  }
  all.sort((a,b)=>(b[0]-a[0])*2+(a[1]-b[1])*4)
  assert.equal(n.count,all.length);assert.deepEqual(n.witness,all[0]??[])
 }
})
test('reject malformed domains, oversized work, contradictory contract sources',async()=>{
 for(const f of [{domain:[1.1]}, {domain:[1],cost:[3],boolean:[[[1,-1],0,1]]},{domain:Array(16).fill(9)},{cost:[1,2,3.2]},{linear:[[[1,0,0],'==',1]]},{hidden:1}])assert.throws(()=>bounded({...formula,...f}))
 for(const extra of [{tests:[]},{checks:[]},{schema:{sum:'number'}},{samples:[]},{task:'约束={}'}])assert.equal((await proof({...request,...extra})).state,'unsupported')
 assert.equal((await proof({...request,mode:'off'})).state,'disabled')
 assert.equal((await proof({...request,permissionRequired:true})).state,'needs-review')
 assert.equal((await proof({...request,solvers:false})).solver,false)
})
test('runtime does not auto authorize a numerical contract from prose',async()=>{
 const p=await proof({...request,bounded:false})
 assert.equal(p.state,'planned')
 assert.equal((await proof(request)).state,'dual-checked')
})
test('Local stdio proof and DSH execution tool agree',async()=>{
 const w=spawnSync(process.execPath,['bridge.mjs'],{encoding:'utf8',input:JSON.stringify(request)})
 assert.equal(w.status,0)
 const state={coach:{original:request.task},route:{model:'k3'}}
 const d=executionTool(()=>state,true)
 const v=await d.execute({answer:'',options:JSON.stringify({bounded:true,schema:request.schema})})
 assert.deepEqual(JSON.parse(w.stdout).candidate,v.candidate)
 assert.equal(v.state,'dual-checked')
})
test('history sample floor and regression policy',()=>{
 const history={n:30,native:.8,assisted:.79,msRatio:1,tokenRatio:1}
 assert.equal(capability({model:'deepseek-flash',history}),'verify')
 assert.equal(capability({model:'deepseek-flash',history:{...history,n:29}}),'assist')
 assert.equal(capability({model:'vendor/k3.1-pro'}),'verify')
 assert.equal(capability({model:'k3'}),'assist')
 assert.equal(capability({model:'unknown'}),'default')
})
test('cost guard enforces both dimensions before first call and retry',async()=>{
 const tokens={used:8,max:20,first:12,retry:14}
 const q={task:'输出JSON',schema:{price:'number'},costLimit:{tokens}}
 assert.equal((await proof({...q,action:'plan'})).state,'planned')
 assert.equal((await proof({...q,action:'execute',answer:'{}'})).retry,false)
 assert.equal((await proof({...q,action:'plan',costLimit:{tokens,ms:{used:1,first:8,max:8}}})).state,'budget-stop')
 for(const c of [{},{typo:1},{tokens:{...tokens,used:-1}},{tokens:{...tokens,max:NaN}}])assert.equal(affordable({costLimit:c},'first'),false)
})
test('complete JSON fence is recognized, malformed response cannot be certified',async()=>{
 const q={task:'核对价格',action:'execute',schema:{price:'number'},model:'k3'}
 for(const f of ['json','JSON','js','javascript',''])assert.equal((await proof({...q,answer:'\x60\x60\x60'+f+'\r\n{"price":2}\r\n\x60\x60\x60'})).candidate,'{"price":2}')
 assert.equal((await proof({...q,answer:'前言 {"price":2}'})).state,'failed')
 const p=await proof({...q,answer:'',tables:{t:{fields:{id:'INTEGER'},rows:[[1]]}},expected:[[1]]})
 assert.ok(p.retry&&!p.includeDraft&&p.messages.every(x=>x.trim()))
 assert.equal((await proof({...q,revised:true,answer:''})).retry,false)
})
test('high tier keeps native answer shape, assist executes boolean arithmetic, no injected guide on high-risk',async()=>{
 const q={task:'仅返回严格JSON。每个4，至少3个收费7，现有4个。',schema:{fee:'number'}}
 const p=await proof({...q,model:'k3',action:'plan'})
 assert.equal(p.route,'logic-program')
 assert.deepEqual((await proof({...q,model:'k3.1-pro',action:'plan'})).messages,[q.task])
 assert.equal((await proof({...q,model:'k3',action:'execute',answer:'return {fee:4>=3?7:0}'})).state,'shape-only')
 assert.notEqual((await proof({...q,model:'k3',action:'plan',highRisk:true})).route,'logic-program')
})
