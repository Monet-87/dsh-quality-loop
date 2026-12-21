// Read-only, bounded subset of OOXML. Never extract to disk or execute Office code.
import {inflateRawSync,crc32} from 'node:zlib'
import saxes from './xml-reader.js'
import {load} from './acceptance.js'
import {compute,compare,equivalent,methods} from './business.js'
import {sha} from './loop.js'
const need=(x,s='invalid-workbook')=>{if(!x)throw Error(s)}
const decode=b=>new TextDecoder('utf8',{fatal:true}).decode(b)
function unzip(b){
 const u=i=>b.readUInt16LE(i),v=i=>b.readUInt32LE(i)
 const end=b.length-22
 need(end>0&&v(end)===0x06054b50&&!v(end+4)&&u(end+8)===u(end+10)&&v(end+16)+v(end+12)===end)
 const count=u(end+10),files=new Map(),names=new Set()
 let offset=v(end+16),size=0
 need(count<=180)
 for(let i=0;i<count;i++){
   const p=offset
   need(v(p)===0x02014b50&&!(u(p+8)&1))
   const code=u(p+10),compressed=v(p+20),n=v(p+24),a=v(p+42),path=decode(b.subarray(p+46,p+46+u(p+28)))
   offset=p+46+u(p+28)+u(p+30)+u(p+32)
   need(!names.has(path.toLowerCase())&&!/\\|:|\.\.|^\/|\0/.test(path))
   names.add(path.toLowerCase())
   need(!/vbaProject|externalLinks|activeX|embeddings|connections\.xml|\.bin$/i.test(path),'active-content')
   need(v(a)===0x04034b50&&u(a+8)===code&&[0,8].includes(code)&&decode(b.subarray(a+30,a+30+u(a+26)))===path)
   size+=n
   need(n<=8388608&&size<=16777216,'workbook-limit')
   const start=a+30+u(a+26)+u(a+28)
   need(start+compressed<=v(end+16))
   const raw=b.subarray(start,start+compressed)
   const content=code===0?raw:inflateRawSync(raw,{maxOutputLength:n+1})
   need(content.length===n&&crc32(content)===v(p+16))
   if(/\.(?:xml|rels)$/.test(path))files.set(path,decode(content))
 }
 need(offset===end&&files.get('[Content_Types].xml')?.includes('spreadsheetml.sheet.main+xml')&&!/macroEnabled/i.test(files.get('[Content_Types].xml')))
 return files
}
const main='http://schemas.openxmlformats.org/spreadsheetml/2006/main'
function scan(text,open,close=()=>{},value=()=>{}){
 need(typeof text==='string'&&!/<!DOCTYPE/i.test(text))
 let depth=0,count=0
 const p=new saxes.SaxesParser({xmlns:true})
 p.on('opentag',tag=>{
   need(++depth<64&&++count<=250000,'xml-limit')
   const a=Object.fromEntries(Object.values(tag.attributes).map(x=>[x.name,x.value]))
   open(tag.local,a,tag.uri)
 })
 p.on('closetag',tag=>{depth--;close(tag.local)})
 p.on('text',value);p.on('cdata',value)
 p.write(text).close()
}
function cell(s){
 const m=/^([A-Z]{1,2})([1-9]\d{0,3})$/.exec(s)
 need(m&&+m[2]<=5001,'cell-range')
 const x=[...m[1]].reduce((a,c)=>a*26+c.charCodeAt(0)-64,0)
 need(x<=64,'column-limit')
 return [x,+m[2]]
}
function addr(x,y){
 const high=Math.floor((x-1)/26)
 return (high?String.fromCharCode(64+high):'')+String.fromCharCode(65+(x-1)%26)+y
}
export function readSheet(bytes,name){
 need(typeof name==='string'&&name.length>0&&name.length<=31)
 const files=unzip(bytes),rels=new Map(),strings=[],cells=new Map()
 for(const [path,text] of files)if(path.endsWith('.rels'))scan(text,(t,a)=>{
   if(t!=='Relationship')return
   need(!a.TargetMode||a.TargetMode==='Internal','external-link')
   if(path==='xl/_rels/workbook.xml.rels'){
     need(!rels.has(a.Id));rels.set(a.Id,a.Target)
   }
 })
 let ref
 scan(files.get('xl/workbook.xml'),(t,a,ns)=>{
   if(t==='sheet'&&a.name===name){
     need(ns===main&&!ref&&(!a.state||a.state==='visible'),'hidden-or-duplicate-sheet')
     ref=rels.get(a['r:id'])
   }
 })
 need(ref&&/^(?:\/xl\/)?worksheets\/[A-Za-z0-9_-]+\.xml$/.test(ref),'sheet-missing')
 let active=false,item=''
 if(files.has('xl/sharedStrings.xml'))scan(files.get('xl/sharedStrings.xml'),(t,a,ns)=>{
   if(t==='si'){item='';need(ns===main)}
   if(t==='t')active=true
   need(t!=='rPh')
 },t=>{if(t==='t')active=false;if(t==='si')strings.push(item)},s=>{if(active)item+=s})
 let c,field,row
 scan(files.get(ref.startsWith('/')?ref.slice(1):'xl/'+ref),(t,a,ns)=>{
   if(['row','c','v','t','f','sheetData','worksheet'].includes(t))need(ns===main)
   if(t==='row')row=Number(a.r)
   need(!['mergeCell','tablePart','oleObject','AlternateContent'].includes(t),'unsupported-layout')
   if(['row','col'].includes(t))need(!['1','true'].includes(a.hidden),'hidden-range')
   if(t==='c'){
     need(!c&&cell(a.r)[1]===row&&!cells.has(a.r)&&cells.size<60000)
     c={ref:a.r,type:a.t||'n',v:'',formula:null,style:a.s||'0'}
   }else if(c&&['v','t','f'].includes(t)){
     need(!field)
     if(t==='f'){need(!a.t&&c.formula===null,'formula-type');c.formula=''}
     if(t==='v'){need(!c.got);c.got=true}
     field=t
   }
 },t=>{
   if(field===t)field=null
   if(t==='row')row=null
   if(t==='c'){
     need(['s','n','inlineStr','str'].includes(c.type),'unsupported-cell')
     if(c.type==='s'){need(/^\d+$/.test(c.v)&&strings[+c.v]!==undefined);c.v=strings[+c.v]}
     need(c.v.length<=4096&&(!c.formula||c.formula.length<512))
     cells.set(c.ref,c);c=null
   }
 },s=>{if(c&&field){if(field==='f')c.formula+=s;else c.v+=s}})
 need(cells.size,'no-cells')
 return cells
}
export function toCSV(cells,range){
 const [first,last,...more]=String(range).split(':')
 need(!more.length&&last,'range')
 const [a,b]=cell(first),[x,y]=cell(last)
 need(x>=a&&y>b&&(x-a+1)*(y-b+1)<=60000,'range')
 const lines=[]
 for(let i=b;i<=y;i++){
   const fields=[]
   for(let j=a;j<=x;j++){
     const c=cells.get(addr(j,i))
     need(!c||c.formula===null,'source-formula')
     need(!c||!/[",\r\n\0]/.test(c.v),'cell-text')
     if(c?.type==='n'&&c.v)need(c.style==='0','number-format-review')
     fields.push(c?.v??'')
   }
   lines.push(fields.join(','))
 }
 return lines.join('\n')
}
// Simple numeric SUM or difference of SUMs within one sheet. Exact decimal arithmetic, 2 decimals.
function resultCell(cells,ref){
 cell(ref)
 const c=cells.get(ref)
 need(c&&c.type==='n'&&c.style==='0','numeric-result-required')
 if(c.formula===null){need(/^-?\d+(?:\.\d+)?$/.test(c.v),'numeric-result-required');return {value:c.v}}
 need(!c.formula.includes('$')||!c.formula.replace(/\$?[A-Z]{1,2}\$?\d+/gi,'').includes('$'),'unsupported-formula')
 const m=/^SUM\(([A-Z]{1,2}\d+):([A-Z]{1,2}\d+)\)(?:-SUM\(([A-Z]{1,2}\d+):([A-Z]{1,2}\d+)\))?$/.exec(c.formula.toUpperCase().replaceAll('$',''))
 need(m,'unsupported-formula')
 const total=(from,to)=>{
   const [x,y]=cell(from),[a,b]=cell(to);need(x===a&&b>=y)
   let cents=0n
   for(let i=y;i<=b;i++){
     const v=cells.get(addr(x,i))
     need(v?.type==='n'&&v.style==='0'&&v.formula===null&&/^-?\d{1,14}(\.\d{1,2})?$/.test(v.v),'invalid-formula-range')
     const [k,f='']=v.v.replace('-','').split('.')
     cents+=BigInt(k+f.padEnd(2,'0'))*(v.v.startsWith('-')?-1n:1n)
   }
   return cents
 }
 const n=total(m[1],m[2])-(m[3]?total(m[3],m[4]):0n)
 const s=(n<0n?-n:n).toString().padStart(3,'0')
 const value=(n<0n?'-':'')+s.slice(0,-2)+'.'+s.slice(-2)
 need(!c.v||equivalent(c.v,value),'stale-formula-cache')
 return {value,formula:c.formula,cache:c.v?'verified':'absent'}
}
export function acceptWorkbook(root,{source,sheet,range,report,resultSheet,resultAddress,method,places=8,sourceHash,reportHash}){
 need(Object.hasOwn(methods,method)&&Number.isInteger(places)&&places>=0&&places<=8,'contract')
 const ext=report.toLowerCase().endsWith('.xlsx')?'.xlsx':'.json'
 const a=load(root,source,'.xlsx'),b=load(root,report,ext)
 const receipt={sourceHash:a.hash,reportHash:b.hash,sheet,range,method,places,resultSheet,resultAddress}
 if(sourceHash!==undefined&&sourceHash!==a.hash||reportHash!==undefined&&reportHash!==b.hash)return {...receipt,state:'changed'}
 try{
   const csv=toCSV(readSheet(a.data,sheet),range)
   receipt.csvHash=sha(csv)
   let result
   if(ext==='.json')result=compare(csv,method,places,b.text)
   else{
     const calc=compute(csv,method,places)
     const actual=resultCell(readSheet(b.data,resultSheet),resultAddress)
     result={actual,calc,state:calc.state!=='computed'?'insufficient':equivalent(actual.value,calc.value)?'matched':'conflict'}
   }
   if(load(root,source,'.xlsx').hash!==a.hash||load(root,report,ext).hash!==b.hash)return {...receipt,state:'changed'}
   return {...receipt,...result}
 }catch(e){return {...receipt,state:'review',reason:/^[a-z-]{3,40}$/.test(e.message)?e.message:'invalid-workbook'}}
}
