import os
from dataclasses import dataclass
from typing import List

from dotenv import load_dotenv

# Load environment variables from backend/.env if present (never commit .env)
load_dotenv()


def _parse_bool(value: str | None, default: bool = False) -> bool:
    if value is None:
        return default
    return value.strip().lower() in {"1", "true", "yes", "on"}


def _parse_list(value: str | None, default: List[str]) -> List[str]:
    if not value:
        return default
    items = [item.strip() for item in value.split(",") if item.strip()]
    return items or default


@dataclass(frozen=True)
class Settings:
    """Twelve-Factor Factor III (Config): all runtime settings come from env vars."""

    app_name: str = os.getenv("APP_NAME", "Victoria's Secret Runway Director API")
    app_description: str = os.getenv(
        "APP_DESCRIPTION", "In-memory backstage runway war-room backend"
    )
    app_version: str = os.getenv("APP_VERSION", "1.0.0")
    app_env: str = os.getenv("APP_ENV", "development")
    debug: bool = _parse_bool(os.getenv("DEBUG"), default=True)
    host: str = os.getenv("HOST", "127.0.0.1")
    port: int = int(os.getenv("PORT", "8000"))
    cors_origins: List[str] = None  # type: ignore[assignment]
    min_passcode_length: int = int(os.getenv("MIN_PASSCODE_LENGTH", "8"))

    def __post_init__(self) -> None:
        object.__setattr__(
            self,
            "cors_origins",
            _parse_list(
                os.getenv("CORS_ORIGINS"),
                default=["http://localhost:5173", "http://127.0.0.1:5173"],
            ),
        )


settings = Settings()
