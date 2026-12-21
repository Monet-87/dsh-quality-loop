// Small arithmetic grammar for explicit equalities in structured explanations.
// No evaluation of code, no inference from bare labels or trailing fragments.
import {parseDecision} from './decision.js'
import {parseRequest} from './business.js'
function value(s){
  let i=0
  function atom(depth){
    if(depth>6)return NaN
    if(s[i]==='('){
      i++
      const v=expr(depth+1)
      return s[i++]===')'?v:NaN
    }
    const n=/^(?:[01]?\d|2[0-3]):[0-5]\d|^\d{1,10}(?:\.\d{1,8})?/.exec(s.slice(i))?.[0]
    if(!n)return NaN
    i+=n.length
    if(!n.includes(':'))return +n
    const [h,m]=n.split(':').map(Number)
    return h*60+m
  }
  function term(d){
    let v=atom(d)
    while(s[i]==='*'||s[i]==='/'){
      const op=s[i++],r=atom(d)
      v=op==='*'?v*r:v/r
    }
    return v
  }
  function expr(d){
    let v=term(d)
    while(s[i]==='+'||s[i]==='-'){
      const op=s[i++],r=term(d)
      v=op==='+'?v+r:v-r
    }
    return v
  }
  const result=expr(0)
  return i===s.length&&Number.isFinite(result)&&Math.abs(result)<1e12?result:undefined
}
export function proofRisk(task,obj,calc){
 if(!obj||typeof obj.basis!=='string'||obj.basis.length>360)return
 const b=obj.basis.normalize('NFKC').replace(/\s+/g,'').replace(/[×·]/g,'*').replace(/÷/g,'/').replace(/−/g,'-')
 if(calc?.state==='computed'&&calc.method==='kept'){
   const m=b.match(/(?:^|:)\((\d+)-(\d+)\)\/(\d+)\*100=/)
   const csv=parseRequest(task)?.csv
   if(m&&csv&&calc.proof?.split('/')[1]===m[3]&&!/[;、]/.test(b)){
     const [header,...rows]=csv.trim().split(/\r?\n/).map(line=>line.split(',').map(v=>v.trim()))
     const fields=['成交人数','退款人数','访客数'].map(n=>header.indexOf(n))
     if(fields.every(i=>i>=0&&rows.every(r=>/^\d+$/.test(r[i])))&&
       fields.some((idx,i)=>rows.reduce((s,row)=>s+BigInt(row[idx]),0n)!==BigInt(m[i+1])))
       return '逐列复加成交、退款和访客。当前算式的原始项与来源列不符，净数相同也要更正依据。'
   }
 }
 for(const part of b.split(/[，,;。；、\n]/)){
   const eq=part.replace(/^[\u4e00-\u9fff]{1,12}:/,'').replace(/(?:分钟|元|个|人|席)$/,'')
   if(!eq.includes('=')||eq.length>135||!/^[\d.:=()+*/-]+%?$/.test(eq))continue
   const pieces=eq.replace(/%$/,'').split('=')
   const end=pieces.at(-1)
   if(!/^\d+(?:\.\d+)?$/.test(end)||!/[+*/-]/.test(pieces[0]))continue
   if(/预算/.test(task)&&/\d+\/\d+\+\d+\//.test(pieces[0]))continue
   const final=Number(end), tolerance=.5*10**-(end.split('.')[1]?.length||0)+1e-8
   const values=pieces.slice(0,-1).map(value)
   if(values.some(v=>v===undefined))continue
   // Percentage reporting commonly omits the multiplier. Do not classify this as an arithmetic error.
   if(/转化率/.test(task)&&pieces[0].includes('/')&&!pieces[0].endsWith('*100')&&values.every(v=>Math.abs(v*100-final)<=tolerance))continue
   if(eq.endsWith('%')&&!pieces[0].endsWith('*100'))continue
   if(values.some(v=>Math.abs(v-final)>tolerance)){
     return '依据中的等式两侧不符，左侧复算约为 '+Number(values[0].toFixed(8))+'。核对原始值、括号与重叠部分，保留已独立核实的结论。'
   }
   if(/转化率百分值/.test(task)&&!/[;、]/.test(b)&&pieces[0].endsWith('*100')&&/^\d+(\.\d+)?$/.test(obj.result)&&Math.abs(+obj.result-final)>tolerance){
      return '百分值算式与结果字段不同。确认是否为同一指标，按原始分子、分母、退款口径复算，保留正确值。'
   }
 }
 if(/分摊|分配/.test(task)){
   const p=parseDecision(task)
   if(p?.kind==='allocate'){
     const sum=p.weights.reduce((a,v)=>a+v,0)
     const m=b.match(/^(\d+)\*(\d+)\/(\d+)=/)
     if(m&&+m[1]===p.total&&p.weights.includes(+m[2])&&+m[3]!==sum)
       return '分配算式使用的分母与原始权重合计 '+sum+' 不符。核对分配总数、余数和排序。'
   }
 }
}


