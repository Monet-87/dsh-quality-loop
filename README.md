<img src="icon.png" alt="Silbao" width="88" height="88" align="right">

# Silbao AI Quality Assistant

**Quality Loop · DeepSeek Harness 完整版**　v0.14.1　·　[Apache-2.0](LICENSE)　·　[English](README.en.md)

复算数据，运行样例，定位模型交付物中最先出错的一步。只在有依据时修订，减少无效推理和重复生成。

[安装插件](#安装插件)　·　[离线运行](#离线运行)　·　[技术架构](docs/architecture.md)　·　[评测报告](docs/benchmarks.md)　·　[发布包](https://github.com/Monet-87/dsh-quality-loop/releases/tag/v0.14.1)

一笔 100 元的订单，分两次退掉 30 元。模型写的 SQL 把销售额加了两次，得出 170 元净收入。如果测试数据里每笔订单只有一条退款记录，错误会一直藏在报表里。[用一个内存数据库复现这个问题 →](docs/walkthrough.md)

## 安装插件

在 DeepSeek Harness 的 **插件 → 添加插件** 中粘贴下面的 Git 地址，核对来源后确认安装。无需添加自定义索引。已安装 Lite 的用户请先停用 Lite。

```text
https://github.com/Monet-87/dsh-quality-loop.git#v0.14.1
```

安装后显示 **Silbao AI Quality Assistant**，包名仍为 `dsh-quality-loop`。这是独立维护的社区插件。

<details>
<summary>可选方式 · 通过自定义索引浏览版本</summary>

```text
https://raw.githubusercontent.com/Monet-87/dsh-quality-loop/main/index.json
```

</details>

适配 DSH `^0.3.0-rc.4`。本地执行使用 Node.js 22 和 WebAssembly，SQL 另需 Python 3.11 及 SQLite。DSH 版免费开源，模型调用按你的服务商配置计费。WorkBuddy 的独立技能包在技能市场按 **10 元/月** 分发。

可以在 DSH 主会话里先试一个有明确答案的请求。

> 用 quality_execute 按完整约束核对两个互斥采购项，只能选一项，成本分别是 3 和 1。求可行方案数、最低成本和最优向量。说明实际运行了哪些检查。

实际工具调用取决于宿主权限、当前模型和任务。下方脚本可独立核对运行时。

## 离线运行

```sh
git clone https://github.com/Monet-87/dsh-quality-loop.git
cd dsh-quality-loop
npm run demo
npm test
```

不需要 API 密钥或安装第三方 npm 包。示例的两种搜索必须返回一致结果，否则程序报错。

```text
{ count: 2, best: 1, witness: [ 0, 1 ] }
```

[查看示例源码](examples/choose.mjs) · [参数与预算](docs/integration.md) · [运行 SQL 反例](examples/refunds.py)

## 用两条 SQL 检验退款汇总

在仓库根目录运行 `node examples/refund-check.mjs --html`，打开生成的 `refund-check.html`。[示例](examples/refund-check.mjs) 将两条预先写好的 SQL 交给插件的 `quality_execute` 工具，在内存 SQLite 中复核。第一条重复计算销售额，第二条在原始和逆序输入下均通过。脚本不调用模型。如 `python` 命令不可用，请把 `QUALITY_PYTHON` 指向 Python 3.11 的解释器路径。

![实际离线报告，首条 SQL 多算 100 美元，第二条通过复验](docs/refund-check.png)

## 一次任务如何执行

```mermaid
flowchart LR
    A[宿主提供任务和预算] --> B{选择执行方式}
    B -->|完整有限约束| C[本地双算法求解]
    B -->|适合计算| D[生成短程序]
    B -->|直接回答| E[保留原任务]
    D --> F[执行样例与检查]
    E --> F
    F -->|可定位且预算允许| G[一次局部修订和复验]
    F --> H[返回结果与证据范围]
    G --> H
    C --> H
```

| 从这里读源码 | 职责 |
| --- | --- |
| [index.js](index.js) · [cordis.patch.yml](cordis.patch.yml) | 挂接 DSH 工具与会话事件 |
| [dispatch.mjs](dispatch.mjs) · [runtime.mjs](runtime.mjs) | 选择执行策略，检查预算，交给宿主调用模型 |
| [bounded.mjs](bounded.mjs) · [guard.mjs](guard.mjs) | 复核显式约束、可行解和目标值 |
| [proof.mjs](proof.mjs) · [verify10.mjs](verify10.mjs) · [db.py](db.py) | 执行 JavaScript、SQLite 和模块接口检查 |
| [workbook.js](workbook.js) · [basis.js](basis.js) | 解析工作簿并核对取数口径 |
| [policy.mjs](policy.mjs) · [strategy.mjs](strategy.mjs) | 限制修订范围与关联复验 |
| [learning.js](learning.js) · [skill-lab.js](skill-lab.js) | 管理可选学习与技能测试 |

默认 `mode: auto`，设为 `off` 可停用。`revision: false` 关闭自动修订。项目学习默认关闭，启用前确认可记录的数据范围。请先在脱敏样例上验证业务规则。详细配置见 [v14.md](v14.md)。



## 适合哪些任务

| 交付物 | 容易漏掉的错误 | 可执行的检查 | 需要人确认的前提 |
| --- | --- | --- | --- |
| 经营指标 SQL | 多次退款使收入重复累计 | 给同一订单构造两笔退款，同时保留无退款订单，逐行核对 | 退款应计入哪个结算周期 |
| 多文件代码 | 单个模块都通过，串联后把汇总当成明细 | 分别运行模块样例与固定入口，定位首次差异 | 样例是否覆盖生产中的调用方式 |
| 采购组合 | 报价最低的组合违反互斥条件 | 两种算法核对可行解数量、最低成本和对应选择 | 条件是否完整，成本单位是否一致 |
| 项目排期 | 把开工日也算进缓冲期 | 根据起止日和必须留空的天数独立复算 | 按自然日还是工作日计时 |

只有字段类型检查时，报告只说明结构符合要求。能执行样例时，报告说明哪些样例通过。具备完整约束时，才有条件独立求解。[查看四类验证状态](docs/architecture.md)

## v0.14.0 的效果

先看锁定安装包后运行的 **40 道合成题**。每题两轮，每个模型、每个版本各 80 份答卷。三款模型采用相同题目，分别和自己的原生结果配对。

![独立复测，每组 80 份。原生、旧版、新版通过数依次为 Flash 36、55、74，K3 37、55、73，K3.1 Pro 65、63、71。](docs/held-out.svg)

| 模型 | 原生 | v0.13.0 | v0.14.0 | 相对原生净增 | 总 Token 变化 | 平均耗时变化 |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| DeepSeek Flash | 36 | 55 | **74** | +38 | −27.59% | +2.15% |
| Kimi K3 | 37 | 55 | **73** | +36 | −21.10% | +18.15% |
| Kimi K3.1 Pro | 65 | 63 | **71** | +6 | −32.51% | −8.89% |

**收益来自哪里？** 每组有 24 份由新版在本地直接求解。去掉这部分，结果如下。两张表的耗时与 Token 都和同一子集的原生结果比较。

| 其余 56 份 | 原生 | v0.14.0 | 净增 | 总 Token 变化 | 平均耗时变化 |
| --- | ---: | ---: | ---: | ---: | ---: |
| DeepSeek Flash | 30 | 50 | +20 | −7.11% | +27.83% |
| Kimi K3 | 31 | 49 | +18 | +1.86% | +43.64% |
| Kimi K3.1 Pro | 45 | 47 | +2 | −1.51% | +29.14% |

对 K3.1 Pro，去掉本地求解后，每 56 份只多通过 2 份。若业务已由强模型稳定处理，优先给它可核对的样例，先测量额外等待时间，再决定是否增加计算步骤。对 K3，值得先检查哪些高频任务允许多等约四成时间。

[完整评测](docs/benchmarks.md) 按十类任务拆解了全部 200 题，含原生正确却被改错的次数、未达目标项、Astra 批次参照和复算方式。


## 贡献与许可

[开发与测试](CONTRIBUTING.md) · [反馈问题](https://github.com/Monet-87/dsh-quality-loop/issues) · [Apache-2.0](LICENSE) · [第三方许可](NOTICES.txt)

本仓库提供完整 DSH 插件、离线示例、测试和汇总评测。模型服务、私有评测题、用户数据和 WorkBuddy 市场封装不随仓库分发。
