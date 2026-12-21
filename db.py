"""SQLite in-memory runner. All identifiers and fixtures originate in the supplied test spec."""
import sqlite3 as sq,json,sys,re,time,math
def guard(flag):
 if not flag:raise ValueError('invalid fixture or query')
def name(s):
 guard(type(s)==str and re.fullmatch('[a-zA-Z_][a-zA-Z_0-9]{0,48}',s) and not s.lower().startswith('sqlite_'))
 return '"'+s+'"'
def query(sql,tables):
 guard(type(sql)==str and len(sql)<=18000 and re.match(r'\s*(?:with|select)\b',sql,re.I))
 con=sq.connect(':memory:')
 try:
  for k,n in [('LENGTH',1000000),('COLUMN',128),('EXPR_DEPTH',100),('COMPOUND_SELECT',20),('ATTACHED',0),('LIKE_PATTERN_LENGTH',512)]:
   con.setlimit(getattr(sq,'SQLITE_LIMIT_'+k),n)
  con.execute('pragma temp_store=MEMORY')
  guard(0<len(tables)<=12)
  for table,desc in tables.items():
   fields,rows=desc['fields'],desc['rows']
   guard(0<len(fields)<=40 and len(rows)<=50000)
   col=[]
   for field,kind in fields.items():
    guard(kind in ('TEXT','INTEGER','REAL'))
    col.append(name(field)+' '+kind)
   con.execute('CREATE TABLE '+name(table)+'('+','.join(col)+')')
   con.executemany('INSERT INTO '+name(table)+' VALUES('+','.join('?' for _ in fields)+')',rows)
  con.execute('pragma query_only=ON')
  con.execute('pragma trusted_schema=OFF')
  con.execute('pragma hard_heap_limit=48000000')
  allowed={sq.SQLITE_SELECT,sq.SQLITE_READ,sq.SQLITE_FUNCTION,sq.SQLITE_RECURSIVE}
  def auth(action,a,b,db,src):
   if action not in allowed or (action==sq.SQLITE_READ and a not in tables):return sq.SQLITE_DENY
   if action==sq.SQLITE_FUNCTION and (b or '').lower() in {'load_extension','readfile','writefile','random','randomblob','zeroblob'}:return sq.SQLITE_DENY
   return sq.SQLITE_OK
  con.set_authorizer(auth)
  stop=time.monotonic()+.6
  remaining=25000
  def check():
   nonlocal remaining
   remaining-=1
   return remaining<=0 or time.monotonic()>stop
  con.set_progress_handler(check,1000)
  result=[];size=0
  for row in con.execute(sql):
   size+=len(json.dumps(row,allow_nan=False))
   guard(len(result)<5000 and size<400000)
   result.append(list(row))
  return result
 finally:con.close()
def batch(req):
 out=[]
 guard(0<len(req)<=128)
 for entry in req:
  try:out.append({'rows':query(entry['sql'],entry['tables'])})
  except Exception as e:out.append({'error':str(e)[:120]})
 return out
if __name__=='__main__':
 raw=sys.stdin.buffer.read(8000001);guard(len(raw)<=8000000)
 print(json.dumps(batch(json.loads(raw)),allow_nan=False))

