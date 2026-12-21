import test from 'node:test'
import assert from 'node:assert/strict'
import {run} from '../strategy.mjs'
const check=(id,test,risk=.5,ms=1)=>({id,test,risk,ms,requirement:id})
const step=(id,draft,checks)=>({id,goal:id,draft,checks,deps:[]})
const base=()=>({steps:[step('notice','ok',[check('len',s=>s.length===2)])],
 budget:{tokens:20,ms:1000},estimate:()=>({tokens:10,ms:400}),repair:()=>({value:'ok',tokens:8})})
const bad=()=>{const z=base();z.steps[0].draft='long';return z}
test('valid first draft never calls repair',async()=>{
 const v=await run({...base(),repair:()=>assert.fail()});assert.equal(v.state,'checks-passed')
})
test('fast failing constraint first, all checks on revision, no upstream redo',async()=>{
 let calls=0
 const z=base(),b=step('quote',-1,[check('cap',v=>v<=10,.1,20),check('floor',(v,a)=>v>=a.amount,.8,1)])
 b.deps=['amount']
 z.steps=[{...step('amount',0,[check('integer',Number.isInteger)]),local:()=>{calls++;return 8}},b,
 {...step('render',null,[check('label',v=>v==='9元')]),deps:['quote'],local:a=>a.quote+'元'}]
 z.repair=ctx=>{assert.deepEqual(ctx.inputs,{amount:8});assert.equal(ctx.id,'quote');return {tokens:6,value:9}}
 const v=await run(z);assert.equal(v.outputs.render,'9元');assert.equal(calls,1)
 assert.deepEqual(v.trace.filter(t=>t[0]==='quote').map(t=>t[1]),['draft','floor','patch','floor','cap'])
})
test('a patch breaking another invariant cannot pass',async()=>{
 const z=bad();z.steps[0].checks.push(check('no digits',v=>!/\d/.test(v)))
 z.repair=()=>({tokens:1,value:'11'})
 assert.equal((await run(z)).state,'blocked')
})
test('uncertainty is not a reason to regenerate',async()=>{
 const z=base();z.steps[0].checks[0].test=()=>null;assert.equal((await run(z)).state,'unverified')
})
for(const [field,state]of [['blocker','clarify'],['permissionRequired','needs-approval'],['highRisk','needs-independent-check']]){
 test(state,async()=>{const z=bad();z.steps[0][field]=true;assert.equal((await run(z)).state,state)})
}
test('estimate over budget',async()=>assert.equal((await run({...bad(),budget:{tokens:9,ms:1000}})).state,'budget'))
test('no second retry',async()=>assert.equal((await run({...bad(),revision:true})).state,'blocked'))
test('bad dependency',async()=>{const z=base();z.steps[0].deps=['notice'];await assert.rejects(run(z))})
test('unknown spend cannot pass',async()=>assert.equal((await run({...bad(),repair:()=>({value:'ok'})})).state,'over-budget'))
