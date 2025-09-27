"""
Seed script to populate Supabase with dummy data.

Usage:
  1) Create backend/.env from backend/.env.example and fill SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY
  2) Install deps: pip install -r backend/requirements.txt
  3) Run: python -m backend.app.seed

This script uses the Supabase service role key (privileged) to bypass RLS for seeding.
Do NOT expose or commit your real service role key.
"""
from datetime import datetime, timedelta
from uuid import uuid4
import os
from supabase import create_client
from dotenv import load_dotenv

# Load env from ../../.env if present or backend/.env
ENV_PATHS = [
    os.path.join(os.path.dirname(__file__), "..", ".env"),
    os.path.join(os.path.dirname(__file__), "..", "..", ".env"),
]
for p in ENV_PATHS:
    if os.path.exists(p):
        load_dotenv(p)

SUPABASE_URL = os.getenv("SUPABASE_URL")
SUPABASE_SERVICE_ROLE_KEY = os.getenv("SUPABASE_SERVICE_ROLE_KEY")

if not SUPABASE_URL or not SUPABASE_SERVICE_ROLE_KEY:
    raise SystemExit("Missing SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY in env")

sb = create_client(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY)


def upsert_admin_settings():
    rows = [
        {
            "id": str(uuid4()),
            "setting_key": "max_bandwidth_per_user",
            "setting_value": "50",
            "description": "Maximum Mbps per user",
            "updated_at": datetime.utcnow().isoformat(),
        },
        {
            "id": str(uuid4()),
            "setting_key": "daily_bandwidth_limit",
            "setting_value": "1000",
            "description": "Daily bandwidth cap in GB",
            "updated_at": datetime.utcnow().isoformat(),
        },
        {
            "id": str(uuid4()),
            "setting_key": "ad_revenue_per_view",
            "setting_value": "0.02",
            "description": "Revenue per ad view in USD",
            "updated_at": datetime.utcnow().isoformat(),
        },
        {
            "id": str(uuid4()),
            "setting_key": "task_revenue_multiplier",
            "setting_value": "1.5",
            "description": "Multiplier for task revenue",
            "updated_at": datetime.utcnow().isoformat(),
        },
    ]
    sb.table("admin_settings").upsert(rows, on_conflict="setting_key").execute()


def upsert_earnings_summary(days: int = 7):
    today = datetime.utcnow().date()
    rows = []
    for i in range(days):
        d = today - timedelta(days=i)
        # make up some numbers
        total_users = 100 + i * 3
        total_sessions = 45 + i * 2
        total_ad_views = 1000 + i * 50
        total_tasks_completed = 300 + i * 20
        total_credits_distributed = 20000 + i * 100
        total_revenue = 150.0 + i * 5.5
        bandwidth_used_gb = 500.0 + i * 10
        rows.append(
            {
                "id": str(uuid4()),
                "date": d.isoformat(),
                "total_users": total_users,
                "total_sessions": total_sessions,
                "total_ad_views": total_ad_views,
                "total_tasks_completed": total_tasks_completed,
                "total_credits_distributed": total_credits_distributed,
                "total_revenue": total_revenue,
                "bandwidth_used_gb": bandwidth_used_gb,
                "created_at": datetime.utcnow().isoformat(),
                "updated_at": datetime.utcnow().isoformat(),
            }
        )
    sb.table("earnings_summary").upsert(rows, on_conflict="date").execute()


def upsert_profiles():
    rows = [
        {
            "id": str(uuid4()),
            "user_id": str(uuid4()),
            "username": "alice",
            "display_name": "Alice",
            "avatar_url": None,
            "credits": 1250,
            "total_earned": 3500,
            "created_at": datetime.utcnow().isoformat(),
            "updated_at": datetime.utcnow().isoformat(),
        },
        {
            "id": str(uuid4()),
            "user_id": str(uuid4()),
            "username": "bob",
            "display_name": "Bob",
            "avatar_url": None,
            "credits": 800,
            "total_earned": 2100,
            "created_at": datetime.utcnow().isoformat(),
            "updated_at": datetime.utcnow().isoformat(),
        },
        {
            "id": str(uuid4()),
            "user_id": str(uuid4()),
            "username": "carol",
            "display_name": "Carol",
            "avatar_url": None,
            "credits": 460,
            "total_earned": 1200,
            "created_at": datetime.utcnow().isoformat(),
            "updated_at": datetime.utcnow().isoformat(),
        },
    ]
    sb.table("profiles").upsert(rows, on_conflict="username").execute()
    return rows


def insert_sessions_and_activities(profiles_rows):
    # map username to user_id for easier referencing
    users = {r["username"]: r["user_id"] for r in profiles_rows}

    sessions = [
        {
            "id": str(uuid4()),
            "user_id": users["alice"],
            "device_name": "Alice-iPhone",
            "mac_address": "AA:BB:CC:DD:EE:01",
            "ip_address": "10.0.0.11",
            "connected_at": datetime.utcnow().isoformat(),
            "disconnected_at": None,
            "duration_minutes": 42,
            "data_used_mb": 120.5,
            "created_at": datetime.utcnow().isoformat(),
        },
        {
            "id": str(uuid4()),
            "user_id": users["bob"],
            "device_name": "Bob-Laptop",
            "mac_address": "AA:BB:CC:DD:EE:02",
            "ip_address": "10.0.0.12",
            "connected_at": datetime.utcnow().isoformat(),
            "disconnected_at": datetime.utcnow().isoformat(),
            "duration_minutes": 15,
            "data_used_mb": 55.2,
            "created_at": datetime.utcnow().isoformat(),
        },
    ]
    sb.table("user_sessions").insert(sessions).execute()

    activities = [
        {
            "id": str(uuid4()),
            "user_id": users["alice"],
            "session_id": sessions[0]["id"],
            "activity_type": "ad_view",
            "activity_details": {"ad_id": "ad-1", "duration": 30},
            "credits_earned": 10,
            "revenue_generated": 0.02,
            "completed_at": datetime.utcnow().isoformat(),
        },
        {
            "id": str(uuid4()),
            "user_id": users["alice"],
            "session_id": sessions[0]["id"],
            "activity_type": "task_complete",
            "activity_details": {"task_id": "task-1"},
            "credits_earned": 20,
            "revenue_generated": 0.15,
            "completed_at": datetime.utcnow().isoformat(),
        },
        {
            "id": str(uuid4()),
            "user_id": users["bob"],
            "session_id": sessions[1]["id"],
            "activity_type": "ad_view",
            "activity_details": {"ad_id": "ad-2", "duration": 15},
            "credits_earned": 10,
            "revenue_generated": 0.02,
            "completed_at": datetime.utcnow().isoformat(),
        },
    ]
    sb.table("user_activities").insert(activities).execute()


def insert_ads_and_tasks():
    ads = [
        {
            "id": str(uuid4()),
            "title": "Cool Drink Ad",
            "description": "Refresh yourself!",
            "video_url": None,
            "image_url": "https://picsum.photos/seed/drink/600/400",
            "duration_seconds": 30,
            "credits_reward": 10,
            "advertiser": "CoolDrink Co",
            "category": "beverage",
            "is_active": True,
            "created_at": datetime.utcnow().isoformat(),
        },
        {
            "id": str(uuid4()),
            "title": "Gaming Mouse",
            "description": "Precision redefined",
            "video_url": None,
            "image_url": "https://picsum.photos/seed/mouse/600/400",
            "duration_seconds": 20,
            "credits_reward": 8,
            "advertiser": "GameGear",
            "category": "electronics",
            "is_active": True,
            "created_at": datetime.utcnow().isoformat(),
        },
    ]
    sb.table("ads").insert(ads).execute()

    tasks = [
        {
            "id": str(uuid4()),
            "title": "Survey: Favorite Snacks",
            "description": "Answer a short survey about snacks",
            "task_type": "survey",
            "task_data": {"questions": 5},
            "credits_reward": 15,
            "estimated_time_minutes": 5,
            "is_active": True,
            "created_at": datetime.utcnow().isoformat(),
        },
        {
            "id": str(uuid4()),
            "title": "Watch Product Demo",
            "description": "View a demo video and answer 2 questions",
            "task_type": "video_quiz",
            "task_data": {"questions": 2},
            "credits_reward": 20,
            "estimated_time_minutes": 6,
            "is_active": True,
            "created_at": datetime.utcnow().isoformat(),
        },
    ]
    sb.table("tasks").insert(tasks).execute()


def main():
    print("Seeding admin_settings...")
    upsert_admin_settings()
    print("Seeding earnings_summary...")
    upsert_earnings_summary(7)
    print("Seeding profiles...")
    profiles = upsert_profiles()
    print("Seeding sessions & activities...")
    insert_sessions_and_activities(profiles)
    print("Seeding ads & tasks...")
    insert_ads_and_tasks()
    print("Done.")


if __name__ == "__main__":
    main()
