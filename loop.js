import {createHash,randomUUID} from 'node:crypto'
import {readFileSync,writeFileSync,realpathSync,lstatSync,mkdirSync,linkSync,unlinkSync,existsSync,openSync,fsyncSync,closeSync} from 'node:fs'
import {join} from 'node:path'
export const sha=s=>createHash('sha256').update(s).digest('hex')
const check=(v,m)=>{if(!v)throw Error(m)}
// A plan only enables a new, local JSON artifact. It never authorizes a replace.
export function artifact(root,{operation,id,content,approval}){
 const dir=join(realpathSync(root),'.quality-deliveries')
 check(/^[a-z0-9][a-z0-9_-]{0,49}$/.test(id)&&typeof content==='string'&&content.length<=65536,'invalid')
 const parsed=JSON.parse(content)
 check(parsed&&typeof parsed==='object'&&!Array.isArray(parsed)&&Object.keys(parsed).length,'object required')
 const expected=sha(content),file=join(dir,id+'.json'),token=sha(JSON.stringify([dir,id,expected]))
 const safe=()=>check(!lstatSync(dir).isSymbolicLink()&&realpathSync(dir).toLowerCase()===dir.toLowerCase(),'unsafe directory')
 if(existsSync(dir))safe()
 const verify=()=>{
   const s=lstatSync(file)
   check(s.isFile()&&!s.isSymbolicLink()&&s.size<=262144,'unsafe destination')
   const bytes=readFileSync(file),actual=sha(bytes)
   return {state:actual===expected?'verified':'conflict',id,expected,actual,bytes:s.size}
 }
 if(existsSync(file))return verify()
 if(operation==='plan')return {state:'planned',id,expected,token}
 if(operation==='verify')return {state:'missing',id,expected}
 check(operation==='create'&&approval===token,'plan or explicit approval missing')
 mkdirSync(dir,{recursive:true});safe()
 const tmp=join(dir,randomUUID()+'.tmp')
 const fd=openSync(tmp,'wx',0o600)
 try{
   try{writeFileSync(fd,content);fsyncSync(fd)}finally{closeSync(fd)}
   check(sha(readFileSync(tmp))===expected,'stage mismatch')
   safe();linkSync(tmp,file)
 }finally{unlinkSync(tmp)}
 return verify()
}
export function contract(text,info){
 if(info.language!=='zh'||info.kind!=='task'||info.signals.flags.injectionRisk)return ''
 if(/(?:只输出|仅返回|仅输出|纯)\s*JSON/i.test(text))return '先独立求结果，反查单位、正负、临界值与所有硬约束。按所给字段和类型交付，不加围栏。理由给可核验的原始数值或反例，后续动作要有对象和通过条件，严禁声称未执行的动作。'
 if(/执行|验收|上线|交付|回读|修复|迁移|方案|决策/.test(text))return '先从目标倒推可验证终态与禁区，比较首选及反例。只在授权范围执行，变更前保存可回退状态，变更后重新读取并跑失败例和保护例。缺证据标未验证，操作失败停止依赖步骤。'
 return ''
}
export function evidence(task,answer,ops=[]){
 const write=ops.findLastIndex(x=>x==='write'),read=ops.findLastIndex(x=>x==='read')
 const claimed=/(?:已(?:成功)?(?:写入|修改|部署|发布|导出|保存|提交)|已完成(?:更新|部署|写入))/.test(answer)&&!/未执行|尚未|没有执行|模拟|示例/.test(answer)
 return {state:write<0?(claimed?'unsupported':'no-write'):read>write?'readback-observed':'readback-missing',write,read}
}
export {ratioHint as ratioSkill} from './business.js'
