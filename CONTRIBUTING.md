# 开发与测试

在仓库根目录使用 Node.js 22。运行 `npm test` 检查宿主事件、执行策略与约束求解，使用 `npm run demo` 运行本地示例。`python examples/refunds.py` 在内存中运行 SQL 反例。`python examples/check.py` 复算公开评测汇总。

## 如何提交改进

1. 写出能复现问题的最小合成输入，说明使用的模式、期望值和实际值。
2. 在 `test/` 增加失败样例，同时保留至少一个原先正确的对照样例。
3. 运行相关测试。修改执行策略时同时报告新增调用和耗时。宿主模拟测试不能证明桌面端已触发插件。

请勿提交令牌、客户文件、真实会话记录或本机路径。依赖许可见 [NOTICES.txt](NOTICES.txt)。运行时已包含 QuickJS WebAssembly 和 XML 读取组件，使用者可以直接从源码执行插件。
