from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    # Full Postgres connection string. For Supabase use the "Session pooler" URI
    # from Project -> Connect, e.g.
    # postgresql://postgres.<ref>:<password>@aws-0-<region>.pooler.supabase.com:5432/postgres
    database_url: str

    # Auth
    secret_key: str = "change-me"
    algorithm: str = "HS256"
    access_token_expire_minutes: int = 60

    # Optional Gmail account for welcome emails (leave blank to skip emails)
    email_sender: str = ""
    email_password: str = ""

    # Gemini API key (used by llm.py through the environment)
    gemini_api_key: str = ""

    model_config = SettingsConfigDict(env_file=".env", extra="ignore")


settings = Settings()
