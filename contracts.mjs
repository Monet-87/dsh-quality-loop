import {isDeepStrictEqual as eq} from 'node:util'
import {reference} from './reference.mjs'
const ok=b=>{if(!b)throw Error('bad contract')}
const int=(i,max=1e7)=>Number.isSafeInteger(i)&&i>=0&&i<=max
const keys=(p,n)=>ok(eq(Object.keys(p).sort(),n.split(' ').sort()))
const matrix=(rows,w,max=4096)=>ok(Array.isArray(rows)&&rows.length&&rows.length<=max&&rows.every(r=>Array.isArray(r)&&r.length===w&&r.every(i=>int(i))))
const sum=a=>a.reduce((s,v)=>s+v,0)
const rate=(n,d)=>{ok(d>0);return Number((BigInt(n)*20000n+BigInt(d))/(2n*BigInt(d)))/100}
function windowed(p){
 keys(p,'method users events cutoff days')
 const {users,events,cutoff,days}=p
 matrix(users,2);matrix(events,4,20000);ok(int(cutoff)&&int(days)&&days)
 const reg=new Map(users);ok(reg.size===users.length)
 const counted=new Map(users.filter(([,d])=>d+days<=cutoff).map(([id])=>[id,[]]))
 const unique=new Map()
 for(const row of events){
  const [tx,id,d,cents]=row
  ok(reg.has(id))
  if(unique.has(tx)){ok(eq(unique.get(tx),row));continue}
  unique.set(tx,row)
  if(counted.has(id)&&d>reg.get(id)&&d<=reg.get(id)+days&&cents)counted.get(id).push(cents)
 }
 const a=[...counted.values()],n=a.length,b=a.filter(t=>t.length).length,m=a.filter(t=>t.length>=2).length,g=sum(a.map(sum))
 const seen=new Set(),paid=new Set(),repeat=new Set()
 let total=0
 for(const [tx,id,date,amount] of events.slice().reverse()){
  const start=reg.get(id),age=date-start
  if(start>cutoff-days||age<1||age>days||!amount||seen.has(tx))continue
  seen.add(tx);total+=amount
  if(paid.has(id))repeat.add(id)
  paid.add(id)
 }
 ok(n===users.length-users.filter(t=>t[1]>cutoff-days).length&&b===paid.size&&m===repeat.size&&total===g)
 return {eligible:n,buyers:b,repeat:m,revenue:g,rate:rate(b,n)}
}
function balance(p){
 keys(p,'method rows')
 matrix(p.rows,4)
 // entity, revision, active (0/1), amount
 const map=new Map()
 for(const v of p.rows){
  ok(v[2]<=1)
  if(!map.has(v[0])||map.get(v[0])[1]<=v[1])map.set(v[0],v)
 }
 const latest=[...map.values()].filter(v=>v[2])
 const count=latest.length,total=sum(latest.map(v=>v[3]))
 const visited=new Set();let n=0,g=0
 for(const [id,,active,v] of p.rows.slice().reverse().sort((a,b)=>b[1]-a[1])){
  if(visited.has(id))continue
  visited.add(id);n+=active;g+=active*v
 }
 ok(n===count&&total===g)
 return {count,total,removed:map.size-n}
}
function assign(p){
 keys(p,'method rows')
 const a=p.rows,n=a.length;matrix(a,n,13)
 // Independent optimality check: primal assignment cost equals dual bound.
 const size=1<<n,f=Array(size).fill(Infinity);f[0]=0
 for(let mask=1;mask<size;mask++){
  let i=n;for(let t=mask;t;t&=t-1)i--
  for(let j=0;j<n;j++)if(mask>>j&1)f[mask]=Math.min(f[mask],a[i][j]+f[mask^(1<<j)])
 }
 let mask=size-1
 const pick=a.map(row=>{const j=row.findIndex((v,j)=>(mask>>j&1)&&v+f[mask^(1<<j)]===f[mask]);ok(j>=0);mask^=1<<j;return j})
 const u=Array(n).fill(0)
 for(let r=0;r<n;r++)for(let i=0;i<n;i++)for(let j=0;j<n;j++)u[i]=Math.min(u[i],u[j]+a[i][pick[j]]-a[j][pick[j]])
 const v=Array(n)
 for(let i=0;i<n;i++)v[pick[i]]=a[i][pick[i]]-u[i]
 ok(a.every((row,i)=>row.every((c,j)=>u[i]+v[j]<=c))&&sum(u)+sum(v)===f[size-1]&&new Set(pick).size===n)
 return {cost:f[size-1],pick}
}
function coverage(p){
 keys(p,'method rows caps')
 const {rows,caps}=p
 ok(Array.isArray(caps)&&caps.length>0&&caps.length<=4&&caps.every(v=>int(v)))
 matrix(rows,caps.length+1,16)
 // minimum cost subset, lexicographic tie
 let best,visits=0
 const offer=(mask,cost)=>{const pick=rows.map((_,i)=>i).filter(i=>mask>>i&1),tie=pick.map(i=>String.fromCharCode(65+i)).join('')
 if(!best||cost<best.cost||cost===best.cost&&tie<best.tie)best={pick,cost,tie}}
 function rec(i,used,mask,cost){
  if(cost>best?.cost)return
  if(i===rows.length){if(used.every((u,k)=>u>=caps[k]))offer(mask,cost);return}
  rec(i+1,used,mask,cost)
  rec(i+1,used.map((v,k)=>v+rows[i][k]),mask|1<<i,cost+rows[i].at(-1))
 }
 rec(0,caps.map(()=>0),0,0)
 let alt=Infinity,rank=null
 for(let m=0;m<2**rows.length;m++){
  const left=caps.slice();let cost=0,t=''
  for(let i=0;i<rows.length;i++)if(m&(1<<i)){
   cost+=rows[i].at(-1);t+=String.fromCharCode(i+65)
   for(let j=0;j<left.length;j++)left[j]-=rows[i][j]
  }
  if(left.every(x=>x<=0)&&(cost<alt||cost===alt&&t<rank)){alt=cost;rank=t}
 }
 if(!best){ok(alt===Infinity);return {cost:null,pick:[]}}
 ok(best.cost===alt&&best.tie===rank)
 return {cost:best.cost,pick:best.pick}
}
function settlement(p){
 keys(p,'method rows')
 matrix(p.rows,3)
 let gross=0,net=0,units=0,saved=0n
 for(const [q,price,off] of p.rows){
  ok(off<=100)
  const base=q*price
  ok(Number.isSafeInteger(gross+base))
  gross+=base;units+=q
  net+=Number((BigInt(base)*BigInt(100-off)+50n)/100n)
  saved+=(BigInt(q)*BigInt(price)*BigInt(off)+49n)/100n
 }
 ok(gross-net===Number(saved))
 return {gross,units,net,discount:Number(saved)}
}
function availability(p){
 keys(p,'method rows limit')
 const n=p.limit;ok(int(n,1000000)&&n)
 matrix(p.rows,3)
 const mask=new Uint8Array(n),events=[]
 let work=0
 for(const [s,t,kind]of p.rows){
  ok(t>=s);work+=Math.min(t,n)-Math.min(s,n);ok(work<=10000000)
  const flag=kind===0?1:2
  for(let i=s;i<Math.min(t,n);i++)mask[i]|=flag
  events.push([Math.min(s,n),flag,1],[Math.min(t,n),flag,-1])
 }
 let last=0,maintenance=0,down=0,depth=[0,0,0]
 for(const [i,k,delta]of events.sort((a,b)=>a[0]-b[0])){
  if(depth[1])maintenance+=i-last
  else if(depth[2])down+=i-last
  last=i;depth[k]+=delta
 }
 let m=0,d=0
 for(const v of mask){if(v&1)m++;else if(v&2)d++}
 ok(m===maintenance&&d===down&&n>m)
 return {maintenance,observed:n-m,down,up:rate(n-m-down,n-m)}
}
export function compute(p){
 try{
 const old=reference(p);if(old.value)return old
 const specs={cohort:[windowed,'registered cohort + reversed event stream'],ledger:[balance,'latest map + sorted replay'],assignment:[assign,'subset DP + dual bound'],cover:[coverage,'branch search + exhaustive check']}
 specs.settlement=[settlement,'line net + complementary rebate']
 specs.availability=[availability,'event sweep + minute bitmap']
 ok(Object.hasOwn(specs,p.method))
 const [fn,proof]=specs[p.method]
 return {state:'recomputed',method:p.method,value:fn(p),proof}
 }catch{return {state:'unsupported'}}
}
// Partial independent audit. Bind a named result to an explicit computation over original numeric rows.
export function audit(data,value,rules){
 if(!Array.isArray(rules)||!rules.length||rules.length>24)return {state:'unverified'}
 try{
 const checks=[]
 for(const rule of rules){
   const {key,op,col,where,den,place=2}=rule
   ok(typeof key==='string'&&Object.hasOwn(value,key)&&int(place,6)&&Object.keys(rule).every(k=>['key','op','col','where','den','place'].includes(k)))
   let a=data
   matrix(a,a[0].length,5000)
   if(where!==undefined){
    const [i,cmp,x]=where,ops={eq:v=>v===x,gt:v=>v>x,lt:v=>v<x,ne:v=>v!==x}
    ok(where.length===3&&int(i,a[0].length-1)&&int(x)&&Object.hasOwn(ops,cmp));a=a.filter(v=>ops[cmp](v[i]))
   }
   ok(['count','sum','unique','ratio','max','min'].includes(op))
   if(op!=='count')ok(int(col,data[0].length-1))
   const values=a.map(v=>v[col])
   let ref=op==='count'?a.length:op==='unique'?new Set(values).size:op==='sum'?sum(values):op==='max'?Math.max(...values):Math.min(...values)
   if(op==='ratio'){
    ok(int(den,data[0].length-1));const n=sum(values),d=sum(a.map(r=>r[den]));ok(d>0)
    ref=Number((BigInt(n)*200n*10n**BigInt(place)+BigInt(d))/(2n*BigInt(d)))/10**place
   }
   ok(Number.isFinite(ref))
   checks.push({key,ref,pass:value[key]===ref})
 }
 return {state:checks.every(v=>v.pass)?'fields-matched':'mismatch',checks}
 }catch{return {state:'unsupported'}}
}
