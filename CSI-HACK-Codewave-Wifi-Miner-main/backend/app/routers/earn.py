from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from typing import Any, Dict
from datetime import datetime
import random

from ..integrations.supabase_client import get_supabase

router = APIRouter()


class UserContext(BaseModel):
    user_id: str


class AdViewRequest(UserContext):
    ad_id: str
    watched_seconds: int | None = None


class TaskCompleteRequest(UserContext):
    task_id: str
    answers: Dict[str, Any] | None = None


class BandwidthShareRequest(UserContext):
    mb_shared: float


@router.get("/random-ad")
async def get_random_ad() -> Dict[str, Any]:
    sb = get_supabase()
    resp = sb.table("ads").select("*").eq("is_active", True).execute()
    ads = resp.data if hasattr(resp, "data") else resp
    if not ads:
        raise HTTPException(status_code=404, detail="No active ads found")
    ad = random.choice(ads)
    return ad


@router.post("/ad-view")
async def submit_ad_view(body: AdViewRequest) -> Dict[str, Any]:
    sb = get_supabase()
    # Get ad to determine reward
    ad_resp = sb.table("ads").select("id,credits_reward").eq("id", body.ad_id).limit(1).execute()
    ad_rows = ad_resp.data if hasattr(ad_resp, "data") else ad_resp
    if not ad_rows:
        raise HTTPException(status_code=404, detail="Ad not found")
    credits = int(ad_rows[0].get("credits_reward") or 0)

    # Update profile credits
    prof_resp = sb.table("profiles").select("id,credits,user_id").eq("user_id", body.user_id).limit(1).execute()
    prof_rows = prof_resp.data if hasattr(prof_resp, "data") else prof_resp
    if not prof_rows:
        raise HTTPException(status_code=404, detail="Profile not found for user")
    new_credits = int(prof_rows[0].get("credits") or 0) + credits
    sb.table("profiles").update({"credits": new_credits, "updated_at": datetime.utcnow().isoformat()}).eq("id", prof_rows[0]["id"]).execute()

    # Log activity
    sb.table("user_activities").insert({
        "user_id": body.user_id,
        "session_id": None,
        "activity_type": "ad_view",
        "activity_details": {"ad_id": body.ad_id, "watched_seconds": body.watched_seconds},
        "credits_earned": credits,
        "revenue_generated": 0.02,  # example
        "completed_at": datetime.utcnow().isoformat(),
    }).execute()

    return {"awarded": credits, "new_credits": new_credits}


@router.get("/random-task")
async def get_random_task() -> Dict[str, Any]:
    sb = get_supabase()
    resp = sb.table("tasks").select("*").eq("is_active", True).execute()
    tasks = resp.data if hasattr(resp, "data") else resp
    if not tasks:
        raise HTTPException(status_code=404, detail="No active tasks found")
    task = random.choice(tasks)
    return task


@router.post("/task-complete")
async def submit_task_complete(body: TaskCompleteRequest) -> Dict[str, Any]:
    sb = get_supabase()
    task_resp = sb.table("tasks").select("id,credits_reward").eq("id", body.task_id).limit(1).execute()
    task_rows = task_resp.data if hasattr(task_resp, "data") else task_resp
    if not task_rows:
        raise HTTPException(status_code=404, detail="Task not found")
    credits = int(task_rows[0].get("credits_reward") or 0)

    prof_resp = sb.table("profiles").select("id,credits,user_id").eq("user_id", body.user_id).limit(1).execute()
    prof_rows = prof_resp.data if hasattr(prof_resp, "data") else prof_resp
    if not prof_rows:
        raise HTTPException(status_code=404, detail="Profile not found for user")
    new_credits = int(prof_rows[0].get("credits") or 0) + credits
    sb.table("profiles").update({"credits": new_credits, "updated_at": datetime.utcnow().isoformat()}).eq("id", prof_rows[0]["id"]).execute()

    sb.table("user_activities").insert({
        "user_id": body.user_id,
        "session_id": None,
        "activity_type": "task_complete",
        "activity_details": {"task_id": body.task_id, "answers": body.answers},
        "credits_earned": credits,
        "revenue_generated": 0.15,  # example
        "completed_at": datetime.utcnow().isoformat(),
    }).execute()

    return {"awarded": credits, "new_credits": new_credits}


@router.post("/share-bandwidth")
async def share_bandwidth(body: BandwidthShareRequest) -> Dict[str, Any]:
    sb = get_supabase()
    # Simple rule: 200 MB => 25 credits; proportional otherwise
    per_200mb = 25
    credits = int(round((body.mb_shared / 200.0) * per_200mb))

    prof_resp = sb.table("profiles").select("id,credits,user_id").eq("user_id", body.user_id).limit(1).execute()
    prof_rows = prof_resp.data if hasattr(prof_resp, "data") else prof_resp
    if not prof_rows:
        raise HTTPException(status_code=404, detail="Profile not found for user")
    new_credits = int(prof_rows[0].get("credits") or 0) + credits
    sb.table("profiles").update({"credits": new_credits, "updated_at": datetime.utcnow().isoformat()}).eq("id", prof_rows[0]["id"]).execute()

    sb.table("user_activities").insert({
        "user_id": body.user_id,
        "session_id": None,
        "activity_type": "bandwidth_share",
        "activity_details": {"mb_shared": body.mb_shared},
        "credits_earned": credits,
        "revenue_generated": 0.0,
        "completed_at": datetime.utcnow().isoformat(),
    }).execute()

    return {"awarded": credits, "new_credits": new_credits}
