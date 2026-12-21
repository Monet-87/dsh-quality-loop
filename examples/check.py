import csv
from pathlib import Path

with open(Path(__file__).resolve().parents[1] / "docs" / "metrics.csv", encoding="utf-8-sig", newline="") as f:
    rows = list(csv.DictReader(f))

families = {"条款推理", "证据与时序", "逻辑满足", "整数约束", "多维决策",
            "指标口径", "事件账本", "算法工程", "关联SQL", "多文件项目"}

for model in ("DeepSeek Flash", "Kimi K3", "Kimi K3.1 Pro"):
    scores = []
    for version in ("原生", "v0.13.0", "v0.14.0"):
        group = [r for r in rows if r["模型"] == model and
                 r["题集"] == "独立复测" and r["版本"] == version]
        parts = [r for r in group if r["分类"] in families]
        assert len(parts) == len({r["分类"] for r in parts}) == 10
        assert sum(int(r["答卷数"]) for r in parts) == 80
        total, = [r for r in group if r["分类"] == "全部"]
        passed = sum(int(r["通过"]) for r in parts)
        assert passed == int(total["通过"])
        scores.append(passed)
        assert passed == scores[0] + int(total["正收益数"]) - int(total["负收益数"])
    print(model, *scores)
