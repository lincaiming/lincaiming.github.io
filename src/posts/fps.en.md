---
title: "How many frames can 4 TOPS sustain?"
lang: en
category: AI inference
slug: inference
date: "2026-12-19"
summary: "Estimate throughput from GOP per frame, peak compute and utilization."
---
## Match the operation counts

For a 10 GMAC model, counting a multiply and an addition separately gives 20 GOP per frame. At matching precision, a 4 TOPS peak with 25% sustained utilization yields 1000 GOP/s.

```python
def frames_per_second(gop, tops, utilization):
    return 1000 * tops * utilization / gop

print(frames_per_second(20, 4, 0.25))  # 50
```

## Work back from the target

At 30 fps the model needs $20 \times 30 = 600$ GOP/s or 15% of peak. Two streams at 30 fps each require 30%, exceeding our 25% assumption.

Warm up the device and count completed frames over a fixed interval at the same resolution, precision and concurrency. Measure end-to-end latency separately because pipeline stages can overlap.

[Open the throughput calculator](/en/tools/compute/)
