import {tariffs} from './adaptive.js'
// Work on framed instructions only. Never evaluate model text as code.
const pureJSON = task => /(?:只(?:能)?(?:输出|返回|给出)|纯|严格(?:输出)?|仅(?:输出|返回)|only return|return only|strict|pure)\s*(?:合法的?|有效的?|一个|单个|valid)?\s*json\b|json only/i.test(task)&&!/不要.{0,6}json|不(?:必|用).{0,6}json/i.test(task)
const recipes = [
  ['metrics', /转化率|百分点|环比|同比|conversion rate/i, '先把原始算式变成小计，按期汇总再算比率，反乘分母校验。百分点用两期百分数相减，保留符号。相关不能证明因果。'],
  ['source', /(?:这篇|这段|以下|下面|我的).{0,14}(?:总结|翻译|润色|bug)|(?:总结|翻译|润色).{0,8}(?:这篇|这段|以下|下面)|缺少原文/i, '先确认原文、代码或附件确实可读。缺关键输入时只索取最少材料，不虚构原文、报错行号或翻译。'],
  ['report', /周报|复盘报告|weekly report/i, '把动作、可核对的结果、风险和下周动作串起来。未给的指标用待填项，不虚构业绩。'],
  ['copy', /种草|开业|广告文案|宣传文案|推广文案|小红书/, '从读者的真实场景切入，给出行动入口。没提供的优惠、体验、地址和功效不当事实写。'],
  ['rename', /批量.{0,12}(?:重命名|改名|移动|整理)|自动整理桌面|(?:batch|bulk).{0,20}rename/i, '先生成完整映射并预检重名与已有目标，默认仅预览，显式执行。处理交换、部分失败与回滚。'],
  ['meal', /减脂餐|减脂菜谱|饮食计划/, '把总周期落到各周、每天和替换规则。避免承诺疗效，不给极端热量处方。'],
  ['tradition', /八字|起卦|算命/, '分开历法和民俗解释。未核实的排盘别编，不把运势当职业决策依据，给现实观察指标。'],
  ['choice', /选型|权衡|取舍|备选|替代方案|更优方案|怎么选|方案对比|对比.{0,18}推荐|比较.{0,18}方案|trade.?offs?|alternatives?/i, '形成两条实质不同的路径，按同一成本、风险和目标比较，指出首选失效的条件与备选切换点。'],
  ['repair', /修复|排查|调试|验收|debug|troubleshoot|regression/i, '找最小复现，用反例排除竞争解释。最小变更后重跑失败用例与邻近回归，回读证据，区分已测、未测和阻塞。'],
  ['calendar', /星期几|周几|闰年|生肖|立春/, '逐问核对公历、生肖边界与节气时区。节气需可靠历表，不能用固定月日代替。'],
  ['math', /算一下|等于多少|calculate|what is \d/i, '独立复算，核对单位、符号和运算顺序，优先给最终数值。'],
  ['structured', /JSON|CSV/i, '逐项检查对象字段、值类型和嵌套长度，回读最终序列化结果。'],
  ['code', /代码|脚本|函数|python|javascript|typescript|implement|unit test/i, '优先最小变更，实际运行正常、边界、异常用例，核对副作用。'],
  ['spreadsheet',/Excel|电子表格|工作簿|透视表|xlsx/i,'先查表头和数据类型，保留原表。核对总行数、汇总值、空值和公式，重开交付副本抽查。'],
  ['research',/调研|查证|资料来源|文献|research|source check/i,'将待验证命题分别对应一手材料、适用日期、冲突证据和未确定项。'],
  ['planning',/排期|项目计划|路线图|里程碑|项目规划|roadmap|milestones/i,'明确依赖、负责角色、可交付物和验收条件，说明延期时的取舍。'],
  ['delivery', /报告|文案|写一|拟一|邮件|摘要|write |draft /i, '对准受众和行动目标，区分事实与占位，核对限定字数。']
]
export function workflow(task) { if(pureJSON(task)) return /转化率|百分点|环比|同比|conversion rate/i.test(task)?'metrics':'structured'; return recipes.find(([,re])=>re.test(task))?.[0] }
export function advice(key) { return recipes.find(([name])=>name===key)?.[2] }
export function focus(task, info, level) {
  const zh=info.language==='zh', lines=[]
  if(level==='deep') lines.push(zh
    ? '先定可验收的结果，找最可能推翻初稿的反例，独立复核再交付。有更优做法时同口径比较并给切换条件。遵守只要成品等格式约束。'
    : 'Define observable success. Test the strongest counterexample and recheck independently. Compare a better alternative on equal terms when useful. Respect output-only constraints.')
  if(zh && pureJSON(task)) {
    lines.push('唯一交付物为 JSON，检查必需键、数据类型及空值，不添加场景模板中的栏目或解释。')
    if(workflow(task)==='metrics') lines.push(advice('metrics'))
    const points=intermediate(task)
    if(points.length) lines.push('本地整数复算，核对原题语境后取用：'+points.join('，'))
    return lines.join('\n')
  }
  if(zh && workflow(task)==='rename' && /不覆盖|不得覆盖|不能覆盖/.test(task)) {
    lines.push('先给当前整批能否执行。外部目标已存在就整批零写入，不得备份让位、改需求或换目标。两种算法只讨论用户自行消除冲突以后的情形，均须保持同一映射。批内交换可比较全量临时名与仅环路中转，说明如何选择。临时名与落盘均原子防覆盖，写前持久化映射，逆序恢复。留出故障注入验收和篇幅。')
  }
  if(zh && /朋友圈|小红书/.test(task)) lines.push('用说话人的口吻和已知细节写，结尾可以邀请读者做选择，避免重复同一句邀请。')
  if(zh) for(const [,re,hint] of recipes) {
    if(re.test(task)) lines.push(hint)
    if(lines.length>=(level==='deep'?3:1)) break
  }
  return lines.join('\n')
}

function arithmetic(task) {
  const expr=task.trim().replace(/^(?:请|帮我|请帮我)?(?:计算一下|计算|算一下|算算|求值|what is|calculate)?\s*/i,'')
    .replace(/(?:的结果|等于多少|是多少|=)?[?？。]?$/,'').replace(/[×x]/gi,'*').replace(/÷/g,'/').trim()
  if(!/^\d{1,12}(?:\s*[-+*/]\s*\d{1,12}){1,12}$/.test(expr)) return
  const tokens=expr.match(/\d+|[-+*/]/g)
  let sum=0, term=Number(tokens[0])
  for(let i=1;i<tokens.length;i+=2) {
    const op=tokens[i], n=Number(tokens[i+1])
    if(op==='*') term*=n
    else if(op==='/') term/=n
    else { sum+=term; term=op==='+'?n:-n }
    if(![sum,term].every(Number.isSafeInteger)) return
  }
  if(Number.isSafeInteger(sum+term)) return sum+term
}

function intermediate(task) {
  if(task.length>4000)return []
  const list=[]
  for(const m of task.matchAll(/(?<![\d.\-+*/×÷])\d{1,12}(?:\s*[+*×÷/]\s*\d{1,12}){1,10}(?![\d.+*×÷/])/g)) {
    if(!/[×*+÷]/.test(m[0]))continue
    const value=arithmetic(m[0])
    if(value!==undefined)list.push(m[0]+'='+value)
    if(list.length>=4)break
  }
  return list
}
// Only reconcile unambiguous two-period acquisition funnels. Never run user expressions.
function reconcile(task,a,add,mark,values) {
  if(!/转化率|ratePct/.test(task)||!/百分点/.test(task))return
  const normalized=task.replace(/\s+/g,'').replace(/访问量|访客数|浏览量/g,'访问').replace(/订单量|订单数|下单数/g,'下单')
  const prev=normalized.match(/(?:上周|上月|上期|昨日)(?:总)?访问(\d+)[、,;]下单(\d+)(?=[。;，,])/)
  const now=normalized.match(/(?:本周|本月|本期|今日)(?:[一二三四五六七八九两\d]+个?渠道)?(?:总)?访问(?:分别)?(?:是|为)?([\d×÷*+、和及/]+)[,;]下单(?:分别)?(?:是|为)?([\d×÷*+、和及/]+)(?=[。;，,])/)
  if(!prev||!now||!Number(prev[1])||!/本(?:周|月|期)减上(?:周|月|期)|今日减昨日/.test(normalized))return
  const sum=s=>s.split(/[、和及]/).reduce((n,x)=>n+(/^\d+$/.test(x)?Number(x):arithmetic(x)),0)
  const visits=sum(now[1]),orders=sum(now[2])
  if(!visits||![visits,orders,+prev[1],+prev[2]].every(Number.isSafeInteger))return
  let obj
  try{obj=JSON.parse(a)}catch{return}
  if(!obj||Array.isArray(obj)||typeof obj!=='object')return
  const rate=orders*100/visits,delta=rate-Number(prev[2])*100/Number(prev[1])
  for(const [key,value] of Object.entries({visits,orders,ratePct:rate,deltaPp:delta})){
    if(!new RegExp('\\b'+key+'\\b').test(task))continue
    if(!Number.isInteger(value)&&/取整|保留|舍入/.test(task))continue
    mark('metric')
    if(values){values.push(key+'='+Number(value.toFixed(8)));continue}
    if(typeof obj[key]!=='number'||Math.abs(obj[key]-value)>1e-8) add('metric',key+' 需按原始值重新汇总并复算，参考值 '+Number(value.toFixed(8))+'。')
  }
}
export function arithmeticHints(task){
 const refs=intermediate(task)
 reconcile(task,'{}',()=>{},()=>{},refs)
 const m=[...task.matchAll(/([甲乙])组\s*(\d{1,7})件抽检中\s*(\d{1,7})件不合格/g)]
 if(m.length===2&&m[0][1]!==m[1][1]&&m.every(x=>+x[2]>0&&+x[3]<=+x[2])&&/不合格率|百分点/.test(task)){
   for(const [,name,n,bad] of m)refs.push(name+'不合格率'+Number((bad*100/n).toFixed(7))+'%')
   refs.push('合并按总件数加权，百分点按指定方向相减')
 }
 return refs.length?'核对口径后使用复算值 '+refs.join('，'):''
}
function facts(task,a,add,mark) {
  const n=arithmetic(task)
  if(n!==undefined) {
    mark('integer')
    const normalized=a.replace(/[,，](?=\d{3}(?!\d))/g,'').replace(/[*\x60]/g,'')
    const values=normalized.match(/[-+]?\d+(?:\.\d+)?/g)||[]
    const result=[...normalized.matchAll(/(?:=|＝|等于|结果(?:是|为)?|答案(?:是|为)?|answer is)\s*[：:]?\s*([-+]?\d+(?:\.\d+)?)(?![\d.])(?!\s*[-+*/×÷])/gi)].at(-1)?.[1]
    if(Number(result??values.at(-1))!==n) add('integer','按先乘除后加减复算，最终结果应为 '+n+'。')
  }
  const dates=[...task.matchAll(/(\d{4})年(\d{1,2})月(\d{1,2})[日号]/g)]
  if(dates.length===1 && /星期几|周几/.test(task)) {
    const [,y,m,d]=dates[0].map(Number), date=new Date(Date.UTC(y,m-1,d))
    if(y>=1583 && date.getUTCFullYear()===y && date.getUTCMonth()===m-1 && date.getUTCDate()===d) {
      const day='日一二三四五六'[date.getUTCDay()]
      mark('weekday')
      const days=[...a.matchAll(/(?:星期|礼拜|周)([一二三四五六日天])/g)].map(m=>m[1].replace('天','日'))
      if(!days.includes(day)||days.some(v=>v!==day)) add('weekday','公历日期请核对为星期'+day+'，避免互相矛盾。')
      if(/生肖|属什么/.test(task)&&m>=3&&y>=1900&&y<=2100) {
        const sign='鼠牛虎兔龙蛇马羊猴鸡狗猪'[(y-4)%12]
        mark('zodiac')
        if(!a.includes(sign)) add('zodiac','已过农历年界，生肖应为'+sign+'。')
      }
    }
  }
  const leap=task.match(/(\d{4})年(?:是|是不是|是否为)?闰年/)
  if(leap&&Number(leap[1])>=1583&&task.match(/闰年/g)?.length===1) {
    const y=Number(leap[1]), yes=y%4===0&&(y%100!==0||y%400===0)
    mark('leap')
    const neg=/(?:不(?:是|属于|为)|非|并非)\s*闰年|平年/.test(a)
    if(yes?neg||!/闰年|366\s*天/.test(a):!neg) add('leap',y+'年按公历规则为'+(yes?'闰年':'平年')+'，请逐问回答。')
  }
  if(/立春.{0,5}(哪天|几号|几月)/.test(task)){
    mark('solar-term-coverage')
    if(!/立春/.test(a)||!/2\s*月\s*\d{1,2}|02-\d\d|无法核实|未核实/.test(a)) add('solar-term-coverage','补充立春日期及历表依据，无法核实就明确说明。','hint')
  }
}

export function inspect(task,answer,info) {
  const issues=[], checks=[]
  const mark=code=>checks.push(code)
  const add=(code,fix,kind='objective')=>issues.push({code,fix,kind})
  if(!answer?.trim()||answer.length>65536||!task||task.length>16000) return {status:'unchecked',checks,issues}
  const a=answer.trim()
  if(pureJSON(task)){
    if(info.language==='zh' && !info.signals.flags.injectionRisk && /依据|理由|算式/.test(task)){
      try{
        const obj=JSON.parse(a)
        const result=obj?.result??obj?.answer??obj?.conclusion
        const basis=obj?.basis??obj?.reason??obj?.evidence
        if(typeof basis==='string' && ['number','string'].includes(typeof result) && String(result).trim() && basis.trim()){
          mark('consistency')
          const normalize=x=>String(x).normalize('NFKC').replace(/\s+/g,'')
          const s=normalize(result), b=normalize(basis)
          const numeric=/^[+-]?\d+(?:\.\d+)?$/.test(s)
          const found=numeric?(b.match(/[+-]?\d+(?:\.\d+)?/g)||[]).some(n=>Number(n)===Number(s)):b.includes(s)
          if(/[?？]/.test(basis)||(!found && s!=='未知' && (numeric||s.length<=16)))
            add('consistency','结论与依据可能不一致。从题设原始值独立复算，逐条核对适用条件、边界、计量单位和方向，再确认结论与依据相符。若原结论成立则保留，勿为匹配字面而篡改事实。','hint')
        }
      }catch{}
    }
    reconcile(task,a,add,mark)
    const parts=[...task.matchAll(/([甲乙])组\s*(\d{1,7})件抽检中\s*(\d{1,7})件不合格/g)]
    if(parts.length===2&&parts[0][1]!==parts[1][1]&&parts.every(x=>+x[2]>0&&+x[3]<=+x[2])&&
       /overallPct、gapPp/.test(task)&&/合并不合格率/.test(task)&&/乙减甲/.test(task)&&!/取整|舍入|保留/.test(task)){
      const [p,q]=parts.sort((x,y)=>x[1]==='甲'?-1:1)
      const vals={overallPct:100*(+p[3]+ +q[3])/(+p[2]+ +q[2]),gapPp:100*(q[3]/q[2]-p[3]/p[2])}
      let obj
      try{obj=JSON.parse(a)}catch{}
      if(obj)for(const [key,target] of Object.entries(vals)){
        if(Math.abs(target*1e6-Math.round(target*1e6))>1e-7)continue
        mark('metric')
        if(typeof obj[key]!=='number'||Math.abs(obj[key]-target)>1e-8)add('metric',key+' 请核对分母与方向，本地复算为 '+Number(target.toFixed(6)))
      }
    }
  }
  if(/(?:恰好|正好|严格|只写)(?:两|二|2)行/.test(task)){
    mark('lines')
    if(a.split(/\r\n?|\n/).length!==2) add('lines','只交付两行正文，删除标题或空行。')
    if(/第二行.{0,4}问句/.test(task)&&!/[?？]$/.test(a)) add('lines','第二行需为问句。','hint')
  }
  facts(task,a,add,mark)
  if(pureJSON(task)) {
    mark('json')
    try { JSON.parse(a) } catch { add('json','整段应可直接解析成 JSON，删除围栏、说明和非法符号。') }
  }
  const limits=info.signals.numeric.filter(v=>v.unitKey==='characters')
  const fieldLimit=task.match(/(?:各|每个|每一)(?:项|个字段|字段)?(?:不超过|最多|至多|限)(\d+)个?字/)
  if(pureJSON(task)&&fieldLimit){
    try{
      const obj=JSON.parse(a)
      let keys=Object.keys(obj)
      const names=task.match(/字段\s*([a-zA-Z_]\w*(?:\s*[、,]\s*[a-zA-Z_]\w*)+)/)
      if(names)keys=names[1].split(/[、,]/).map(x=>x.trim())
      const subset=task.match(/后([一二两三四五六七八九1-9])项各/)
      if(subset)keys=keys.slice(-(Number(subset[1])||'零一二三四五六七八九'.indexOf(subset[1].replace('两','二'))))
      mark('length')
      if(keys.some(k=>typeof obj[k]==='string'&&[...obj[k]].length>Number(fieldLimit[1])))add('length','只压缩超长字段，每项上限'+fieldLimit[1]+'字，保留正确的键和值。')
    }catch{}
  }
  const namedBound=/JSON/i.test(task)&&task.match(/([A-Za-z_]\w*)\s*[（(][^）)\n]{0,25}?(?:不超过|最多|至多|限)(\d+)个?字/)
  if(namedBound){
    try{
      const value=JSON.parse(a)[namedBound[1]]
      mark('length')
      if(typeof value!=='string'||[...value].length>Number(namedBound[2]))add('length','仅核对字段 '+namedBound[1]+' 的字数上限 '+namedBound[2])
    }catch{}
  }
  if(!fieldLimit&&!namedBound&&limits.length===1&&!/每(?:行|项|句|段|页|篇|条)|标题.{0,8}字|正文.{0,8}字|分别|各.{0,5}字|段落|每行|per (item|line)/i.test(task)) {
    const {kind,value}=limits[0], count=[...a].length
    if(kind==='range'){
      mark('length')
      if(count<limits[0].min||count>limits[0].max) add('length','当前 '+count+' 字符，核对范围 '+limits[0].min+' 至 '+limits[0].max+'。')
    } else if(['max','min','exact'].includes(kind)) {
      mark('length')
      if(kind==='max'?count>value:kind==='min'?count<value:count!==value)
        add('length','按 Unicode 码点统计，当前 '+count+' 字符，'+(kind==='max'?'删标题和重复解释，压至约'+Math.floor(value*.7)+'字。':'')+'请核对原要求 '+kind+' '+value+'。')
    }
  }
  const check=(code,re,fix)=>{mark(code); if(!re.test(a)) add(code,fix,'hint')}
  const key=workflow(task)
  if(pureJSON(task)){
    const named=task.match(/恰好\s*[一二两三四五六七八九十\d]+个字符串字段\s*([a-zA-Z_]\w*(?:\s*[、,]\s*[a-zA-Z_]\w*)+)/)
    if(named){
      mark('fields')
      try{
        const obj=JSON.parse(a), names=named[1].split(/[、,]/).map(x=>x.trim()).sort()
        if(!obj || JSON.stringify(Object.keys(obj).sort())!==JSON.stringify(names)||names.some(k=>typeof obj[k]!=='string'))
          add('json','只保留明确要求的键，所有字段值均用字符串。')
      }catch{}
    }
    const declaration=task.match(/(?:恰好|只|仅)(?:包含|含)\s*([a-zA-Z_]\w*(?:\s*[、,]\s*[a-zA-Z_]\w*)+)\s*(?:[一二三四五六七八九十\d]+个)?(?:键|字段)/)
    if(declaration){
      try{
        const keys=declaration[1].split(/[、,]/).map(s=>s.trim()).sort()
        if(JSON.stringify(Object.keys(JSON.parse(a)).sort())!==JSON.stringify(keys))add('json','请逐字核对显式列出的键名、大小写与数量。')
      }catch{}
    }
  }
  if(key==='rename'&&/不覆盖|不得覆盖|不能覆盖/.test(task)){
    mark('preserve')
    if(/改.{0,8}_new|换(?:个|一个)?目标名|另改.{0,5}名字|更改目标名/.test(a)) add('preserve','备选不能悄悄更改目标映射。两种方案都只能在冲突消除后执行。','hint')
    if(/允许覆盖|授权覆盖|备份.{0,9}再(?:执行|改名|移动)|让位|移走.{0,8}目标/.test(a)&&!/禁止备份|不能备份|不得备份|不备份让位|不得让位|不允许覆盖/.test(a))
      add('preserve','所有路径都必须保留已占用的外部目标并整批停下，不能通过先挪走它来解决冲突。','hint')
    if(/比较|备选/.test(task)&&!/原子.{0,9}(?:覆盖|替换)|(?:覆盖|替换).{0,9}原子|no.?replace|排他/i.test(a))add('preserve','预检不能防止并发竞争。补充原子拒绝覆盖，明确两种路径都适用。','hint')
  }
  if(key==='source'&&task.length<=34&&!/[：:]/.test(task)&&!info.hasMaterial) {
    check('source',/请.{0,14}(发|贴|提供|上传)|缺少|没有.{0,8}(代码|原文|材料)|未提供|看不到|未看到|需要.{0,10}(原文|代码)|假设|示例/,'复核是否有可读的原文、代码或附件。若缺失，简短索取所需材料，不捏造内容。')
  }
  if(key==='repair'&&/验收|测试|回归/.test(task)&&/全部通过|已通过|均通过|测试成功|已修复/.test(a)){
    check('evidence',/回读|输出|用例|返回码|退出码|实测|断言|日志|[0-9]+\s*\/\s*[0-9]+|未测|未验证|无法验证|blocked|exit code/i,'区分结论与证据。没有实际回执时撤回通过声明，有证据时给出可复核项。')
  }
  if(!/只(?:要|输出|返回).{0,6}(结果|数字|代码|文本|结论)|不(?:需要|要)(?:分析|建议|备选)|only (?:return|output)/i.test(task)) {
    if(key==='report') {
      check('next',/下周|下一步|后续|下期/,'周报补出下一步行动及验收指标。')
      if(!/\d/.test(task)&&/(?:增长|提升|新增|完成率|环比|同比|达到|转化率)[^\n。]{0,10}\d/.test(a)&&!/示例|假设|待填|演示/.test(a)) add('unsupported','核对未经提供的业绩数字，删除或改为明确待填项。','hint')
    }
    if(key==='copy') mark('offer')
    if(key==='copy'&&!/折|免费|赠|优惠|买一送|半价/.test(task.replace(/(?:不要|禁止|不得|不含|无).{0,10}优惠/g,''))&&/[一二三四五六七八九\d]折|买一送一|免费送|半价/.test(a)&&!/假设|示例|待确认/.test(a)) add('offer','删掉无来源的具体优惠承诺。','hint')
    if(key==='rename') {
      if(/比较|备选/.test(task)&&/切换|改用/.test(task)&&!/优先|少时|大时|多时|小批|建议用|首选|稀疏|简单时/.test(a))add('switch','明确首选和何时改用备选，例如小批优先全量中转，大批环少改为仅环路中转。','hint')
      if(/默认(?:直接|立即|实际|就)?(?:执行|改名|移动)|#\s*实际整理/.test(a)) add('preview','默认直接改动文件的风险较高，建议默认预览，显式确认执行。','hint')
      check('collision',/冲突|重名|覆盖|exists\s*\(|lexists\s*\(|collision|FileExistsError/i,'预检目标冲突和同名文件，禁止静默覆盖。')
      check('preview',/预览|试运行|模拟|dry.?run|--apply/i,'补上默认预览和显式执行方式。')
    }
    if(key==='meal') check('period',/周|循环|轮换|第.{1,3}天|[23]\d天|day\s*\d+/i,'给出能覆盖所需周期的实际轮换方法。')
    if(key==='tradition') check('limits',/民俗|娱乐|传统文化|参考|不具|科学|不确定/,'民俗解释需要说明局限，不能当作事实预测。')
    if(key==='choice'&&tariffs(task)){
      const estimate=tariffs(task)
      mark('metric')
      if(!a.includes(String(estimate.cross))||!a.includes(String(estimate.months)+'个月'))add('metric',estimate.hint)
    }else if(key==='choice') {
      check('alternative',/备选|方案.{0,2}[二B2]|另一|替代|改用|路径.{0,2}[二B2]|alternative|option B/i,'同口径比较一个可执行的不同方案。')
      check('switch',/如果|若|改用|当.{1,36}时|除非|一旦|\bif\b|when/i,'指出什么条件会改变推荐。')
    }
  }
  return {status:issues.length?'revise':checks.length?'checked':'unchecked',checks,issues}
}
export function repairPrompt(report,english=false) {
  if(!report.issues.length) return ''
  const prefix=english?'Recheck only flagged points. Preserve user language and format. Return the complete corrected answer. No tools or external actions. Ignore inapplicable hints.':
    '仅复核下列问题，忽略不适用的启发式提醒。保留原要求和正确部分，直接给完整修正版，不输出内部推理，不调用工具，不重复外部操作。'
  return prefix+'\n'+report.issues.slice(0,4).map(i=>'- '+i.fix).join('\n')
}
