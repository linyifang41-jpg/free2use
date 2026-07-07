#!/usr/bin/env bash
# free2use — 工具链接健康巡检脚本
# 每周定时运行，检查所有推荐网站的可访问性
set -euo pipefail

cd "$(dirname "$0")/.."
PROJECT_DIR=$(pwd)
DATA_FILE="$PROJECT_DIR/src/app/data.ts"
REPORT_DIR="$PROJECT_DIR/reports"
mkdir -p "$REPORT_DIR"

UA="Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 Chrome/120.0 Safari/537.36"
NOW=$(date -u +"%Y-%m-%dT%H:%M:%SZ")
TIMESTAMP=$(date +"%Y-%m-%d %H:%M:%S")

echo "=========================================="
echo "  free2use 链接巡检 — $TIMESTAMP"
echo "=========================================="

# 1. 解析 data.ts 提取所有工具 url
IDS=()
NAMES=()
URLS=()
while IFS= read -r line; do
  if [[ "$line" =~ ^[[:space:]]*id:\"([^\"]+)\" ]]; then
    CURRENT_ID="${BASH_REMATCH[1]}"
  fi
  if [[ "$line" =~ ^[[:space:]]*name:\"([^\"]+)\" ]]; then
    CURRENT_NAME="${BASH_REMATCH[1]}"
  fi
  if [[ "$line" =~ ^[[:space:]]*url:\"([^\"]+)\" ]]; then
    IDS+=("$CURRENT_ID")
    NAMES+=("${CURRENT_NAME:-$CURRENT_ID}")
    URLS+=("${BASH_REMATCH[1]}")
  fi
done < <(python3 -c "
import re
with open('$DATA_FILE') as f:
    content = f.read()
ids = re.findall(r'^\s{4}id:\s*\"([^\"]+)\"', content, re.MULTILINE)
names = re.findall(r'^\s{4}name:\s*\"([^\"]+)\"', content, re.MULTILINE)
urls = re.findall(r'^\s{4}url:\s*\"([^\"]+)\"', content, re.MULTILINE)
for i in range(len(urls)):
    n = names[i] if i < len(names) else ids[i] if i < len(ids) else ''
    u = urls[i] if i < len(urls) else ''
    print(f'{ids[i]}|{n}|{u}')
")

TOTAL=${#URLS[@]}
echo "📋 解析到 $TOTAL 个工具"
echo ""

# 2. 逐个检测
RESULTS_JSON="["
OK=0
FAIL=0

for i in "${!URLS[@]}"; do
  id="${IDS[$i]}"
  name="${NAMES[$i]}"
  url="${URLS[$i]}"
  
  # curl 检测
  code=$(curl -s -o /dev/null -w "%{http_code}" --max-time 10 --connect-timeout 5 -A "$UA" -L "$url" 2>/dev/null || echo "000")
  
  if [ "$code" -ge 200 ] 2>/dev/null && [ "$code" -lt 400 ] 2>/dev/null; then
    ok="true"
    icon="✅"
    ((OK++))
  else
    ok="false"
    icon="❌"
    ((FAIL++))
  fi
  
  printf "  [%2d/%d] %s %-28s HTTP %3s\n" "$((i+1))" "$TOTAL" "$icon" "${name:0:28}" "$code"
  
  # 构建 JSON
  RESULTS_JSON+='{"id":"'$id'","name":"'$name'","url":"'$url'","httpCode":'$code',"ok":'$ok'},'
done

RESULTS_JSON="${RESULTS_JSON%,}]"

# 3. 输出摘要
echo ""
echo "=========================================="
echo "  巡检完成"
echo "  ✅ 可达: ${OK}"
echo "  ❌ 不可达: ${FAIL}"
echo "=========================================="

if [ "$FAIL" -gt 0 ]; then
  echo ""
  echo "❌ 不可达工具:"
  echo "$RESULTS_JSON" | python3 -c "
import sys, json
d = json.load(sys.stdin)
for r in d:
  if not r['ok']:
    print(f\"  {r['name']:28s} HTTP {r['httpCode']:3d}  {r['url']}\")
" 2>/dev/null
fi

# 4. 保存报告
REPORT_FILE="$REPORT_DIR/last-check.json"
cat > "$REPORT_FILE" << EOF
{
  "checkedAt": "$NOW",
  "total": $TOTAL,
  "ok": $OK,
  "fail": $FAIL,
  "results": $RESULTS_JSON
}
EOF
echo ""
echo "📄 报告保存: $REPORT_FILE"

[ "$FAIL" -eq 0 ] && exit 0 || exit 1
