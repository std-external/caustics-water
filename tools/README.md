# tools

Playwright 调试/出图脚本（需 `npm i playwright` 并装有 Chrome；在 repo 根目录下运行）：

- `probe.mjs` — 渲染指定时刻的截图 + 基准（`--t 1,2 --out /tmp/x --w 1280 --h 720`）
- `sheet.mjs` — 演示时间线的接触表（12 帧）
- `capture.mjs` — 逐帧录制 27 s 演示（`?capture=1&clean=1`），输出 PNG 序列
- `gpu.mjs` — 每阶段 GPU 耗时（强制同步测上限）
- `live2.mjs` — 实时模式跑 4 s，看 fps / 报错
- `camfit2.mjs` — 纯 JS 数值拟合相机参数，对齐参考视频的构图
