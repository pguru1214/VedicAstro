"""Google sign-in for the web app.

Flow: the browser shows Google's own "Sign in with Google" button (Google Identity Services). Google returns a
signed ID token; the app posts it to /api/v1/auth/google. We verify it with Google's public keys (signature,
issuer, audience = our client ID, expiry), save or update the user, and return our own random session token.
Only the SHA-256 hash of a session token is stored, so a copy of the database cannot be used to sign in.
"""
from __future__ import annotations

import hashlib
import secrets
from datetime import datetime, timedelta, timezone

from app.db import connect, now_iso
from app.settings import settings


class AuthNotConfigured(Exception):
    pass


class InvalidGoogleToken(Exception):
    pass


def auth_enabled() -> bool:
    return bool(settings.google_client_id)


def _hash(token: str) -> str:
    return hashlib.sha256(token.encode()).hexdigest()


def _public(row) -> dict:
    return {"id": row["id"], "email": row["email"], "name": row["name"], "picture": row["picture"],
            "created_at": row["created_at"]}


def verify_google_credential(credential: str) -> dict:
    """Check a Google ID token and return its claims. Raises InvalidGoogleToken."""
    if not auth_enabled():
        raise AuthNotConfigured()
    from google.auth.transport import requests as google_requests
    from google.oauth2 import id_token

    try:
        claims = id_token.verify_oauth2_token(credential, google_requests.Request(), settings.google_client_id,
                                              clock_skew_in_seconds=10)
    except ValueError:  # bad signature, wrong audience/issuer, expired, malformed
        raise InvalidGoogleToken() from None
    if claims.get("iss") not in ("accounts.google.com", "https://accounts.google.com") or not claims.get("sub"):
        raise InvalidGoogleToken()
    if not claims.get("email") or not claims.get("email_verified"):
        raise InvalidGoogleToken()
    return claims


def sign_in(credential: str) -> dict:
    """Verify the Google token, create or update the user, and open a new session."""
    claims = verify_google_credential(credential)
    stamp = now_iso()
    with connect() as conn:
        conn.execute(
            """INSERT INTO users (google_sub, email, email_verified, name, picture, created_at, last_login_at)
               VALUES (?, ?, 1, ?, ?, ?, ?)
               ON CONFLICT(google_sub) DO UPDATE SET email = excluded.email, name = excluded.name,
                   picture = excluded.picture, last_login_at = excluded.last_login_at,
                   login_count = users.login_count + 1""",
            (claims["sub"], claims["email"], str(claims.get("name") or "")[:200], str(claims.get("picture") or "")[:500],
             stamp, stamp),
        )
        user = conn.execute("SELECT * FROM users WHERE google_sub = ?", (claims["sub"],)).fetchone()
        token = secrets.token_urlsafe(32)
        expires = (datetime.now(timezone.utc) + timedelta(days=settings.session_days)).replace(microsecond=0).isoformat()
        conn.execute("DELETE FROM sessions WHERE expires_at < ?", (stamp,))  # tidy up old sessions
        conn.execute("INSERT INTO sessions (token_hash, user_id, created_at, expires_at, last_seen_at) VALUES (?, ?, ?, ?, ?)",
                     (_hash(token), user["id"], stamp, expires, stamp))
    return {"token": token, "expires_at": expires, "user": _public(user)}


def user_for_token(token: str | None) -> dict | None:
    """The signed-in user for a session token, or None if it is missing, unknown or expired."""
    if not token:
        return None
    stamp = now_iso()
    with connect() as conn:
        row = conn.execute(
            """SELECT users.* FROM sessions JOIN users ON users.id = sessions.user_id
               WHERE sessions.token_hash = ? AND sessions.expires_at > ?""", (_hash(token), stamp)).fetchone()
        if row is None:
            return None
        conn.execute("UPDATE sessions SET last_seen_at = ? WHERE token_hash = ?", (stamp, _hash(token)))
        return _public(row)


def sign_out(token: str | None) -> None:
    if token:
        with connect() as conn:
            conn.execute("DELETE FROM sessions WHERE token_hash = ?", (_hash(token),))


def delete_account(token: str | None) -> bool:
    """Delete the signed-in user and all their sessions. Returns False if not signed in."""
    user = user_for_token(token)
    if user is None:
        return False
    with connect() as conn:
        conn.execute("DELETE FROM users WHERE id = ?", (user["id"],))  # sessions go with it (ON DELETE CASCADE)
    return True


def bearer_token(authorization: str | None) -> str | None:
    if authorization and authorization.lower().startswith("bearer "):
        return authorization[7:].strip() or None
    return None
