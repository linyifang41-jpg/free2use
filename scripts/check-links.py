#!/usr/bin/env python3
"""
free2use — 链接健康巡检
提取 data.ts 中所有工具 url，curl 检测可达性，输出报告到 reports/。
"""
import json
import os
import re
import subprocess
import sys
from datetime import datetime, timezone
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DATA = ROOT / "src" / "app" / "data.ts"
REPORT_DIR = ROOT / "reports"
REPORT_DIR.mkdir(parents=True, exist_ok=True)

UA = "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 Chrome/120.0 Safari/537.36"
TIMEOUT = 12


def parse_tools(path):
    """从 data.ts 解析 [id, name, url] 列表"""
    raw = path.read_text("utf-8")
    tools = []
    # 行级提取（兼容多行字段）
    ids = re.findall(r'^\s{4}id:\s*"([^"]+)"', raw, re.MULTILINE)
    names = re.findall(r'^\s{4}name:\s*"([^"]+)"', raw, re.MULTILINE)
    urls = re.findall(r'^\s{4}url:\s*"([^"]+)"', raw, re.MULTILINE)
    for i in range(max(len(ids), len(names), len(urls))):
        tid = ids[i] if i < len(ids) else ""
        name = names[i] if i < len(names) else tid
        url = urls[i] if i < len(urls) else ""
        if url:
            tools.append((tid, name, url))
    return tools


def check_url(url):
    """返回 (http_code, error_str)"""
    try:
        cmd = [
            "curl", "-s", "-o", "/dev/null", "-w", "%{http_code}|%{time_total}",
            "--max-time", str(TIMEOUT), "--connect-timeout", "6",
            "-A", UA, "-L", url
        ]
        r = subprocess.run(cmd, capture_output=True, text=True, timeout=TIMEOUT + 5)
        # curl exit 28 = 超时，000 = 解析失败
        if r.returncode == 28:
            return 0, "TIMEOUT"
        if r.returncode != 0:
            return -1, f"CURL_EXIT_{r.returncode}"
        parts = r.stdout.strip().split("|")
        code = int(parts[0]) if parts else 0
        return code, None
    except subprocess.TimeoutExpired:
        return 0, "TIMEOUT"
    except Exception as e:
        return -1, str(e)[:80]


def main():
    if not DATA.exists():
        print(f"❌ 找不到 {DATA}")
        sys.exit(1)

    tools = parse_tools(DATA)
    print(f"📋 解析到 {len(tools)} 个工具\n")

    results = []
    for i, (tid, name, url) in enumerate(tools, 1):
        code, err = check_url(url)
        ok = 200 <= code < 400
        icon = "✅" if ok else "❌"

        code_str = str(code)
        note = ""
        if code == 0:
            code_str = "TIMEOUT" if not err else "000"
        elif code < 0:
            code_str = "ERROR"

        if err:
            note = f" [{err}]"

        print(f"  [{i:2d}/{len(tools)}] {icon} {name:28s} HTTP {code_str}{note}")

        results.append({
            "id": tid,
            "name": name,
            "url": url,
            "httpCode": code,
            "ok": ok,
            "error": err,
        })

    # 统计
    ok_n = sum(1 for r in results if r["ok"])
    fail_n = sum(1 for r in results if not r["ok"])

    print(f"\n{'='*50}")
    print(f"  总计: {len(results)}")
    print(f"  ✅ 可达: {ok_n}")
    print(f"  ❌ 不可达: {fail_n}")

    if fail_n:
        print(f"\n  ❌ 不可达:")
        for r in results:
            if not r["ok"]:
                e = r.get("error") or ""
                print(f"    {r['name']:28s} HTTP {r['httpCode']:4d}  {r['url']}")
                if e:
                    print(f"    {'':28s} 原因: {e}")

    # 保存报告
    report = {
        "checkedAt": datetime.now(timezone.utc).isoformat(),
        "total": len(results),
        "ok": ok_n,
        "fail": fail_n,
        "results": results,
    }
    report_file = REPORT_DIR / "last-check.json"
    report_file.write_text(json.dumps(report, ensure_ascii=False, indent=2), "utf-8")
    print(f"\n📄 报告已保存: {report_file}")
    sys.exit(0 if fail_n == 0 else 1)


if __name__ == "__main__":
    main()
