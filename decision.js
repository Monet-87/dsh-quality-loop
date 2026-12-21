// Exact, bounded integer problems. Independent checks consume the original inputs.
const ok=(v,msg='unsupported domain')=>{if(!v)throw Error(msg)}
const ints=(a,n,max,min=1)=>ok(Array.isArray(a)&&a.length>0&&a.length<=n&&a.every(x=>Number.isSafeInteger(x)&&x>=min&&x<=max))
const sum=a=>a.reduce((s,x)=>s+x,0)
const same=(a,b)=>a.length===b.length&&a.every((x,i)=>x===b[i])
const asc=(a,b)=>a-b
function schedule({jobs,machines:m}){
 ints(jobs,10,999);ints([m],1,5)
 const a=jobs.slice().sort((x,y)=>y-x),b=Array(m).fill(0),groups=b.map(()=>[])
 let best=sum(a)+1,chosen
 function find(i){
   if(i===a.length){best=Math.max(...b);chosen=groups.map(g=>g.slice());return}
   const seen=new Set()
   for(let j=0;j<m;j++){
     if(seen.has(b[j])||b[j]+a[i]>=best)continue
     seen.add(b[j]);b[j]+=a[i];groups[j].push(a[i]);find(i+1);groups[j].pop();b[j]-=a[i]
   }
 }
 find(0)
 // Can all jobs be packed below best? Subset DP minimizes bins then load of last bin.
 const dp=[[1,0]]
 for(let mask=1;mask<2**jobs.length;mask++){
   let pair=[Infinity,Infinity]
   for(let j=0;j<jobs.length;j++)if(mask&(1<<j)){
     let [n,t]=dp[mask^(1<<j)]
     if(jobs[j]>=best)continue
     if(t+jobs[j]>=best){n++;t=0}
     t+=jobs[j]
     if(n<pair[0]||n===pair[0]&&t<pair[1])pair=[n,t]
   }
   dp.push(pair)
 }
 ok(dp.at(-1)[0]>m&&same(chosen.flat().sort(asc),jobs.slice().sort(asc))&&Math.max(...chosen.map(sum))===best,'verification failed')
 return [best,chosen,'分组'+chosen.filter(g=>g.length).map(g=>g.join('+')).join(' / ')+'，上限'+(best-1)+'不可行','分支搜索+子集装箱']
}
function select({items,capacity}){
 ints([capacity],1,50000);ok(Array.isArray(items)&&items.length>0&&items.length<=17)
 for(const x of items){ints(x,2,100000);ok(x.length===2)}
 let best=-1,choice
 function search(i,c,v,path){
   if(c>capacity)return
   if(i===items.length){if(v>best){best=v;choice=path}return}
   search(i+1,c,v,path)
   search(i+1,c+items[i][0],v+items[i][1],[...path,i])
 }
 search(0,0,0,[])
 const dp=new Float64Array(capacity+1)
 for(const [c,v] of items)for(let j=capacity;j>=c;j--)dp[j]=Math.max(dp[j],dp[j-c]+v)
 const selected=choice.map(i=>items[i]),cost=sum(selected.map(x=>x[0]))
 ok(dp[capacity]===best&&cost<=capacity&&best===sum(selected.map(x=>x[1])))
 return [best,choice.map(x=>x+1),'选成本/收益 '+(selected.map(x=>x.join('/')).join('、')||'无')+'，成本'+cost+'≤'+capacity+'，收益'+best,'枚举+逆序容量DP']
}
function allocate({weights:w,total:t,index}){
 ints(w,48,100000);ints([t],1,1000000);ints([index],1,w.length)
 const d=sum(w),a=w.map(x=>Math.floor(t*x/d)),r=w.map(x=>t*x%d)
 const k=t-sum(a),b=a.slice()
 r.map((_,i)=>i).sort((i,j)=>r[j]-r[i]||i-j).slice(0,k).forEach(i=>b[i]++)
 ok(sum(b)===t&&b.every((x,i)=>{const rank=r.filter((z,j)=>z>r[i]||z===r[i]&&j<i).length
   return x===Number(BigInt(t*w[i])/BigInt(d))+Number(rank<k)}))
 return [b[index-1],b,'按余数补'+k+'席，各组'+b.join('、')+'，合计'+t,'余数排序+逐项排名']
}
function windowFree({start,end,intervals}){
 ints([start,end],2,1440,0);ok(start<end&&Array.isArray(intervals)&&intervals.length<=128)
 const used=new Uint8Array(end-start),a=[]
 for(const pair of intervals){
   ints(pair,2,end,start);ok(pair.length===2&&pair[0]<pair[1]);used.fill(1,pair[0]-start,pair[1]-start)
 }
 for(const [x,y] of intervals.slice().sort((a,b)=>a[0]-b[0])){
   const last=a.at(-1)
   if(!last||last[1]<x)a.push([x,y]);else last[1]=Math.max(last[1],y)
 }
 const busy=sum(a.map(([x,y])=>y-x))
 ok(busy===sum(used))
 return [end-start-busy,a,'从'+clock(start)+'到'+clock(end)+'共'+(end-start)+'分钟，合并占用'+busy+'分钟','区间并集+逐分钟位图']
}
function clock(t){return Math.floor(t/60)+':'+String(t%60).padStart(2,'0')}
function stock({onHand,inbound,owed,target,pack}){
 ints([onHand,inbound,owed,target],4,1e9,0);ints([pack],1,1e8)
 const pos=onHand+inbound-owed,n=Math.max(0,Math.ceil((target-pos)/pack))
 ok(pos+n*pack>=target&&(n===0||pos+(n-1)*pack<target))
 return [n,{pos},'库存位置'+pos+'，补至'+target+'，每箱'+pack,'整除向上+相邻解检查']
}
const solvers={schedule,select,allocate,windowFree,stock}
export function decide(p){
 try{
   ok(typeof p?.kind==='string'&&Object.hasOwn(solvers,p.kind))
   const [value,witness,proof,check]=solvers[p.kind](p)
   return {state:'computed',kind:p.kind,value:String(value),witness,proof,check}
 }catch{return {state:'unsupported'}}
}
const nums=s=>s.split(/[、比,，]/).map(Number)
const minute=s=>{const [h,m]=s.split(':').map(Number);return m>=60||h>24?NaN:h*60+m}
export function parseDecision(task){
 if(typeof task!=='string'||task.length>16000)return
 const [body,...tail]=task.trim().split(/\r?\n/)
 if(tail.length>1||tail.length&&(!/^(仅|只)(输出|返回).{0,8}JSON/i.test(tail[0])||/改为|改成|换成|另加|忽略|除外|额外|重新计算|条件变/.test(tail[0])))return
 const t=body.replace(/\s+/g,'').replace(/^[一二三四五]台/,x=>'一二三四五'.indexOf(x[0])+1+'台')
 let m
 if(m=t.match(/^(\d+)台同速机器处理(\d+(?:[、,，]\d+)*)分钟的工作，各任务不可拆分，每台可连续处理多项，全部完成最短需几分钟[?？](?:依据列出分组。)?$/))return {kind:'schedule',machines:+m[1],jobs:nums(m[2])}
 if(m=t.match(/^预算上限(\d+)，独立项目的成本\/收益依次为(\d+\/\d+(?:[、,，]\d+\/\d+)*)。每项最多选一次，不可拆分，最大总收益是多少[?？](?:依据写出所选成本与收益。)?$/))return {kind:'select',capacity:+m[1],items:m[2].split(/[、,，]/).map(x=>x.split('/').map(Number))}
 if(m=t.match(/^按(\d+(?:比\d+)+)分摊(\d+)个名额。先各取整数，剩余按小数余数从大到小分配(，同余时靠前优先)?。(第(\d+)组|最小组)最后得到几个名额[?？](?:依据写出最终各组名额。)?$/)){
  const weights=nums(m[1]),total=+m[2],min=Math.min(...weights)
  if(!m[5]&&weights.filter(x=>x===min).length!==1)return
  const remainders=weights.map(x=>total*x%sum(weights)).sort(asc),cut=weights.length-(total-sum(weights.map(x=>Math.floor(total*x/sum(weights)))))
  if(!m[3]&&cut>0&&cut<weights.length&&remainders[cut]===remainders[cut-1])return
  return {kind:'allocate',weights,total,index:m[5]?+m[5]:weights.indexOf(min)+1}
 }
 if(m=t.match(/^(\d{1,2}:\d\d)到(\d{1,2}:\d\d)内会议占用(\d{1,2}:\d\d至\d{1,2}:\d\d(?:[、,，和]\d{1,2}:\d\d至\d{1,2}:\d\d)*)。空闲多少分钟[?？](?:依据交代合并后用时。)?$/))return {kind:'windowFree',start:minute(m[1]),end:minute(m[2]),intervals:m[3].split(/[、,，和]/).map(x=>x.split('至').map(minute))}
 if(m=t.match(/^仓库现货(\d+)件，已下单在途(\d+)件，欠交(\d+)件，库存位置为现货加在途减欠交。补到(\d+)件，每箱(\d+)件，只能整箱向上取整。该订几箱[?？]$/))return {kind:'stock',onHand:+m[1],inbound:+m[2],owed:+m[3],target:+m[4],pack:+m[5]}
}

