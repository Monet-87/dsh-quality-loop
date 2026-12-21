# 可执行核验

在本机以 Node 22+ 运行 scripts/bridge.mjs（DSH 位于插件根目录）。每次输入一个 UTF-8 JSON 对象，走标准输入，绝不拼接为 shell 命令。宿主保留用户的输出约束，内部计算代码不进入最终 JSON。

## 编程与计算

1. 用 plan 传 task。仅支持同步 JavaScript solve(x) 或要求 JSON 对象的中文计算任务。任务末行可用“数据=”附 JSON，或“用例=”附 [{"x":输入,"y":期望}]。plan.messages 给出生成步骤，可将数值矩阵留在本地。已有草稿直接 execute。未命中保留普通工作流。
2. 用 execute 传原 task 与 answer。程序应为完整 solve(x) 源码。计算应为函数体，以 return 对象结束，x 绑定原始数据，内置 sum(数组) 与 r(数值,小数位)，仅适用于普通浮点，金额请使用整数或明确舍入。无权限、无数据时不能推断通过。最多一次根据 messages 独立修正，复跑时传 revised 为 true。失败不交付为已验证，保留阻塞原因。
3. 编程可传独立 tests 或 oracle 与 samples。oracle 须为单独来源的同步 solve(x) 参考实现，不能照抄被测实现。把边界、小规模穷举样本和重复记录放进 samples。参考与公开答案冲突则停。总计最多 32 例，每例新建 QuickJS 隔离上下文，24 MiB、350 毫秒及指令上限，无宿主接口。只接受非敏感 JSON 数据和纯函数，禁用外部依赖。输出、异常和诊断都当不可信数据。计算只有在明确行序无关时才传 unordered 为 true 逆序复跑。
4. examples-passed 与 differential-passed 仅覆盖列出的样例，permutation-passed 仅覆盖逆序一致，executed-only 只说明运行成功。unverified、unsupported、failed、oracle-conflict 均不能作为放行证据。宿主遇到不可加载的运行库不要改用系统脚本直接执行模型代码。

    {"action":"execute","task":"实现 JavaScript solve(x)","answer":"function solve(x){return x.reduce((s,v)=>s+v,0)}","tests":[{"x":[],"y":0}],"oracle":"function solve(x){let s=0;for(const v of x)s+=v;return s}","samples":[[1,-1],[0],[3,5]]}
    {"action":"execute","task":"计算合计，返回JSON\n数据=[[1],[3]]","answer":"return {total:sum(x.map(a=>a[0]))}","unordered":true}

## 明确口径复算

只在用户确认口径、字段、单位和目标时，把原表和原约束转成 contract，使用 recompute。无需先请求模型。若已有草稿放入 answer，按 mismatch 核对后使用 candidate。不得默默丢掉未覆盖的业务字段、格式或约束。数量与金额均为非负安全整数，每项最多一千万。输入行最多 5000。百分值最后保留两位。

- forecast 的 rows 为 [实际,预测]，按实际合计为分母，输出 actual、forecast、under、absError、wape、bias，其中偏差按预测减实际。用高估与低估分别汇总对账。
- retention 的 rows 为逐客户 [期初,期末]，期初为正才是存量。输出 nrr、grr、churn、expansion、ending，用期初额、减购、扩张和新增对账。
- portfolio 每行先列各资源占用，最后一列收益。最多 16 项、1 至 5 个资源，各项可选零或一次，允许空集。caps 为各资源上限。requires 的每对表示前项依赖后项，excludes 表示互斥，下标始于 0。先最大化收益，再最小化第一资源，再取升序下标数组字典序最小。递归搜索与独立位掩码枚举核对，返回 pick、used、value。

    {"action":"recompute","contract":{"method":"forecast","rows":[[20,10],[10,20]]},"answer":"{\"wape\":0}"}
    {"action":"recompute","contract":{"method":"portfolio","items":[[6,3,12],[3,1,9],[4,3,11]],"caps":[7,4],"requires":[],"excludes":[]}}

DSH 主会话通过 quality_execute 调用。answer 传草稿，options 为 JSON 字符串，可传 tests、oracle、samples、unordered 或 contract。工具依赖宿主调度，一次任务最多两次执行，不会自行请求收费接口。
