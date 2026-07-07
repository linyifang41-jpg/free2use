# 链接健康巡检功能 Implementation Plan

> **For Hermes:** 定时巡检 free2use 中每个工具 URL，确保可访问性。发现问题后自动标记并在下次对话中报告。

**Goal:** 开发一个脚本，每周一次自动访问 data.ts 中所有工具的 url，检测是否可访问，结果输出为报告。

**Architecture:** Python 脚本 + cronjob。脚本读取 data.ts 提取所有 url，用 curl 做 HTTP 检测，
输出 JSON 报告和终端摘要。检测遵循本机网络限制（不通 Google/DDG/Wikipedia 等已知限制，
但不影响对每个工具 URL 的检测）。

**Tech Stack:** Python 3 (标准库) + curl + cronjob

---

### Task 1: 写巡检脚本

**Objective:** 写一个 Python 脚本，从 data.ts 提取所有工具 url，curl 检测每个 URL 的可访问性，输出 JSON 报告到文件。

**Files:**
- Create: `scripts/check-links.py`

**命令行：** `cd ~/Desktop/free2use && python3 scripts/check-links.py`

脚本实现详解：

1. 读取 `src/app/data.ts`
2. 正则提取所有 `url:` 行
3. 对每个 URL 用 curl 发 HEAD/GET 请求（`-L` 跟随重定向）
4. 判断条件：HTTP 200-399 为可达；429/403 等风控码视为可达但标记受限；0/超时/4xx 以外视为不可达
5. 输出终端摘要 + JSON 报告到 `reports/last-check.json`

超时设置：10 秒/请求。实际检查耗时约 50-90 秒。

报告 JSON 格式：
```json
{
  "checkedAt": "ISO timestamp",
  "total": 37,
  "ok": 31,
  "fail": 6,
  "results": [
    {"id": "xxx", "name": "xxx", "url": "xxx", "httpCode": 200, "ok": true}
  ]
}
```

### Task 2: 跑第一次巡检

**Objective:** 执行脚本，确认正常工作。分析失败结果，判断哪些是真死链哪些是网络限制误判。

**Files:**
- Verify: `reports/last-check.json`

**步骤：**
1. 运行 `python3 scripts/check-links.py`
2. 检查失败列表
3. 对可疑的失败（如 Typora.io 000）做二次验证（换方法访问）
4. 手动标记误判

### Task 3: 设置 cronjob 每周自动运行

**Objective:** 用 Hermes cronjob 工具创建每周一 9:00 自动运行的巡检 job。

**Files:**
- Cron: 在 Hermes 中创建

**cron 参数：**
- schedule: `0 9 * * 1`（每周一上午 9:00）
- prompt: 直接执行脚本并报告结果摘要
- workdir: ~/Desktop/free2use
- 脚本: scripts/check-links.py
