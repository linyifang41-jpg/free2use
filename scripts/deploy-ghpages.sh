#!/usr/bin/env bash
# 通过 GitHub API 上传静态文件到 Pages
# 直接用 deploy key 推送到 gh-pages 分支

set -euo pipefail

TOKEN="$1"
USER="linyifang41"
REPO="free2use"
BRANCH="gh-pages"
SOURCE_DIR="out"

cd "$(dirname "$0")/.."

# 1. 在临时目录初始化 gh-pages 分支
TMPDIR=$(mktemp -d)
cp -r "$SOURCE_DIR"/* "$TMPDIR/"

cd "$TMPDIR"
git init -b "$BRANCH"
git config user.name "free2use-bot"
git config user.email "bot@free2use.app"

# 2. 添加 .nojekyll 让 GitHub Pages 不忽略下划线开头的文件
touch .nojekyll

git add -A
git commit -m "deploy $(date -u +%Y-%m-%dT%H:%M:%SZ)"

# 3. 推送到 GitHub
git remote add origin "https://oauth2:${TOKEN}@github.com/${USER}/${REPO}.git"
git push -f origin "$BRANCH" 2>&1 | tail -5

# 4. 清理
cd /
rm -rf "$TMPDIR"

echo ""
echo "✅ 推送完成，等待 GitHub Pages 构建..."
echo "   地址: https://${USER}.github.io/${REPO}/"
