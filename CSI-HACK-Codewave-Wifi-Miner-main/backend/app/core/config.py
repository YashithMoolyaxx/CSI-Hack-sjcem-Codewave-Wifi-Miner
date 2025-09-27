import os
from pathlib import Path
from dotenv import load_dotenv
from pydantic import BaseModel

# Explicitly attempt to load environment variables from common locations
# 1) backend/.env (this file's grandparent directory)
# 2) project-root .env
backend_env = Path(__file__).resolve().parents[1] / ".env"
root_env = Path(__file__).resolve().parents[2] / ".env"

# Load backend/.env first, then root .env as fallback. Do not override existing vars.
if backend_env.exists():
    load_dotenv(dotenv_path=str(backend_env), override=False)
if root_env.exists():
    load_dotenv(dotenv_path=str(root_env), override=False)

class Settings(BaseModel):
    app_name: str = "Mine My WiFi Backend"
    env: str = os.getenv("ENV", "dev")
    supabase_url: str | None = os.getenv("SUPABASE_URL")
    supabase_anon_key: str | None = os.getenv("SUPABASE_ANON_KEY")
    supabase_service_role_key: str | None = os.getenv("SUPABASE_SERVICE_ROLE_KEY")

settings = Settings()
