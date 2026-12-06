"""Daily AI limits per signed-in user (AI readings and chat questions are counted separately).

Only a counter per user, day and kind is stored. A request is counted before the AI call and refunded if
the call fails, so a busy AI service never uses up someone's daily allowance. Days follow India time.
"""
from __future__ import annotations

from dataclasses import dataclass
from datetime import datetime

import pytz

from app.db import connect
from app.settings import settings

_IST = pytz.timezone("Asia/Kolkata")


def today() -> str:
    return datetime.now(_IST).date().isoformat()


def limit_for(kind: str) -> int:
    return settings.ai_daily_chat_limit if kind == "chat" else settings.ai_daily_reading_limit


def is_unlimited(email: str) -> bool:
    return email.strip().lower() in {e.strip().lower() for e in settings.ai_unlimited_emails}


@dataclass
class Grant:
    user_id: int | None
    kind: str
    day: str
    used: int
    limit: int | None  # None = no limit (exempt account, or sign-in not configured)

    def info(self) -> dict:
        left = None if self.limit is None else max(0, self.limit - self.used)
        return {"kind": self.kind, "used": self.used, "limit": self.limit, "left": left}


def reserve(user_id: int, kind: str) -> Grant | None:
    """Count one use if the user is under today's limit; None when the limit is reached."""
    day, limit = today(), limit_for(kind)
    with connect() as conn:
        cursor = conn.execute(
            """INSERT INTO ai_usage (user_id, day, kind, count) VALUES (?, ?, ?, 1)
               ON CONFLICT(user_id, day, kind) DO UPDATE SET count = ai_usage.count + 1
               WHERE ai_usage.count < ?""",
            (user_id, day, kind, limit))
        if cursor.rowcount == 0:
            return None
        row = conn.execute("SELECT count FROM ai_usage WHERE user_id = ? AND day = ? AND kind = ?",
                           (user_id, day, kind)).fetchone()
    return Grant(user_id, kind, day, int(row["count"]), limit)


def refund(grant: Grant) -> None:
    if grant.user_id is None or grant.limit is None:
        return
    with connect() as conn:
        conn.execute("UPDATE ai_usage SET count = count - 1 WHERE user_id = ? AND day = ? AND kind = ? AND count > 0",
                     (grant.user_id, grant.day, grant.kind))


def usage(user_id: int, email: str) -> dict:
    """Today's use for each kind, for the app to show how many are left."""
    day = today()
    with connect() as conn:
        rows = conn.execute("SELECT kind, count FROM ai_usage WHERE user_id = ? AND day = ?", (user_id, day)).fetchall()
    used = {row["kind"]: int(row["count"]) for row in rows}
    unlimited = is_unlimited(email)
    return {kind: Grant(user_id, kind, day, used.get(kind, 0), None if unlimited else limit_for(kind)).info()
            for kind in ("reading", "chat")}
