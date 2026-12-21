import {readFileSync,lstatSync,realpathSync} from 'node:fs'
import {resolve,relative,isAbsolute,sep} from 'node:path'
import {compare,methods} from './business.js'
import {sha} from './loop.js'
// Only read ordinary files under a project. No write or auto-repair in this path.
export function load(root,path,ext){
 if(typeof path!=='string'||isAbsolute(path)||/[:\0]/.test(path)||!path.toLowerCase().endsWith(ext))throw Error('invalid file')
 const base=realpathSync(root),target=resolve(base,path),rel=relative(base,target)
 if(!rel||isAbsolute(rel)||rel.split(sep).some(x=>x==='..'||x.startsWith('.env')||x==='.git'))throw Error('outside project')
 let p=base
 for(const part of rel.split(sep)){
   p=resolve(p,part)
   if(lstatSync(p).isSymbolicLink())throw Error('link')
 }
 const st=lstatSync(p)
 if(!st.isFile()||st.nlink!==1||st.size>(ext==='.xlsx'?4194304:524288)||relative(base,realpathSync(p))!==rel)throw Error('unsafe file')
 const data=readFileSync(p)
 if(ext==='.xlsx')return {data,hash:sha(data),bytes:data.length}
 return {text:new TextDecoder('utf8',{fatal:true}).decode(data),hash:sha(data),bytes:data.length}
}
export function acceptFiles(root,{source,report,method,places=8,sourceHash,reportHash}){
 if(!Object.hasOwn(methods,method)||!Number.isInteger(places)||places<0||places>8)throw Error('invalid contract')
 const a=load(root,source,'.csv'),b=load(root,report,'.json')
 const receipt={sourceHash:a.hash,reportHash:b.hash,sourceBytes:a.bytes,reportBytes:b.bytes,method,places}
 if((sourceHash!==undefined&&sourceHash!==a.hash)||(reportHash!==undefined&&reportHash!==b.hash))return {...receipt,state:'changed'}
 const result=compare(a.text,method,places,b.text)
 if(load(root,source,'.csv').hash!==a.hash||load(root,report,'.json').hash!==b.hash)return {...receipt,state:'changed'}
 return {...receipt,...result}
}
