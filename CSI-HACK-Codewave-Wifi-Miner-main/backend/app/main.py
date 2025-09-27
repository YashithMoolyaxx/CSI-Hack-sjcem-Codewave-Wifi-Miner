from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from .routers import auth, rewards, admin, earn

app = FastAPI(title="Mine My WiFi Backend", version="0.1.0")

# CORS: allow local frontend dev servers
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "*",  # adjust for production
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/api/health")
async def health():
    return {"status": "ok"}

# Routers
app.include_router(auth.router, prefix="/api/auth", tags=["auth"])  # /api/auth/login, /api/auth/signup
app.include_router(rewards.router, prefix="/api/rewards", tags=["rewards"])  # /api/rewards/list, /api/rewards/redeem
app.include_router(admin.router, prefix="/api/admin", tags=["admin"])  # DB-backed endpoints
app.include_router(earn.router, prefix="/api/earn", tags=["earn"])  # earning flows
