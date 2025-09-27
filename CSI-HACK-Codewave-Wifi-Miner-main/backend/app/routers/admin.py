from fastapi import APIRouter, HTTPException, Query
from typing import Any, Dict, List
from ..integrations.supabase_client import get_supabase
from pydantic import BaseModel
from datetime import datetime, timedelta

router = APIRouter()

class UpdateSettingRequest(BaseModel):
    value: str

@router.get("/earnings/latest")
async def get_latest_earnings() -> Dict[str, Any]:
    sb = get_supabase()
    resp = sb.table("earnings_summary").select("*").order("date", desc=True).limit(1).execute()
    data = resp.data if hasattr(resp, "data") else resp
    if not data:
        return {}
    return data[0]

@router.get("/earnings/trend")
async def get_earnings_trend(days: int = Query(7, ge=1, le=30)) -> List[Dict[str, Any]]:
    sb = get_supabase()
    cutoff = (datetime.utcnow() - timedelta(days=days)).date().isoformat()
    resp = sb.table("earnings_summary").select("date,total_revenue").gte("date", cutoff).order("date", desc=False).execute()
    return resp.data if hasattr(resp, "data") else resp

@router.get("/activities/recent")
async def get_recent_activities(limit: int = Query(10, ge=1, le=100)) -> List[Dict[str, Any]]:
    sb = get_supabase()
    resp = sb.table("user_activities").select("*").order("completed_at", desc=True).limit(limit).execute()
    return resp.data if hasattr(resp, "data") else resp

@router.get("/sessions/active")
async def get_active_sessions() -> List[Dict[str, Any]]:
    sb = get_supabase()
    # Filter sessions where disconnected_at is null (still active)
    resp = (
        sb.table("user_sessions")
        .select("*")
        .filter("disconnected_at", "is", None)
        .order("connected_at", desc=True)
        .execute()
    )
    return resp.data if hasattr(resp, "data") else resp

@router.get("/settings")
async def get_admin_settings() -> List[Dict[str, Any]]:
    sb = get_supabase()
    resp = sb.table("admin_settings").select("*").execute()
    return resp.data if hasattr(resp, "data") else resp

@router.put("/settings/{setting_key}")
async def update_admin_setting(setting_key: str, body: UpdateSettingRequest):
    sb = get_supabase()
    now = datetime.utcnow().isoformat()
    resp = sb.table("admin_settings").update({"setting_value": body.value, "updated_at": now}).eq("setting_key", setting_key).execute()
    if getattr(resp, "error", None):
        raise HTTPException(status_code=400, detail=str(resp.error))
    return {"updated": True}

@router.get("/ads")
async def list_ads() -> List[Dict[str, Any]]:
    sb = get_supabase()
    resp = sb.table("ads").select("*").order("created_at", desc=True).execute()
    return resp.data if hasattr(resp, "data") else resp

@router.get("/tasks")
async def list_tasks() -> List[Dict[str, Any]]:
    sb = get_supabase()
    resp = sb.table("tasks").select("*").order("created_at", desc=True).execute()
    return resp.data if hasattr(resp, "data") else resp

@router.get("/profiles")
async def list_profiles() -> List[Dict[str, Any]]:
    sb = get_supabase()
    resp = sb.table("profiles").select("*").order("created_at", desc=True).execute()
    return resp.data if hasattr(resp, "data") else resp
