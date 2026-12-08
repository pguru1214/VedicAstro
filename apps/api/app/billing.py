"""Payments with Razorpay (UPI, cards, wallets, net banking) and what each purchase unlocks.

Flow: the app asks for an order (the price comes from PRODUCTS here, never from the app), Razorpay Checkout
takes the payment, and the app sends back Razorpay's signed result. The server checks the signature with the
key secret and asks Razorpay that the order is really paid before unlocking anything. A webhook does the same
if the browser closes before that. Each order unlocks once (idempotent).

Stored per user: Premium end date and prepaid credits. Payment rows keep order id, product, amount, status and
time (needed for accounts and refunds); they stay if the user deletes the account, without the user link.
"""
from __future__ import annotations

import base64
import hashlib
import hmac
import json
import http.client
import threading
from datetime import datetime, timedelta, timezone

from app.db import connect, now_iso
from app.settings import settings

# Prices in paise (₹1 = 100 paise). Change here; the app reads them from /billing/config.
PRODUCTS: dict[str, dict] = {
    "premium_month": {"amount": 12900, "premium_days": 30},
    "premium_year": {"amount": 89900, "premium_days": 365},
    "match_report": {"amount": 14900, "match_credits": 1},
    "chat_pack": {"amount": 4900, "chat_credits": 20},
}


class BillingNotConfigured(Exception):
    pass


class BillingError(Exception):
    pass


def billing_enabled() -> bool:
    return bool(settings.razorpay_key_id and settings.razorpay_key_secret)


# ---------- entitlements ----------
def entitlements(user_id: int) -> dict:
    with connect() as conn:
        row = conn.execute("SELECT premium_until, chat_credits, match_credits FROM entitlements WHERE user_id = ?",
                           (user_id,)).fetchone()
    until = row["premium_until"] if row else None
    premium = bool(until and until > now_iso())
    return {"premium": premium, "premium_until": until if premium else None,
            "chat_credits": int(row["chat_credits"]) if row else 0,
            "match_credits": int(row["match_credits"]) if row else 0}


def is_premium(user_id: int) -> bool:
    return entitlements(user_id)["premium"]


def _ensure_row(conn, user_id: int) -> None:
    conn.execute("""INSERT INTO entitlements (user_id, premium_until, chat_credits, match_credits, updated_at)
                    VALUES (?, NULL, 0, 0, ?) ON CONFLICT(user_id) DO NOTHING""", (user_id, now_iso()))


def use_credit(user_id: int, kind: str) -> bool:
    """Spend one prepaid credit ('chat' or 'match'); False when there is none."""
    column = "chat_credits" if kind == "chat" else "match_credits"
    with connect() as conn:
        cursor = conn.execute(f"UPDATE entitlements SET {column} = {column} - 1, updated_at = ? WHERE user_id = ? AND {column} > 0",
                              (now_iso(), user_id))
        return cursor.rowcount == 1


def return_credit(user_id: int, kind: str) -> None:
    column = "chat_credits" if kind == "chat" else "match_credits"
    with connect() as conn:
        conn.execute(f"UPDATE entitlements SET {column} = {column} + 1, updated_at = ? WHERE user_id = ?", (now_iso(), user_id))


def _grant(conn, user_id: int, product: str) -> None:
    item = PRODUCTS[product]
    _ensure_row(conn, user_id)
    if item.get("premium_days"):
        row = conn.execute("SELECT premium_until FROM entitlements WHERE user_id = ?", (user_id,)).fetchone()
        now = datetime.now(timezone.utc).replace(microsecond=0)
        current = row["premium_until"] if row and row["premium_until"] else None
        start = max(now, datetime.fromisoformat(current)) if current else now  # renewals extend, never cut short
        until = (start + timedelta(days=item["premium_days"])).isoformat()
        conn.execute("UPDATE entitlements SET premium_until = ?, updated_at = ? WHERE user_id = ?", (until, now_iso(), user_id))
    if item.get("chat_credits"):
        conn.execute("UPDATE entitlements SET chat_credits = chat_credits + ?, updated_at = ? WHERE user_id = ?",
                     (item["chat_credits"], now_iso(), user_id))
    if item.get("match_credits"):
        conn.execute("UPDATE entitlements SET match_credits = match_credits + ?, updated_at = ? WHERE user_id = ?",
                     (item["match_credits"], now_iso(), user_id))


# ---------- Razorpay ----------
# One kept-open HTTPS connection: a fresh secure connection costs about half a second on every call.
_conn: http.client.HTTPSConnection | None = None
_conn_lock = threading.Lock()


def _send(method: str, path: str, body: bytes | None, headers: dict) -> tuple[int, bytes]:
    global _conn
    with _conn_lock:
        for attempt in (1, 2):  # the kept connection may have been closed by Razorpay; then open a new one once
            if _conn is None:
                _conn = http.client.HTTPSConnection("api.razorpay.com", timeout=20)
            try:
                _conn.request(method, f"/v1{path}", body=body, headers=headers)
                response = _conn.getresponse()
                return response.status, response.read()
            except (http.client.HTTPException, OSError):
                _conn.close()
                _conn = None
                if attempt == 2:
                    raise
    raise OSError("unreachable")


def _razorpay(method: str, path: str, body: dict | None = None) -> dict:
    token = base64.b64encode(f"{settings.razorpay_key_id}:{settings.razorpay_key_secret}".encode()).decode()
    headers = {"Authorization": f"Basic {token}", "Content-Type": "application/json", "Connection": "keep-alive"}
    try:
        status, raw = _send(method, path, json.dumps(body).encode() if body is not None else None, headers)
    except (http.client.HTTPException, OSError):
        raise BillingError() from None
    if status >= 400:
        try:  # Razorpay's own reason (e.g. "Authentication failed"); no payment details are logged
            reason = json.loads(raw.decode()).get("error", {}).get("description", "")
        except Exception:
            reason = ""
        print(f"Razorpay returned HTTP {status} for {method} {path.split('/')[1].split('?')[0]}: {reason}", flush=True)
        raise BillingError()
    return json.loads(raw.decode())


def warm_up() -> None:
    """Open the Razorpay connection ahead of a purchase (called when the Premium page loads)."""
    if billing_enabled():
        try:
            _razorpay("GET", "/orders?count=1")
        except BillingError:
            pass


def create_order(user_id: int, product: str) -> dict:
    if not billing_enabled():
        raise BillingNotConfigured()
    if product not in PRODUCTS:
        raise BillingError()
    amount = PRODUCTS[product]["amount"]
    order = _razorpay("POST", "/orders", {"amount": amount, "currency": "INR",
                                          "receipt": f"u{user_id}-{product}-{int(datetime.now().timestamp())}"[:40],
                                          "notes": {"product": product, "user": str(user_id)}})
    with connect() as conn:
        conn.execute("""INSERT INTO payments (order_id, user_id, product, amount, status, payment_id, created_at, paid_at)
                        VALUES (?, ?, ?, ?, 'created', NULL, ?, NULL)""", (order["id"], user_id, product, amount, now_iso()))
    return {"order_id": order["id"], "amount": amount, "currency": "INR", "key_id": settings.razorpay_key_id, "product": product}


def _settle(order_id: str, payment_id: str | None) -> bool:
    """Mark the order paid and unlock its product once. True if this call unlocked it (or it already was)."""
    with connect() as conn:
        row = conn.execute("SELECT user_id, product, amount, status FROM payments WHERE order_id = ?", (order_id,)).fetchone()
        if row is None:
            return False
        if row["status"] == "paid":
            return True
        cursor = conn.execute("UPDATE payments SET status = 'paid', payment_id = ?, paid_at = ? WHERE order_id = ? AND status = 'created'",
                              (payment_id, now_iso(), order_id))
        if cursor.rowcount == 1 and row["user_id"] is not None:
            _grant(conn, int(row["user_id"]), row["product"])
    return True


def verify_checkout(user_id: int, order_id: str, payment_id: str, signature: str) -> dict:
    """Check Razorpay Checkout's signed result, confirm the order is paid in full, then unlock."""
    if not billing_enabled():
        raise BillingNotConfigured()
    expected = hmac.new(settings.razorpay_key_secret.encode(), f"{order_id}|{payment_id}".encode(), hashlib.sha256).hexdigest()
    if not hmac.compare_digest(expected, signature):
        raise BillingError()
    with connect() as conn:
        row = conn.execute("SELECT user_id, amount FROM payments WHERE order_id = ?", (order_id,)).fetchone()
    if row is None or row["user_id"] != user_id:
        raise BillingError()
    order = _razorpay("GET", f"/orders/{order_id}")
    if order.get("status") != "paid" or int(order.get("amount_paid", 0)) < int(row["amount"]):
        # Paid but not yet captured: the webhook unlocks it when Razorpay confirms.
        return {"settled": False, **entitlements(user_id)}
    _settle(order_id, payment_id)
    return {"settled": True, **entitlements(user_id)}


def handle_webhook(raw_body: bytes, signature: str) -> bool:
    """Razorpay webhook (order.paid / payment.captured), signed with the webhook secret."""
    if not settings.razorpay_webhook_secret:
        return False
    expected = hmac.new(settings.razorpay_webhook_secret.encode(), raw_body, hashlib.sha256).hexdigest()
    if not hmac.compare_digest(expected, signature or ""):
        return False
    event = json.loads(raw_body.decode())
    payload = event.get("payload", {})
    payment = (payload.get("payment") or {}).get("entity") or {}
    order = (payload.get("order") or {}).get("entity") or {}
    order_id = order.get("id") or payment.get("order_id")
    if event.get("event") in ("order.paid", "payment.captured") and order_id:
        with connect() as conn:
            row = conn.execute("SELECT amount FROM payments WHERE order_id = ?", (order_id,)).fetchone()
        paid = int(order.get("amount_paid") or payment.get("amount") or 0)
        if row is not None and paid >= int(row["amount"]):
            _settle(order_id, payment.get("id"))
    return True


def public_products() -> list[dict]:
    return [{"id": key, "amount": item["amount"], "premium_days": item.get("premium_days"),
             "chat_credits": item.get("chat_credits"), "match_credits": item.get("match_credits")}
            for key, item in PRODUCTS.items()]
