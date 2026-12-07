"""SQLite storage for signed-in users and their sessions.

What is stored (and nothing more): the Google account id ("sub"), email, display name, profile picture URL,
when the account was created and last signed in, and hashed session tokens. Birth details, charts and AI
prompts are not stored. A user can delete everything about themselves with DELETE /api/v1/auth/account.
"""
from __future__ import annotations

import sqlite3
import threading
from contextlib import contextmanager
from datetime import datetime, timezone
from pathlib import Path

from app.settings import settings

_lock = threading.Lock()
_ready = False

SCHEMA = """
CREATE TABLE IF NOT EXISTS users (
    id              INTEGER PRIMARY KEY AUTOINCREMENT,
    google_sub      TEXT    NOT NULL UNIQUE,
    email           TEXT    NOT NULL,
    email_verified  INTEGER NOT NULL DEFAULT 0,
    name            TEXT    NOT NULL DEFAULT '',
    picture         TEXT    NOT NULL DEFAULT '',
    created_at      TEXT    NOT NULL,
    last_login_at   TEXT    NOT NULL,
    login_count     INTEGER NOT NULL DEFAULT 1
);
CREATE TABLE IF NOT EXISTS sessions (
    token_hash    TEXT    PRIMARY KEY,
    user_id       INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    created_at    TEXT    NOT NULL,
    expires_at    TEXT    NOT NULL,
    last_seen_at  TEXT    NOT NULL
);
CREATE INDEX IF NOT EXISTS sessions_user ON sessions(user_id);
CREATE TABLE IF NOT EXISTS ai_usage (
    user_id  INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    day      TEXT    NOT NULL,
    kind     TEXT    NOT NULL,
    count    INTEGER NOT NULL DEFAULT 0,
    PRIMARY KEY (user_id, day, kind)
);
CREATE TABLE IF NOT EXISTS entitlements (
    user_id        INTEGER PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
    premium_until  TEXT,
    chat_credits   INTEGER NOT NULL DEFAULT 0,
    match_credits  INTEGER NOT NULL DEFAULT 0,
    updated_at     TEXT    NOT NULL
);
CREATE TABLE IF NOT EXISTS payments (
    order_id    TEXT    PRIMARY KEY,
    user_id     INTEGER REFERENCES users(id) ON DELETE SET NULL,
    product     TEXT    NOT NULL,
    amount      INTEGER NOT NULL,
    status      TEXT    NOT NULL,
    payment_id  TEXT,
    created_at  TEXT    NOT NULL,
    paid_at     TEXT
);
"""


def now_iso() -> str:
    return datetime.now(timezone.utc).replace(microsecond=0).isoformat()


PG_SCHEMA = """
CREATE TABLE IF NOT EXISTS users (
    id              BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    google_sub      TEXT    NOT NULL UNIQUE,
    email           TEXT    NOT NULL,
    email_verified  INTEGER NOT NULL DEFAULT 0,
    name            TEXT    NOT NULL DEFAULT '',
    picture         TEXT    NOT NULL DEFAULT '',
    created_at      TEXT    NOT NULL,
    last_login_at   TEXT    NOT NULL,
    login_count     INTEGER NOT NULL DEFAULT 1
);
CREATE TABLE IF NOT EXISTS sessions (
    token_hash    TEXT    PRIMARY KEY,
    user_id       BIGINT  NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    created_at    TEXT    NOT NULL,
    expires_at    TEXT    NOT NULL,
    last_seen_at  TEXT    NOT NULL
);
CREATE INDEX IF NOT EXISTS sessions_user ON sessions(user_id);
CREATE TABLE IF NOT EXISTS ai_usage (
    user_id  BIGINT  NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    day      TEXT    NOT NULL,
    kind     TEXT    NOT NULL,
    count    INTEGER NOT NULL DEFAULT 0,
    PRIMARY KEY (user_id, day, kind)
);
CREATE TABLE IF NOT EXISTS entitlements (
    user_id        BIGINT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
    premium_until  TEXT,
    chat_credits   INTEGER NOT NULL DEFAULT 0,
    match_credits  INTEGER NOT NULL DEFAULT 0,
    updated_at     TEXT    NOT NULL
);
CREATE TABLE IF NOT EXISTS payments (
    order_id    TEXT    PRIMARY KEY,
    user_id     BIGINT REFERENCES users(id) ON DELETE SET NULL,
    product     TEXT    NOT NULL,
    amount      INTEGER NOT NULL,
    status      TEXT    NOT NULL,
    payment_id  TEXT,
    created_at  TEXT    NOT NULL,
    paid_at     TEXT
);
"""


class _PgConnection:
    """The few sqlite3 calls the app uses (execute(...).fetchone(), '?' placeholders) on a psycopg connection."""

    def __init__(self, conn):
        self._conn = conn

    def execute(self, sql: str, params: tuple = ()):
        return self._conn.execute(sql.replace("?", "%s"), params)


@contextmanager
def _connect_postgres():
    # Production: a hosted Postgres (DATABASE_URL), because free app hosts wipe their local disk on every restart.
    global _ready
    import psycopg
    from psycopg.rows import dict_row

    with psycopg.connect(settings.database_url, row_factory=dict_row, connect_timeout=15) as conn:
        if not _ready:
            with _lock:
                if not _ready:
                    conn.execute(PG_SCHEMA)
                    conn.commit()
                    _ready = True
        yield _PgConnection(conn)
        conn.commit()


@contextmanager
def connect():
    """One short-lived connection per call; writes are serialised by a lock (SQLite allows one writer)."""
    global _ready
    if settings.database_url:
        with _connect_postgres() as conn:
            yield conn
        return
    path = Path(settings.database_path)
    with _lock:
        if not _ready:
            path.parent.mkdir(parents=True, exist_ok=True)
        conn = sqlite3.connect(path, timeout=10)
        conn.row_factory = sqlite3.Row
        conn.execute("PRAGMA foreign_keys = ON")
        try:
            if not _ready:
                conn.execute("PRAGMA journal_mode = WAL")
                conn.executescript(SCHEMA)
                _ready = True
            yield conn
            conn.commit()
        finally:
            conn.close()
