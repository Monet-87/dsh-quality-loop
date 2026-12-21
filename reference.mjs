// Small, explicit contracts only. No evaluation of user formulas in Node.
import {isDeepStrictEqual as eq} from 'node:util'
const requireOk=b=>{if(!b)throw Error('invalid contract')}
const integer=(x,min=0)=>Number.isSafeInteger(x)&&x>=min&&x<=10000000
const ints=(v,n)=>Array.isArray(v)&&v.length===n&&v.every(x=>integer(x))
const sum=v=>v.reduce((s,t)=>s+t,0)
const pct=(a,b)=>Number((BigInt(a)*20000n+BigInt(b))/(2n*BigInt(b)))/100
const exact=(obj,names)=>requireOk(Object.keys(obj).sort().join('|')===names.split(' ').sort().join('|'))
function metric(p){
 exact(p,'method rows')
 const {method,rows}=p
 requireOk(Array.isArray(rows)&&rows.length>0&&rows.length<=5000&&rows.every(v=>ints(v,2)))
 if(method==='forecast'){
   let loss=0,total=0,forecast=0,under=0
   for(const [actual,f] of rows){loss+=Math.abs(actual-f);total+=actual;forecast+=f;under+=+(f<actual)}
   requireOk(total>0)
   const down=rows.filter(([a,f])=>a>f).map(([a,f])=>a-f),up=rows.map(([a,f])=>Math.max(f-a,0))
   const d=sum(down),u=sum(up)
   requireOk(loss===d+u&&forecast-total===u-d&&under===down.length&&total===sum(rows.map(v=>v[0])))
   return {actual:total,forecast,under,absError:loss,wape:pct(loss,total),bias:Math.sign(u-d)*pct(Math.abs(u-d),total)||0}
 }
 requireOk(method==='retention')
 let start=0,end=0,retained=0,gross=0,customers=0,lost=0
 for(const [a,b] of rows){start+=a;end+=b;if(a){customers++;lost+=+(b===0);retained+=b;gross+=Math.min(a,b)}}
 requireOk(start>0)
 const old=rows.filter(([a])=>a>0),newSales=sum(rows.filter(([a])=>!a).map(v=>v[1]))
 const contraction=sum(old.map(([a,b])=>Math.max(0,a-b))),expansion=sum(old.map(([a,b])=>Math.max(0,b-a)))
 requireOk(gross===start-contraction&&retained===end-newSales&&retained===gross+expansion&&lost===customers-old.filter(v=>v[1]>0).length)
 return {nrr:pct(retained,start),grr:pct(gross,start),churn:pct(lost,customers),expansion,ending:end}
}
function portfolio(p){
 exact(p,'method items caps requires excludes')
 const {items,caps,requires,excludes}=p
 requireOk(Array.isArray(items)&&items.length>0&&items.length<=16&&Array.isArray(caps)&&caps.length>0&&caps.length<=5&&ints(caps,caps.length))
 const n=items.length,m=caps.length
 requireOk(items.every(row=>ints(row,m+1)))
 for(const edges of [requires,excludes])requireOk(Array.isArray(edges)&&edges.length<100&&edges.every(v=>ints(v,2)&&v.every(i=>i<n)))
 // Max value, then minimize first cost, then lexicographic index vector.
 const better=(x,y)=>{
   if(!y||x.value!==y.value)return !y||x.value>y.value
   if(x.used[0]!==y.used[0])return x.used[0]<y.used[0]
   for(let i=0;i<Math.min(x.pick.length,y.pick.length);i++)if(x.pick[i]!==y.pick[i])return x.pick[i]<y.pick[i]
   return x.pick.length<y.pick.length
 }
 let best,other
 function search(i,pick,used,value){
   if(used.some((v,j)=>v>caps[j]))return
   if(i===n){
     if(requires.some(([a,b])=>pick.includes(a)&&!pick.includes(b))||excludes.some(([a,b])=>pick.includes(a)&&pick.includes(b)))return
     const o={pick,used,value};if(better(o,best))best=o
     return
   }
   search(i+1,pick,used,value)
   search(i+1,[...pick,i],used.map((v,k)=>v+items[i][k]),value+items[i][m])
 }
 search(0,[],caps.map(()=>0),0)
 // Second pass rebuilds all feasible sets independently with bit masks.
 const needs=items.map(()=>0),bans=items.map(()=>0)
 for(const [a,b] of requires)needs[a]|=1<<b
 for(const [a,b] of excludes)bans[a]|=1<<b
 for(let mask=0;mask<2**n;mask++){
   let blocked=false,indices=[],total=0
   for(let j=0;j<n;j++)if(mask&(1<<j)){
     if((mask&needs[j])!==needs[j]||(mask&bans[j])){blocked=true;break}
     indices.push(j);total+=items[j][m]
   }
   if(blocked||other&&total<other.value)continue
   const costs=caps.map((_,k)=>sum(indices.map(j=>items[j][k])))
   if(!caps.every((v,k)=>costs[k]<=v))continue
   const rank=v=>v.map(i=>String.fromCharCode(65+i)).join('')
   if(!other||total>other.value||costs[0]<other.used[0]||costs[0]===other.used[0]&&rank(indices)<rank(other.pick))other={pick:indices,used:costs,value:total}
 }
 requireOk(eq(best,other))
 return best
}
export function reference(p){
 try{
   const value=p.method==='portfolio'?portfolio(p):metric(p)
   return {state:'recomputed',method:p.method,value,proof:p.method==='portfolio'?'pruned-dfs + independent mask ranking':'row aggregation + component reconciliation'}
 }catch{return {state:'unsupported'}}
}
export function compare(contract,draft){
 const ref=reference(contract)
 if(!ref.value)return ref
 let before
 try{before=typeof draft==='string'?JSON.parse(draft):draft}catch{}
 const mismatch=Object.keys(ref.value).filter(k=>!eq(ref.value[k],before?.[k]))
 return {...ref,mismatch,matched:eq(ref.value,before),candidate:JSON.stringify(ref.value)}
}
