from pathlib import Path

from pydantic_settings import BaseSettings, SettingsConfigDict

API_DIR = Path(__file__).resolve().parents[1]


class Settings(BaseSettings):
    app_env: str = "development"
    app_name: str = "Vedic Jyotish API"
    web_origins: list[str] = [
        "http://localhost:8081",
        "http://localhost:19006",
        "http://127.0.0.1:8081",
    ]
    # Optional AI readings. Keys stay on the server and are never sent to the app.
    # LLM_PROVIDER is the primary provider ("anthropic" or "gemini"); the other one, if its key is set, is the fallback.
    llm_provider: str = "anthropic"
    anthropic_api_key: str = ""
    anthropic_model: str = "claude-haiku-5-5"
    anthropic_translate_model: str = ""  # empty = same as ANTHROPIC_MODEL
    gemini_api_key: str = ""
    gemini_model: str = "gemini-flash-lite-latest"

    # Google sign-in (web). The client ID is public (it is sent to the browser); no client secret is needed.
    google_client_id: str = ""
    # Daily AI allowance per signed-in user (India time). Emails listed in AI_UNLIMITED_EMAILS (a JSON list) are exempt.
    # Free plan; until payments are set up (Razorpay keys) free users keep at least 3 readings a day.
    ai_daily_reading_limit: int = 1
    ai_daily_chat_limit: int = 3
    # Premium: generous, but still capped so one account cannot run up the AI bill.
    premium_daily_reading_limit: int = 10
    premium_daily_chat_limit: int = 30
    # Payments (Razorpay). Keys live only in apps/api/.env and the host's environment, never in the app or the repo.
    razorpay_key_id: str = ""
    razorpay_key_secret: str = ""
    razorpay_webhook_secret: str = ""
    ai_unlimited_emails: list[str] = []
    session_days: int = 30
    database_path: str = str(API_DIR / "data" / "app.db")
    # Production: a hosted Postgres URL (e.g. Neon). Empty = the local SQLite file above.
    database_url: str = ""

    # apps/api/.env is read wherever the server is started from.
    model_config = SettingsConfigDict(env_file=(".env", str(API_DIR / ".env")), extra="ignore")


settings = Settings()
