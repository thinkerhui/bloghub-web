#!/bin/bash
# BLOGHUB 前端 CDN 部署脚本
# 类比：facultyhub/scripts/deploy-landing-cdn.sh
# 用法：./scripts/deploy-web-cdn.sh [--skip-build]

set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
REPO_ROOT="$(cd "$SCRIPT_DIR/.." && pwd)"
cd "$REPO_ROOT"

# ---- 加载环境变量 ----
load_env_file() {
    local env_file="$1"
    if [ -f "$env_file" ]; then
        set -a
        # shellcheck disable=SC1090
        . "$env_file"
        set +a
        echo "🔐 已加载环境变量文件: $env_file"
    fi
}

load_env_file ".env.local"
load_env_file ".env.deploy.local"

TENCENTCLOUD_SECRET_ID="${TENCENTCLOUD_SECRET_ID:-${TENTENCLOUD_SECRET_ID:-}}"
TENCENTCLOUD_SECRET_KEY="${TENCENTCLOUD_SECRET_KEY:-${TENTENCLOUD_SECRET_KEY:-}}"
export TENCENTCLOUD_SECRET_ID TENCENTCLOUD_SECRET_KEY

# ---- 配置 ----
BUCKET="${COS_BUCKET:-bloghub-frontend-1319567022}"
REGION="${COS_REGION:-ap-guangzhou}"
CDN_DOMAIN="${CDN_DOMAIN:-bloghub.thinkerhui.top}"
WEB_DIR="${WEB_DIR:-.}"                      # bloghub-web 本身就是前端
DIST_DIR="$WEB_DIR/dist"
COS_TARGET="cos://$BUCKET/"
DELETE_REMOVED_FILES="${DELETE_REMOVED_FILES:-false}"

# SPA 路由别名：腾讯云 CDN/cos 对 SPA 的非根路径返回 index.html
# 路径越多越大，建议只列你实际用到的顶层路由 + 高频深链
SPA_ROUTE_ALIASES="${SPA_ROUTE_ALIASES:-\
explore \
explore/search \
me \
me/history \
me/favorites \
me/following \
me/settings \
me/feedback \
login \
register}"

# ---- 前置检查 ----
if [ "${SKIP_BUILD:-false}" != "true" ]; then
    if ! command -v node >/dev/null 2>&1; then
        echo "❌ 未找到 node，无法构建前端。请先安装 Node.js >= 18。"
        exit 1
    fi
    NODE_MAJOR="$(node -v | sed 's/v//' | cut -d. -f1)"
    if [ "$NODE_MAJOR" -lt 18 ]; then
        echo "❌ Node.js 版本过低: $(node -v)（需要 >= 18）。"
        echo "   可执行: nvm use 20 或 nvm use 22"
        exit 1
    fi
    echo "🏗️  构建 BLOGHUB 前端..."
    cd "$WEB_DIR"
    set +e
    npm run build
    BUILD_STATUS=$?
    set -e
    cd "$REPO_ROOT"
    if [ "$BUILD_STATUS" -ne 0 ]; then
        exit "$BUILD_STATUS"
    fi
fi

if [ ! -f "$DIST_DIR/index.html" ]; then
    echo "❌ 构建产物不完整，缺少 $DIST_DIR/index.html"
    exit 1
fi

# ---- 上传到 COS ----
echo "📤 上传到 COS: $COS_TARGET"
REQUESTS_AVAILABLE=false
if python3 -c 'import requests' >/dev/null 2>&1; then
    REQUESTS_AVAILABLE=true
fi

ALIAS_ARGS=()
if [ -n "$SPA_ROUTE_ALIASES" ]; then
    for route in $SPA_ROUTE_ALIASES; do
        ALIAS_ARGS+=(--index-alias "$route")
    done
fi

if command -v coscli >/dev/null 2>&1; then
    coscli sync "$DIST_DIR/" "$COS_TARGET" -r --delete
elif [ "$REQUESTS_AVAILABLE" = true ]; then
    if [ -z "${TENCENTCLOUD_SECRET_ID:-}" ] || [ -z "${TENCENTCLOUD_SECRET_KEY:-}" ]; then
        echo "❌ 未找到 coscli，且 COS XML API fallback 需要 TENCENTCLOUD_SECRET_ID / TENCENTCLOUD_SECRET_KEY。"
        exit 1
    fi
    DELETE_FLAG=""
    if [ "$DELETE_REMOVED_FILES" = "true" ]; then
        DELETE_FLAG="--delete"
    fi
    python3 "$SCRIPT_DIR/upload-cos.py" \
        --dist "$DIST_DIR" \
        --bucket "$BUCKET" \
        --region "$REGION" \
        --retries "${COS_UPLOAD_RETRIES:-4}" \
        --retry-delay "${COS_UPLOAD_RETRY_DELAY:-5}" \
        --connect-timeout "${COS_UPLOAD_CONNECT_TIMEOUT:-15}" \
        --write-timeout "${COS_UPLOAD_WRITE_TIMEOUT:-60}" \
        --speed-time "${COS_UPLOAD_SPEED_TIME:-30}" \
        --speed-limit "${COS_UPLOAD_SPEED_LIMIT:-1024}" \
        "${ALIAS_ARGS[@]}" \
        $DELETE_FLAG
else
    echo "❌ 未找到 COS 上传工具。请安装 coscli，或安装 Python requests: pip install --user requests"
    exit 1
fi

# ---- 同步 SPA 路由别名 ----
if [ "${#ALIAS_ARGS[@]}" -gt 0 ] && command -v coscli >/dev/null 2>&1; then
    if [ "$REQUESTS_AVAILABLE" != true ] || [ -z "${TENCENTCLOUD_SECRET_ID:-}" ] || [ -z "${TENCENTCLOUD_SECRET_KEY:-}" ]; then
        echo "❌ coscli 已同步 dist，但 SPA 别名需要 Python requests 和腾讯云密钥。"
        exit 1
    fi
    echo "📄 同步 SPA 路由别名..."
    python3 "$SCRIPT_DIR/upload-cos.py" \
        --dist "$DIST_DIR" \
        --bucket "$BUCKET" \
        --region "$REGION" \
        --retries "${COS_UPLOAD_RETRIES:-4}" \
        --retry-delay "${COS_UPLOAD_RETRY_DELAY:-5}" \
        --connect-timeout "${COS_UPLOAD_CONNECT_TIMEOUT:-15}" \
        --write-timeout "${COS_UPLOAD_WRITE_TIMEOUT:-60}" \
        --speed-time "${COS_UPLOAD_SPEED_TIME:-30}" \
        --speed-limit "${COS_UPLOAD_SPEED_LIMIT:-1024}" \
        --aliases-only \
        "${ALIAS_ARGS[@]}"
fi

# ---- 刷新 CDN 缓存 ----
if command -v tccli >/dev/null 2>&1; then
    echo "♻️  刷新 CDN 目录缓存: https://$CDN_DOMAIN/"
    export TENCENTCLOUD_REGION="${TENCENTCLOUD_REGION:-$REGION}"
    set +e
    tccli cdn PurgePathCache \
        --Paths "[\"https://$CDN_DOMAIN/\"]" \
        --FlushType flush >/dev/null
    TC_STATUS=$?
    set -e
    if [ "$TC_STATUS" -ne 0 ]; then
        echo "⚠️  CDN 缓存刷新失败，请确认 tccli 凭据或在控制台手动刷新目录。"
    fi
else
    if [ "$REQUESTS_AVAILABLE" = true ] && [ -n "${TENCENTCLOUD_SECRET_ID:-}" ] && [ -n "${TENCENTCLOUD_SECRET_KEY:-}" ]; then
        echo "♻️  使用 TC3 API 刷新 CDN 目录缓存: https://$CDN_DOMAIN/"
        set +e
        python3 "$SCRIPT_DIR/purge-tencent-cdn.py" \
            --domain "$CDN_DOMAIN" \
            --region "${TENCENTCLOUD_REGION:-$REGION}"
        TC_STATUS=$?
        set -e
        if [ "$TC_STATUS" -ne 0 ]; then
            echo "⚠️  CDN 缓存刷新失败，请在控制台手动刷新目录。"
        fi
    else
        echo "⚠️  未找到 tccli，也缺少 TC3 API fallback 所需依赖或密钥，已跳过 CDN 缓存刷新。"
        echo "   可手动刷新目录: https://$CDN_DOMAIN/"
    fi
fi

echo "✅ BLOGHUB 前端 CDN 部署完成"
echo "   COS: $BUCKET ($REGION)"
echo "   CDN: https://$CDN_DOMAIN/"
