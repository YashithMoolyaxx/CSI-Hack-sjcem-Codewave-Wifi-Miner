from supabase import create_client, Client
from ..core.config import settings

_supabase: Client | None = None

def get_supabase() -> Client:
    global _supabase
    if _supabase is None:
        if not settings.supabase_url or not settings.supabase_anon_key:
            raise RuntimeError("Supabase URL/Key not configured. Set SUPABASE_URL and SUPABASE_ANON_KEY in env.")
        _supabase = create_client(settings.supabase_url, settings.supabase_anon_key)
    return _supabase
