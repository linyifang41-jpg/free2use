# 链接健康巡检功能 Implementation Plan

**Goal:** 定期巡检 free2use 中每个工具 URL 的可访问性，检测死链，输出报告通知用户。

**Architecture:** 
- 用 Python 脚本提取 data.ts 中的 URL，逐个做 curl HTTP 检测
- 输出 JSON 报告到项目 reports/ 目录
- 用 Hermes cronjob 每周跑一次

**Tech Stack:** Python 3 (标准库) + curl + Hermes cronjob

---

### Task 1: 写巡检脚本 check-links.sh

**Objective:** 一个 bash 脚本解析 data.ts 提取 URL，逐条 curl 检测可达性，输出摘要和 JSON 报告。

**Files:**
- Create: `scripts/check-links.sh`

**脚本内容：**
1. 用 grep + awk 从 data.ts 提取每个工具的 id、name、url
2. 对每个 url 执行 `curl -s -o /dev/null -w "%{http_code}" -A "..." -L` 检测
3. 判断：HTTP 200-399 可达，429/403 可达但受限，其余不可达
4. 输出终端表格 + JSON 报告到 `reports/check-YYYY-MM-DD.json`
5. 脚本返回：0（全通过）、1（有失败）

**验证：**
```bash
cd ~/Desktop/free2use && bash scripts/check-links.sh
```

Expected: 打印 37 个工具的检测结果（可达/不可达），JSON 报告保存到 reports/ 目录。

### Task 2: 跑第一次巡检 + 分析误判

**Objective:** 执行脚本，查看结果。分析失败是否真实还是网络误判。

**步骤：**
1. 运行 `bash scripts/check-links.sh`
2. 检查不可达的工具，二次验证（手动 curl 或用本机浏览器打开）确认是否真实死链
3. 更新 data.ts 中的链接或做标记

### Task 3: 创建 cronjob

**Objective:** 用 Hermes cronjob 每周一 9:00 自动运行巡检。

**参数：**
- schedule: `0 9 * * 1`
- workdir: ~/Desktop/free2use
- skills: 无（自包含脚本）
- prompt: 运行巡检脚本，报告任何状态变化

**验证：**
```bash
hermes cron list
```
Expected: 看到 `check-links` job 在列表中。
