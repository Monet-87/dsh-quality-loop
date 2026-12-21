// Only user-visible task information. No answers or benchmark IDs.
export function hint(t) {
 const rules=[
  [/翻转|反转|异或/,'同一对象内按奇偶抵消，再跨对象计数。'],
  [/字典序|词典序/,'平局比较完整解，不能只看下一个元素。'],
  [/复用|占用|缓存|改签|释放/,'按时刻更新状态，处理同刻先后、零长、替换失败和编号复用。'],
  [/区间|时段|重叠/,'按实体合并区间后统计，确认端点与同刻处理。'],
  [/依赖|拓扑|路径/,'状态须包含全部约束维度，处理孤点、重边、不可达和环。'],
  [/精度|金额|整数分|舍入/,'整数精确运算，边界另测负数、平局与零。'],
  [/版本|撤销|重放/,'先按完整键决出版本再做过滤，注意撤销。']
 ]
 return rules.find(([re])=>re.test(t))?.[1]||'注意空集、重复、相等和边界。'
}
export function jsGuide(task){return '只给精简JS源码。'+hint(task)}
export function sqlGuide(task){
 return '紧凑SQL。'+(/累计|保留重复|独立计数/.test(task)?'保留行重数，半开区间同一时间先合并增减。':/版本|修订|撤销|最新/.test(task)?'先定版本再判状态。':'分层CTE，禁止嵌套聚合。')
}
export function computeGuide(t,hasData){
 const extra=/最小|最大|最优|最少|择优|最低|组合|选择/.test(t)?'枚举可行解再按全部优先级择优。':''
 const cue=/维护|停机/.test(t)?'先扣除维护集合再计算分子分母。':/版本|撤销/.test(t)?'按键先定版本再筛选。':/窗口|观察/.test(t)?'先核实入组资格、窗口与分母。':''
 return '本地执行后代交JSON，只写紧凑JS函数体，末尾return对象。'+(hasData?'已注入数据x。':'')+'sum(数组)求和、r(v,n=2)舍入，只在输出时舍入。'+cue+extra
}
