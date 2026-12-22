// Offline example. Two fixed SQL candidates, the same tool DSH registers.
import { tool } from '../runtime.mjs'
import assert from 'node:assert/strict'
import { writeFileSync } from 'node:fs'

const task = 'Return net revenue in cents per order, including orders without refunds. Sort by id.'
const session = { coach: { original: task }, route: { model: 'k3' } }
const check = tool(() => session, true)
const options = JSON.stringify({
  tables: {
    orders: { fields: { id: 'TEXT', amount: 'INTEGER' }, rows: [['A', 10000], ['B', 10000]] },
    refunds: { fields: { order_id: 'TEXT', amount: 'INTEGER' }, rows: [['A', 1000], ['A', 2000]] }
  },
  expected: [['A', 7000], ['B', 10000]],
  orderIndependent: true
})

const draft = await check.execute({ options, answer: `
  SELECT o.id, SUM(o.amount) - COALESCE(SUM(r.amount), 0)
  FROM orders o LEFT JOIN refunds r ON r.order_id = o.id
  GROUP BY o.id ORDER BY o.id` })
const fixed = await check.execute({ options, answer: `
  WITH totals AS (SELECT order_id, SUM(amount) AS refunded FROM refunds GROUP BY order_id)
  SELECT o.id, o.amount - COALESCE(t.refunded, 0)
  FROM orders o LEFT JOIN totals t ON t.order_id = o.id ORDER BY o.id` })

assert.equal(draft.state, 'failed', JSON.stringify(draft))
assert.deepEqual(draft.reason.got, ['A', 17000])
assert.deepEqual(draft.reason.expected, ['A', 7000])
assert.equal(fixed.state, 'fixture-passed', JSON.stringify(fixed))
assert.equal(fixed.generated, 1)
console.log(check.name, draft.state, draft.reason)
console.log(check.name, fixed.state, 'additional checks:', fixed.generated)

// Only render values checked above. The demo never reads a user database.
if (process.argv[2] === '--html') {
  const money = cents => '$' + (cents / 100).toFixed(2)
  const file = 'refund-check.html'
  writeFileSync(file, `<!doctype html>
<html lang="en"><meta charset="utf-8"><title>Silbao AI Quality Assistant | Refund check</title>
<style>
*{box-sizing:border-box}body{margin:0;background:#f1f5fa;color:#14233b;font:20px/1.45 'Segoe UI',sans-serif}
main{max-width:1160px;margin:36px auto;padding:0 24px}
header,footer,.line{display:flex;align-items:center;justify-content:space-between;gap:20px}
header{font-size:23px;font-weight:650;border-bottom:1px solid #bdcdda;padding-bottom:22px}
code,small,b,footer{font:600 17px Consolas,monospace}code{color:#485e83}
h1{font-size:43px;letter-spacing:-1.1px;margin:32px 0 4px}
p{margin:0;color:#405673}article{margin:30px 0 24px;background:white;border:1px solid #d4dfea;border-radius:16px}
section{padding:26px 32px}section+section{border-top:1px solid #d4dfea}
b{color:#a93522;background:#fff0e8;padding:7px 13px;border-radius:6px}
section+section b{color:#006d54;background:#dcf7ed}
strong{font-size:24px}section p{margin-top:14px}footer{color:#546a84}
</style>
<main><header>Silbao AI Quality Assistant <code>DSH &nbsp;/&nbsp; ${check.name} &nbsp;·&nbsp; SQLite</code></header>
<h1>One order, two refunds, one extra sale</h1>
<p>Order A &nbsp; $100.00 − $10.00 − $20.00 &nbsp; · &nbsp; Order B &nbsp; $100.00 with no refunds</p>
<article>
<section><div class="line"><strong>01 &nbsp; Sum after joining refund rows</strong><b>${draft.state}</b></div>
<p>Order A returned <strong>${money(draft.reason.got[1])}</strong> &nbsp; · &nbsp; Expected <strong>${money(draft.reason.expected[1])}</strong></p>
<p>The join counted the $100.00 sale once for each refund.</p></section>
<section><div class="line"><strong>02 &nbsp; Aggregate refunds before the join</strong><b>${fixed.state}</b></div>
<p>Order A &nbsp;<strong>$70.00</strong> &nbsp; · &nbsp; Order B &nbsp;<strong>$100.00</strong></p>
<p>Both rows match. The same check passed with reversed insertion order.</p></section>
</article>
<footer><span>node examples/refund-check.mjs --html</span><span>Two fixed queries · Offline demo</span></footer>
</main></html>`)
  console.log(file)
}
