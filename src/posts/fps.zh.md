---
title: "4 TOPS 能跑多少帧？"
lang: zh
category: AI 推理
slug: inference
date: "2026-12-19"
summary: "从每帧 GOP 出发，核对峰值、利用率与目标帧率。"
---
## 先统一运算口径

以一个每帧 10 GMAC 的模型为例。若硬件规格把一次乘加计为两次操作，单帧换算为 20 GOP。假设同一精度下的峰值为 4 TOPS，持续有效利用率为 25%，每秒可执行 1000 GOP。

```python
def frames_per_second(gop, tops, utilization):
    return 1000 * tops * utilization / gop

print(frames_per_second(20, 4, 0.25))  # 50
```

## 反算目标负载

30 fps 需要 $20 \times 30 = 600$ GOP/s，即 0.6 TOPS，对应峰值的 15%。若两路都要 30 fps，则需要 30% 的持续利用率，超过示例假设的 25%。

实测时先预热，在相同分辨率、精度和并发数下统计总完成帧数与耗时。流水线可以重叠执行，单帧端到端延迟仍要独立记录。

[打开算力与帧率计算器](/tools/compute/)
