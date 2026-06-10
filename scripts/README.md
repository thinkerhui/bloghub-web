# BLOGHUB 部署脚本

> 类比：`facultyhub/scripts/` 下的 `deploy-landing-cdn.sh` 与 `deploy.sh`

## 文件清单

| 文件 | 作用 | 运行位置 |
| --- | --- | --- |
| `deploy-web-cdn.sh` | 构建前端 → 上传 COS → 刷新 CDN | **本地**（开发机） |
| `deploy-api.sh` | 拉代码 → 装依赖 → 跑测试 → 迁移 DB → 重启 uvicorn | **本地**触发，远端执行 |
| `etl-sqlite-to-postgres.py` | 把 SQLite 里的内容数据增量同步到 Postgres | **广州服务器**（cron 触发） |
| `upload-cos.py` | COS XML API fallback（可选） | — |
| `purge-tencent-cdn.py` | 腾讯云 CDN 刷新 fallback（可选） | — |

> `upload-cos.py` 和 `purge-tencent-cdn.py` 可以从 `facultyhub/scripts/` 复制过来用，逻辑完全通用。

## 前置条件

### 本地（开发机）
- Node.js ≥ 18
- Python 3.11+（仅 fallback 路径用）
- 二选一：
  - **首选**：`coscli`（腾讯云官方 COS CLI）+ `tccli`（腾讯云 CLI）
  - **备选**：Python + `requests` + 腾讯云 API 密钥

### 环境变量（写在 `bloghub-web/.env.deploy.local`）

```bash
# 腾讯云（前端 CDN 用）
TENCENTCLOUD_SECRET_ID=AKIDxxxxxxxxxxxx
TENCENTCLOUD_SECRET_KEY=xxxxxxxxxxxxxxx
COS_BUCKET=bloghub-frontend-1319567022
COS_REGION=ap-guangzhou
CDN_DOMAIN=bloghub.thinkerhui.top

# 广州服务器（API 用）
SERVER=root@1.14.208.65
SSH_KEY=/home/thinkerhui/.ssh/guangzhou.pem
DEPLOY_DIR=/root/bloghub
```

## 部署流程

### 前端
```bash
cd bloghub-web
./scripts/deploy-web-cdn.sh
# 跳过构建（已手工 build 过）：SKIP_BUILD=true ./scripts/deploy-web-cdn.sh
```

### 后端
```bash
cd bloghub-web
./scripts/deploy-api.sh
# 跳过测试：./scripts/deploy-api.sh --skip-tests
# 跳过迁移：./scripts/deploy-api.sh --skip-migrate
```

### ETL（首次手动跑 + cron 自动）

广州服务器上：

```bash
# 首次：手工跑一次，确认能跑通
cd /root/bloghub
.venv/bin/python -m bloghub_api.etl_sqlite_to_postgres

# 加 cron
crontab -e
# 加一行：每 15 分钟跑一次
*/15 * * * * cd /root/bloghub && .venv/bin/python -m bloghub_api.etl_sqlite_to_postgres >> /var/log/bloghub-etl.log 2>&1
```

## 可选告警

ETL 失败时推钉钉：
```bash
# 在 .env.deploy.local 加
BLOGHUB_ETL_DINGTALK_URL=https://oapi.dingtalk.com/robot/send?access_token=xxxxx
```

## 部署目标

- 前端：腾讯云 CDN 静态资源
- 后端：广州服务器 `1.14.208.65`（与 facultyhub 共用）
- 域名：`bloghub.thinkerhui.top`
- 同域反代：`/api/*` → Nginx → `127.0.0.1:8000`
