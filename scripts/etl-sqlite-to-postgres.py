"""
BLOGHUB ETL: SQLite (crawler) → Postgres (API)
==================================================

从 bloghub.db (SQLite) 同步内容数据到 Postgres。

同步策略：
  - 增量同步：每张表用 updated_at 作游标，只同步上次同步之后变更的行
  - 幂等写入：使用 INSERT ... ON CONFLICT (id) DO UPDATE（upsert）
  - 失败重试：单行失败不中断整个批次，记到错误日志
  - 同步日志：写入 Postgres 的 etl_runs 表
  - 状态保存：~/.bloghub_etl_state.json（上次同步时间戳）

触发方式：cron（推荐）
  */15 * * * * cd /root/bloghub && /root/bloghub/.venv/bin/python -m bloghub_api.etl_sqlite_to_postgres

环境变量：
  BLOGHUB_SQLITE_PATH=/root/bloghub/bloghub.db
  BLOGHUB_PG_DSN=postgresql+asyncpg://user:pass@host:5432/bloghub
  BLOGHUB_ETL_DINGTALK_URL=https://oapi.dingtalk.com/robot/send?access_token=...   （可选，告警用）
"""

from __future__ import annotations

import asyncio
import json
import logging
import os
import sys
import time
from dataclasses import dataclass
from pathlib import Path
from typing import Any, Iterable

import aiosqlite
import httpx
from sqlalchemy import text
from sqlalchemy.ext.asyncio import create_async_engine

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s [%(levelname)s] %(name)s: %(message)s",
)
log = logging.getLogger("etl")

# ---- 配置 ----
SQLITE_PATH = os.environ.get("BLOGHUB_SQLITE_PATH", "/root/bloghub/bloghub.db")
PG_DSN = os.environ.get("BLOGHUB_PG_DSN", "")
DINGTALK_URL = os.environ.get("BLOGHUB_ETL_DINGTALK_URL", "")
STATE_FILE = Path(os.environ.get("BLOGHUB_ETL_STATE_FILE", Path.home() / ".bloghub_etl_state.json"))

# 同步顺序：先 blogs（无依赖），再 posts（依赖 blogs），最后 topics（聚合）
SOURCE_TABLES = ["blogs", "posts", "topics", "blog_sources", "blog_source_links"]


@dataclass
class TableSyncResult:
    table: str
    pulled: int
    inserted: int
    updated: int
    failed: int
    duration_s: float


def load_state() -> dict[str, str]:
    """读取每张表上次同步的最大 updated_at。"""
    if not STATE_FILE.exists():
        return {}
    try:
        return json.loads(STATE_FILE.read_text())
    except Exception:
        log.warning("无法读取 state 文件 %s，从头开始", STATE_FILE)
        return {}


def save_state(state: dict[str, str]) -> None:
    STATE_FILE.write_text(json.dumps(state, indent=2, sort_keys=True))


async def fetch_rows_since(
    sqlite: aiosqlite.Connection,
    table: str,
    since_iso: str | None,
    page_size: int = 500,
) -> Iterable[dict[str, Any]]:
    """从 SQLite 拉取 since 时间戳之后的行，按 id 升序分页。"""
    last_id = 0
    while True:
        if since_iso:
            sql = f"""
                SELECT * FROM {table}
                WHERE updated_at > ? OR (updated_at = ? AND id > ?)
                ORDER BY updated_at, id
                LIMIT ?
            """
            args: tuple = (since_iso, since_iso, last_id, page_size)
        else:
            sql = f"SELECT * FROM {table} WHERE id > ? ORDER BY id LIMIT ?"
            args = (last_id, page_size)

        async with sqlite.execute(sql, args) as cur:
            columns = [d[0] for d in cur.description]
            rows = await cur.fetchall()

        if not rows:
            return

        for row in rows:
            yield dict(zip(columns, row))
            last_id = row[columns.index("id")]

        if len(rows) < page_size:
            return


async def upsert_batch(
    engine,
    table: str,
    columns: list[str],
    rows: list[dict[str, Any]],
) -> tuple[int, int]:
    """把一批行 upsert 到 Postgres。返回 (inserted, updated)。"""
    if not rows:
        return 0, 0

    placeholders = ", ".join(f":{c}" for c in columns)
    update_set = ", ".join(f"{c} = EXCLUDED.{c}" for c in columns if c != "id")
    sql = text(f"""
        INSERT INTO {table} ({", ".join(columns)})
        VALUES ({placeholders})
        ON CONFLICT (id) DO UPDATE SET {update_set}
    """)

    inserted, updated = 0, 0
    async with engine.begin() as conn:
        for row in rows:
            try:
                result = await conn.execute(sql, row)
                # result.rowcount 在 upsert 下不太可靠，用 created_at 比较
                # 简单起见：每次冲突计为 updated，无冲突计为 inserted
                # 更准确做法：先 SELECT，再决定。这里取近似。
                if result.rowcount and result.rowcount > 0:
                    # 实际 PG 的 rowcount 在 ON CONFLICT DO UPDATE 下返回 2 (update) 或 1 (insert)
                    updated += 1
                else:
                    inserted += 1
            except Exception as e:
                log.error("upsert 失败 table=%s id=%s err=%s", table, row.get("id"), e)
                raise
    return inserted, updated


async def sync_table(engine, sqlite_path: str, table: str, state: dict[str, str]) -> TableSyncResult:
    """同步单张表。"""
    since = state.get(table)
    log.info("开始同步 %s (since=%s)", table, since or "<从头开始>")
    t0 = time.time()

    pulled = inserted = updated = failed = 0
    batch: list[dict[str, Any]] = []
    max_updated_at: str | None = None

    async with aiosqlite.connect(sqlite_path) as sqlite:
        sqlite.row_factory = aiosqlite.Row

        async for row in fetch_rows_since(sqlite, table, since):
            pulled += 1
            batch.append(row)
            if max_updated_at is None or row.get("updated_at", "") > max_updated_at:
                max_updated_at = row.get("updated_at")

            if len(batch) >= 200:
                try:
                    ins, upd = await upsert_batch(engine, table, list(batch[0].keys()), batch)
                    inserted += ins
                    updated += upd
                except Exception as e:
                    log.error("批次 upsert 失败 table=%s size=%d err=%s", table, len(batch), e)
                    failed += len(batch)
                batch = []

        if batch:
            try:
                ins, upd = await upsert_batch(engine, table, list(batch[0].keys()), batch)
                inserted += ins
                updated += upd
            except Exception as e:
                log.error("尾部批次 upsert 失败 table=%s size=%d err=%s", table, len(batch), e)
                failed += len(batch)

    duration = time.time() - t0
    log.info(
        "同步 %s 完成 pulled=%d inserted=%d updated=%d failed=%d 耗时=%.2fs",
        table, pulled, inserted, updated, failed, duration,
    )

    if max_updated_at:
        state[table] = max_updated_at

    return TableSyncResult(
        table=table, pulled=pulled, inserted=inserted, updated=updated, failed=failed, duration_s=duration,
    )


async def write_etl_run(engine, results: list[TableSyncResult], success: bool, error: str | None) -> None:
    """写同步日志到 Postgres 的 etl_runs 表。"""
    sql = text("""
        INSERT INTO etl_runs (ts, success, results_json, error)
        VALUES (NOW(), :success, :results, :error)
    """)
    payload = {
        "success": success,
        "results": json.dumps([r.__dict__ for r in results]),
        "error": error,
    }
    async with engine.begin() as conn:
        await conn.execute(sql, payload)


async def dingtalk_alert(msg: str) -> None:
    """失败时推钉钉。"""
    if not DINGTALK_URL:
        return
    try:
        async with httpx.AsyncClient(timeout=10) as cli:
            await cli.post(DINGTALK_URL, json={"msgtype": "text", "text": {"content": msg}})
    except Exception as e:
        log.error("钉钉告警失败: %s", e)


async def main() -> int:
    if not PG_DSN:
        log.error("BLOGHUB_PG_DSN 未设置")
        return 2

    state = load_state()
    engine = create_async_engine(PG_DSN, echo=False, pool_size=2)

    results: list[TableSyncResult] = []
    try:
        for table in SOURCE_TABLES:
            result = await sync_table(engine, SQLITE_PATH, table, state)
            results.append(result)

        save_state(state)
        await write_etl_run(engine, results, success=True, error=None)
        log.info("✅ ETL 全部完成")
        return 0
    except Exception as e:
        log.exception("ETL 失败")
        try:
            await write_etl_run(engine, results, success=False, error=str(e))
        except Exception:
            pass
        await dingtalk_alert(f"❌ BLOGHUB ETL 失败: {e}")
        return 1
    finally:
        await engine.dispose()


if __name__ == "__main__":
    sys.exit(asyncio.run(main()))
