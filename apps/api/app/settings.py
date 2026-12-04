from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    app_env: str = "development"
    app_name: str = "Vedic Jyotish API"
    web_origins: list[str] = [
        "http://localhost:8081",
        "http://localhost:19006",
        "http://127.0.0.1:8081",
    ]

    model_config = SettingsConfigDict(env_file=".env", extra="ignore")


settings = Settings()
