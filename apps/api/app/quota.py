"""Daily AI limits per signed-in user (AI readings and chat questions are counted separately).

Only a counter per user, day and kind is stored. A request is counted before the AI call and refunded if
the call fails, so a busy AI service never uses up someone's daily allowance. Days follow India time.

Plans: Free and Premium have different daily limits. When the free chat questions are used up, a bought
question pack is used. The AI couple report needs Premium or a bought report. Until payments are set up
(no Razorpay keys), everyone keeps the earlier free allowance and the couple report stays free.
"""
from __future__ import annotations

from dataclasses import dataclass
from datetime import datetime

import pytz

from app.billing import billing_enabled, entitlements, return_credit, use_credit
from app.db import connect
from app.settings import settings

_IST = pytz.timezone("Asia/Kolkata")
_PRELAUNCH_FREE_READINGS = 3


def today() -> str:
    return datetime.now(_IST).date().isoformat()


def limit_for(kind: str, premium: bool = False) -> int:
    if premium:
        return settings.premium_daily_chat_limit if kind == "chat" else settings.premium_daily_reading_limit
    if kind == "chat":
        return settings.ai_daily_chat_limit
    if billing_enabled():
        return settings.ai_daily_reading_limit
    return max(settings.ai_daily_reading_limit, _PRELAUNCH_FREE_READINGS)


def is_unlimited(email: str) -> bool:
    return email.strip().lower() in {e.strip().lower() for e in settings.ai_unlimited_emails}


@dataclass
class Grant:
    user_id: int | None
    kind: str
    day: str
    used: int
    limit: int | None  # None = no limit (exempt account, or sign-in not configured)
    credit: str | None = None  # "chat" / "match" when a bought credit paid for this use
    premium: bool = False
    credits: int = 0  # bought chat questions still left (used after the daily ones)

    def info(self) -> dict:
        left = None if self.limit is None else max(0, self.limit - self.used) + self.credits
        return {"kind": self.kind, "used": self.used, "limit": self.limit, "left": left, "credits": self.credits,
                "premium": self.premium, "paid_with_credit": self.credit is not None}


class NeedsPremium(Exception):
    """The AI couple report: Premium or a bought report is needed."""


def _count(user_id: int, kind: str, limit: int) -> int | None:
    day = today()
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
    return int(row["count"])


def _used_today(user_id: int, kind: str) -> int:
    with connect() as conn:
        row = conn.execute("SELECT count FROM ai_usage WHERE user_id = ? AND day = ? AND kind = ?",
                           (user_id, today(), kind)).fetchone()
    return int(row["count"]) if row else 0


def reserve(user_id: int, kind: str) -> Grant | None:
    """Count one use if allowed. kind: 'reading', 'chat' or 'match'. None when today's limit is reached.
    Raises NeedsPremium for the couple report on the free plan without a bought report."""
    plan = entitlements(user_id)
    premium = plan["premium"]
    if kind == "match":
        if billing_enabled() and not premium:
            if use_credit(user_id, "match"):
                # Paid by the bought report: today's reading count is shown unchanged.
                return Grant(user_id, "reading", today(), _used_today(user_id, "reading"), limit_for("reading"), credit="match")
            raise NeedsPremium()
        kind = "reading"
    limit = limit_for(kind, premium)
    used = _count(user_id, kind, limit)
    credits = plan["chat_credits"] if kind == "chat" else 0
    if used is not None:
        return Grant(user_id, kind, today(), used, limit, premium=premium, credits=credits)
    if kind == "chat" and use_credit(user_id, "chat"):
        return Grant(user_id, kind, today(), limit, limit, credit="chat", premium=premium, credits=credits - 1)
    return None


def refund(grant: Grant) -> None:
    if grant.user_id is None:
        return
    if grant.credit:
        return_credit(grant.user_id, grant.credit)
        return
    if grant.limit is None:
        return
    with connect() as conn:
        conn.execute("UPDATE ai_usage SET count = count - 1 WHERE user_id = ? AND day = ? AND kind = ? AND count > 0",
                     (grant.user_id, grant.day, grant.kind))


def usage(user_id: int, email: str) -> dict:
    """Today's use for each kind, plus the plan, for the app to show what is left."""
    day = today()
    with connect() as conn:
        rows = conn.execute("SELECT kind, count FROM ai_usage WHERE user_id = ? AND day = ?", (user_id, day)).fetchall()
    used = {row["kind"]: int(row["count"]) for row in rows}
    unlimited = is_unlimited(email)
    plan = entitlements(user_id)
    result = {kind: Grant(user_id, kind, day, used.get(kind, 0),
                          None if unlimited else limit_for(kind, plan["premium"]), premium=plan["premium"],
                          credits=plan["chat_credits"] if kind == "chat" else 0).info()
              for kind in ("reading", "chat")}
    result["plan"] = {**plan, "unlimited": unlimited, "billing": billing_enabled(),
                      "match_report": unlimited or plan["premium"] or plan["match_credits"] > 0 or not billing_enabled()}
    return result
