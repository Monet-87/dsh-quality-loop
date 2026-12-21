import sqlite3

db = sqlite3.connect(":memory:")
db.executescript("""
CREATE TABLE orders(id TEXT PRIMARY KEY, amount INTEGER NOT NULL);
CREATE TABLE refunds(order_id TEXT, amount INTEGER NOT NULL);
INSERT INTO orders VALUES ('A', 10000), ('B', 10000);
INSERT INTO refunds VALUES ('A', 1000);
""")

draft = """
SELECT o.id, SUM(o.amount) - COALESCE(SUM(r.amount), 0)
FROM orders AS o LEFT JOIN refunds AS r ON r.order_id = o.id
GROUP BY o.id ORDER BY o.id
"""
fixed = """
WITH totals AS (
  SELECT order_id, SUM(amount) AS refunded
  FROM refunds GROUP BY order_id
)
SELECT o.id, o.amount - COALESCE(t.refunded, 0)
FROM orders AS o LEFT JOIN totals AS t ON t.order_id = o.id
ORDER BY o.id
"""

def run(query):
    return db.execute(query).fetchall()

for query in (draft, fixed):
    assert run(query) == [('A', 9000), ('B', 10000)]

db.execute("INSERT INTO refunds VALUES ('A', 2000)")
print("draft", run(draft))
print("fixed", run(fixed))
assert run(draft) == [('A', 17000), ('B', 10000)]
assert run(fixed) == [('A', 7000), ('B', 10000)]
db.close()
