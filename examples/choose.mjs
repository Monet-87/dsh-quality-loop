import { proof } from '../runtime.mjs'

const constraints = {
  domain: [1, 1],
  boolean: [[[1, 2], 1, 1]],
  cost: [3, 1]
}

const plan = await proof({
  action: 'plan',
  task: '二选一，计算可行解总数、最低成本和最优向量。\n约束=' + JSON.stringify(constraints),
  schema: { count: 'number', best: 'number', witness: 'array' },
  bounded: true
})

if (plan.state !== 'dual-checked') throw new Error(plan.state)
console.log(JSON.parse(plan.candidate))
