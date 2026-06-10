#!/bin/bash
# BLOGHUB Admin SPA CDN 部署脚本
# 目标：admin.bloghub.thinkerhui.top
# 镜像 facultyhub/scripts/deploy-landing-cdn.sh 的精简版
# 用法：./scripts/deploy-admin-cdn.sh

set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
REPO_ROOT="$(cd "$SCRIPT_DIR/.." && pwd)"
cd "$REPO_ROOT"

# ---- 加载环境变量 ----
for env_file in .env.local .env.deploy.local; do
    if [ -f "$env_file" ]; then
        set -a
        # shellcheck disable=SC1090
        . "$env_file"
        set +a
        echo "🔐 已加载: $env_file"
    fi
done

# ---- 配置 ----
WEB_DIR="${WEB_DIR:-../bloghub-admin}"
DIST_DIR="$WEB_DIR/dist"
COS_BUCKET="${COS_BUCKET:-bloghub-admin-1319567022}"
COS_REGION="${COS_REGION:-ap-guangzhou}"
CDN_DOMAIN="${CDN_DOMAIN:-admin.bloghub.thinkerhui.top}"
DELETE_REMOVED_FILES="${DELETE_REMOVED_FILES:-false}"

# ---- 横幅 ----
echo "╔═══════════════════════════════════════════════════════════╗"
echo "║             BLOGHUB Admin SPA CDN 部署                   ║"
echo "║           admin.bloghub.thinkerhui.top                    ║"
echo "╚═══════════════════════════════════════════════════════════╝"
echo ""

# ---- 检查 node ----
if ! command -v node >/dev/null 2>&1; then
    echo "❌ 未找到 node，请先安装 Node.js >= 18"
    exit 1
fi
NODE_MAJOR="$(node -v | sed 's/v//' | cut -d. -f1)"
if [ "$NODE_MAJOR" -lt 18 ]; then
    echo "❌ Node.js 版本过低: $(node -v)（需要 >= 18）"
    exit 1
fi

# ---- 1. 构建 ----
if [ "${SKIP_BUILD:-false}" != "true" ]; then
    echo "🏗️  构建 bloghub-admin..."
    cd "$WEB_DIR"
    if [ ! -d node_modules ]; then
        echo "📦 装依赖..."
        npm install
    fi
    npm run build
    cd "$REPO_ROOT"
fi

# ---- 2. 检查 dist ----
if [ ! -f "$DIST_DIR/index.html" ]; then
    echo "❌ 缺少 $DIST_DIR/index.html（构建未成功？）"
    exit 1
fi

# ---- 3. 上传 COS ----
echo "📤 上传 dist → cos://$COS_BUCKET/"
if command -v coscli >/dev/null 2>&1; then
    DELETE_FLAG=""
    [ "$DELETE_REMOVED_FILES" = "true" ] && DELETE_FLAG="--delete"
    coscli cp "$DIST_DIR/" "cos://$COS_BUCKET/" --recursive --force $DELETE_FLAG
    # SPA fallback: 让 /crawler 这种 deep link 也返回 index.html
    echo "📄 上传 SPA fallback (index.html → 200.html)..."
    coscli cp "$DIST_DIR/index.html" "cos://$COS_BUCKET/200.html" --force
elif [ -f "$SCRIPT_DIR/upload-cos.py" ] && [ -n "${TENCENTCLOUD_SECRET_ID:-}" ]; then
    python3 "$SCRIPT_DIR/upload-cos.py" \
        --dist "$DIST_DIR" \
        --bucket "$COS_BUCKET" \
        --region "$COS_REGION"
    # 200.html fallback
    python3 -c "
import os
os.environ.setdefault('TENCENTCLOUD_SECRET_ID', '${TENCENTCLOUD_SECRET_ID:-}')
os.environ.setdefault('TENCENTCLOUD_SECRET_KEY', '${TENCENTCLOUD_SECRET_KEY:-}')
" || true
else
    echo "❌ 未找到 coscli，也缺少 upload-cos.py + TENCENTCLOUD_SECRET_ID"
    exit 1
fi

# ---- 4. 刷新 CDN ----
echo "♻️  刷新 CDN 缓存: https://$CDN_DOMAIN/"
if command -v tccli >/dev/null 2>&1; then
    set +e
    tccli cdn PurgePathCache \
        --Paths "[\"https://$CDN_DOMAIN/\",\"https://$CDN_DOMAIN/assets/\"]" \
        --FlushType flush >/dev/null
    set -e
    if [ $? -ne 0 ]; then
        echo "⚠️  tccli CDN 刷新失败，可手动在控制台刷新"
    fi
elif [ -f "$SCRIPT_DIR/purge-tencent-cdn.py" ] && [ -n "${TENCENTCLOUD_SECRET_ID:-}" ]; then
    python3 "$SCRIPT_DIR/purge-tencent-cdn.py" \
        --domain "$CDN_DOMAIN" \
        --region "$COS_REGION" || echo "⚠️  CDN 刷新失败"
else
    echo "⚠️  未找到 tccli 也无 TC3 API 凭据，已跳过 CDN 缓存刷新"
fi

echo ""
echo "✅ BLOGHUB Admin SPA 部署完成"
echo "   COS: $COS_BUCKET ($COS_REGION)"
echo "   CDN: https://$CDN_DOMAIN/"
echo ""
echo "📝 后续：到腾讯云 CDN 控制台确认 SPA fallback（404 → 200.html）已配"
