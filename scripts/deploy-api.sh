#!/bin/bash
# BLOGHUB 后端 API 部署脚本
# 目标：广州服务器
# 用法：./scripts/deploy-api.sh [--skip-tests] [--skip-migrate]

set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
REPO_ROOT="$(cd "$SCRIPT_DIR/.." && pwd)"
cd "$REPO_ROOT"

# ---- 配置 ----
SERVER="${SERVER:-root@1.14.208.65}"        # 与 facultyhub 共用同一台
SSH_KEY="${SSH_KEY:-$HOME/.ssh/guangzhou.pem}"
DEPLOY_DIR="${DEPLOY_DIR:-/root/bloghub}"
API_DIR="${API_DIR:-api}"                    # /home/thinkerhui/workspace/bloghub/api
BRANCH="${BRANCH:-main}"
BACKUP_DIR="/var/backups/bloghub-api"
SERVICE_NAME="${SERVICE_NAME:-bloghub-api}"
HEALTH_URL="${HEALTH_URL:-http://localhost:8000/health}"
MAX_HEALTH_RETRIES=10

# 颜色输出
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m'

# ---- 解析参数 ----
SKIP_TESTS=false
SKIP_MIGRATE=false
for arg in "$@"; do
    case "$arg" in
        --skip-tests)   SKIP_TESTS=true ;;
        --skip-migrate) SKIP_MIGRATE=true ;;
        *) echo -e "${RED}未知参数: $arg${NC}"; exit 1 ;;
    esac
done

# ---- 横幅 ----
echo -e "${BLUE}"
cat << 'EOF'
╔═══════════════════════════════════════════════════════════╗
║                  BLOGHUB API 部署                       ║
║                广州服务器 · uvicorn                       ║
╚═══════════════════════════════════════════════════════════╝
EOF
echo -e "${NC}"

# ---- 1. 本地检查 ----
if [ -n "$(git status --porcelain 2>/dev/null)" ]; then
    echo -e "${YELLOW}⚠️  本地有未提交的更改：${NC}"
    git status --short
    read -r -p "是否继续部署? [y/N] " CONT
    if [[ ! "$CONT" =~ ^[Yy]$ ]]; then
        echo "已取消"
        exit 0
    fi
fi

if [ "$(git rev-parse --abbrev-ref HEAD)" != "$BRANCH" ]; then
    echo -e "${YELLOW}⚠️  当前分支不是 $BRANCH${NC}"
fi

# ---- 2. 推送代码 ----
echo -e "${BLUE}📤 推送代码到 origin/$BRANCH...${NC}"
git push origin "$BRANCH"

# ---- 3. 远程操作 ----
echo -e "${BLUE}🖥️  部署到 $SERVER:$DEPLOY_DIR${NC}"
ssh -i "$SSH_KEY" "$SERVER" bash -s -- "$DEPLOY_DIR" "$API_DIR" "$BRANCH" "$BACKUP_DIR" "$SERVICE_NAME" "$HEALTH_URL" "$MAX_HEALTH_RETRIES" "$SKIP_TESTS" "$SKIP_MIGRATE" << 'REMOTE_SCRIPT'
set -euo pipefail

DEPLOY_DIR="$1"; API_DIR="$2"; BRANCH="$3"
BACKUP_DIR="$4"; SERVICE_NAME="$5"; HEALTH_URL="$6"
MAX_HEALTH_RETRIES="$7"; SKIP_TESTS="$8"; SKIP_MIGRATE="$9"

cd "$DEPLOY_DIR"

# 3.1 备份当前版本
if [ -d "$API_DIR" ]; then
    TS=$(date +%Y%m%d_%H%M%S)
    mkdir -p "$BACKUP_DIR"
    tar -czf "$BACKUP_DIR/api_${TS}.tar.gz" "$API_DIR" 2>/dev/null || true
    echo "✅ 已备份到 $BACKUP_DIR/api_${TS}.tar.gz"
fi

# 3.2 拉最新代码
echo "📥 拉取最新代码..."
git fetch origin
git reset --hard "origin/$BRANCH"

# 3.3 安装依赖
echo "📦 安装 Python 依赖..."
cd "$API_DIR"
if command -v uv >/dev/null 2>&1; then
    uv sync
elif command -v poetry >/dev/null 2>&1; then
    poetry install --no-dev
else
    pip install -e .
fi

# 3.4 跑测试
if [ "$SKIP_TESTS" != "true" ]; then
    echo "🧪 跑测试..."
    if command -v uv >/dev/null 2>&1; then
        uv run pytest -q
    elif command -v poetry >/dev/null 2>&1; then
        poetry run pytest -q
    else
        pytest -q
    fi
fi

# 3.5 数据库迁移
if [ "$SKIP_MIGRATE" != "true" ]; then
    echo "🗄️ 跑数据库迁移..."
    if command -v uv >/dev/null 2>&1; then
        uv run alembic upgrade head
    elif command -v poetry >/dev/null 2>&1; then
        poetry run alembic upgrade head
    else
        alembic upgrade head
    fi
fi

# 3.6 重启服务
echo "🔄 重启 $SERVICE_NAME..."
if command -v pm2 >/dev/null 2>&1 && pm2 list | grep -q "$SERVICE_NAME"; then
    pm2 restart "$SERVICE_NAME"
elif systemctl list-unit-files | grep -q "$SERVICE_NAME.service"; then
    sudo systemctl restart "$SERVICE_NAME"
else
    # 兜底：直接 kill + 启动
    pkill -f "uvicorn.*bloghub_api" || true
    sleep 2
    cd "$DEPLOY_DIR"
    if command -v uv >/dev/null 2>&1; then
        nohup uv --directory "$API_DIR" run uvicorn bloghub_api.main:app \
            --host 127.0.0.1 --port 8000 --workers 2 \
            >> /var/log/bloghub-api.log 2>&1 &
    else
        nohup uvicorn bloghub_api.main:app \
            --host 127.0.0.1 --port 8000 --workers 2 \
            >> /var/log/bloghub-api.log 2>&1 &
    fi
    sleep 3
fi

# 3.7 健康检查
echo "🩺 健康检查: $HEALTH_URL"
SUCCESS=false
for i in $(seq 1 "$MAX_HEALTH_RETRIES"); do
    if curl -sf "$HEALTH_URL" >/dev/null; then
        echo "✅ 健康检查通过 (尝试 $i/$MAX_HEALTH_RETRIES)"
        SUCCESS=true
        break
    fi
    sleep 2
done

if [ "$SUCCESS" != "true" ]; then
    echo "❌ 健康检查失败，请检查日志: tail -100 /var/log/bloghub-api.log"
    exit 1
fi

echo "✅ API 部署完成"
REMOTE_SCRIPT

echo -e "${GREEN}✅ BLOGHUB API 部署完成${NC}"
echo "   服务: $SERVICE_NAME"
echo "   健康检查: $HEALTH_URL"
echo "   日志: /var/log/bloghub-api.log"
