// Verify that cited evidence is present in the actual deliverable, without retaining quotes.
const quote={type:'string',minLength:2,maxLength:240}
const params={
  type:'object',additionalProperties:false,required:['answer','criteria'],
  properties:{
    answer:{type:'string',minLength:1,maxLength:65536},
    criteria:{type:'array',minItems:1,maxItems:16,items:{type:'object',additionalProperties:false,
      required:['requirement','evidence'],properties:{requirement:quote,evidence:quote}}},
    preferred:quote,alternative:quote,switchWhen:quote,limitation:quote
  }
}
const compact=s=>s.normalize('NFKC').replace(/\s+/gu,'').toLowerCase()
const valid=s=>typeof s==='string'&&s.length<=240&&compact(s).length>=2
export function trace(task,input) {
  const gaps=[]
  const invalid={status:'invalid',checked:0,gaps:['invalid_or_missing_task_candidate_or_criteria']}
  if(typeof task!=='string'||!task.trim()||task.length>16000||typeof input?.answer!=='string'||
    !input.answer.trim()||input.answer.length>65536||!Array.isArray(input.criteria)||!input.criteria.length||input.criteria.length>16) return invalid
  const source=compact(task), answer=compact(input.answer), seen=new Set()
  for(const [i,c] of input.criteria.entries()){
    if(!valid(c?.requirement)||!valid(c?.evidence)) return invalid
    const key=compact(c.requirement)
    if(!source.includes(key)) gaps.push('criterion_not_in_task_'+(i+1))
    if(seen.has(key)) gaps.push('duplicate_criterion_'+(i+1))
    if(!answer.includes(compact(c.evidence))) gaps.push('missing_evidence_'+(i+1))
    seen.add(key)
  }
  const compare=/备选|替代方案|方案对比|比较.{0,12}方案|alternatives?|compare options/i.test(task)&&!/不(?:需要|用|要).{0,8}(?:备选|替代方案|比较)/.test(task)
  const required=compare?['preferred','alternative','switchWhen']:[]
  if(/局限|不确定性|limitation/i.test(task)) required.push('limitation')
  for(const k of required) if(!valid(input[k])||!answer.includes(compact(input[k])))gaps.push('missing_'+k)
  if(compare&&valid(input.preferred)&&valid(input.alternative)&&compact(input.preferred)===compact(input.alternative)) gaps.push('identical_options')
  return {status:gaps.length?'revise':'quoted_only',checked:seen.size,gaps}
}
export function evidenceTool(getTask){
  return {name:'quality_review',description:'Read-only candidate coverage. For complex tasks quote each requirement from the user and the corresponding evidence from a non-sensitive draft. For alternatives also quote preferred, alternative and switchWhen. Only checks quote presence, never truth or completeness. Do not include hidden reasoning or secrets.',
    parameters:params,output:{schema:{type:'object',properties:{status:{type:'string'},checked:{type:'integer'},gaps:{type:'array',items:{type:'string'}}},required:['status','checked','gaps']},
      render(_args,value){return [{type:'text',text:JSON.stringify(value)}]}},
    isConcurrencySafe(){return true},
    async execute(args){return trace(getTask(),args)}
  }
}
