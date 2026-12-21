// Compact contract for bounded outputs. Fall back to the full planner on mixed/risky work.
export function brief(text,info,level,arithmeticHints){
 if(info.language!=='zh'||info.signals.flags.injectionRisk||info.signals.flags.permissionRisk||text.length>1200)return
 const limits=info.signals.numeric.filter(x=>x.unitKey==='characters')
 const cap=limits.length===1&&limits[0].kind==='max'&&limits[0].value<=300&&!/每(?:行|段|项)|标题.{0,6}字|至少.{0,5}字/.test(text)?limits[0].value:null
 const json=/(?:只输出|仅返回|仅输出|纯|只返回)\s*JSON/i.test(text)
 const csv=/(?:只输出|仅返回|纯)\s*CSV/i.test(text)
 let note=''
 if(/标题|加粗|逐条|正好\d|恰好\d+句/.test(text))return
 if(json){
   note='逐键核对类型、空值、单位，只交付可解析对象。'+arithmeticHints
 }else if(csv&&/排序|升序|降序/.test(text)){
   note='只交付原始CSV。按主次键排序，标识符当文本，字段内逗号用双引号包裹，核对精度与行数。'
 }else if(cap){
   if(/批量.{0,10}(?:改名|重命名)/.test(text)&&/不覆盖|不得覆盖/.test(text))
     note='先判外部占用则整批零写入。用户解除冲突后才可按原映射执行。明确推荐理由：小批优先全量中转，量大且环少改用仅环路中转。两者默认预览、显式执行、写前持久化映射，临时和落盘均原子防覆盖，失败逆序恢复。验收模拟竞争写入和中断。'
   else if(/切换|选型|决策/.test(text))note='简列各档双方成本和选择，再写业务量临界点和连续月份阈值，勿复述。'+(tariffs(text)?.hint??'解持平点，检验切换前后净收益。')
   else if(/研究|问卷|抽样|对照组/.test(text))note='精简。必须给出样本百分比和均值变化量，不能照抄原始数值；指出样本偏差与因果边界；给可证伪的同口径对照实验。'
   else if(/验收|放行|回读/.test(text))note='首句作决定。分开实证、口述与未测；点名阻断项、最小复测、独立回读和解除条件。'
   else if(/朋友圈|开业|宣传文案/.test(text))note='像本人对读者说话，用已知细节发出邀请。逐行核对，不补写未知事实。'
 }
 if(!note)return
 return (level==='deep'?'【质量验收提醒｜deep】':'【质量提醒｜light】')+note+
   (cap?'含标点换行，尽量在'+Math.floor(cap*.73)+'字内，硬限'+cap+'字。省略多余标题。':'')
}


// Only two explicit, linear monthly tariffs and a single switching fee. Integer cents.
export function tariffs(s){
 if(/阶梯|折扣|封顶|含税|返现|免费额度|按年|起步价/.test(s))return
 const m=s.replace(/\s/g,'').match(/([A-Z甲乙])(?:固定)?(?:月费|月租)(\d{1,7})元[,，加]?每(单|次)(\d{1,5}(?:\.\d{1,2})?)元[,，。;；]([A-Z甲乙])(?:免月费|无月租)[,，]?每\3(\d{1,5}(?:\.\d{1,2})?)元/)
 const season=s.match(/(?:旺季|高峰)\s*(\d{1,7})(?:单|次)/)
 const fee=s.match(/切换(?:需一次性|一次花|成本为|费为?)\s*(\d{1,7})元/)
 if(!m||m[1]===m[5]||!season||!fee)return
 const diff=Math.round(+m[6]*100)-Math.round(+m[4]*100)
 const saved=diff*Number(season[1])-Number(m[2])*100
 if(diff<=0||saved<=0||!Number.isSafeInteger(saved))return
 const cross=(Number(m[2])*100)/diff, months=Math.floor(Number(fee[1])*100/saved)+1
 if(!Number.isInteger(cross))return
 return {cross,months,hint:'独立复算：两方案月成本相等的业务量'+cross+m[3]+'，高峰每月省'+saved/100+'元，扣切换费第'+(months-1)+'个月末净额'+((months-1)*saved-Number(fee[1])*100)/100+'元，第'+months+'个月末净额'+(months*saved-Number(fee[1])*100)/100+'元才严格为正。'}
}

