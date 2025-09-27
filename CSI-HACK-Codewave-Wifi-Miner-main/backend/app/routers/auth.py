from fastapi import APIRouter
from pydantic import BaseModel, EmailStr
from uuid import uuid4

router = APIRouter()

class LoginRequest(BaseModel):
    email: EmailStr
    password: str

class SignupRequest(BaseModel):
    name: str
    email: EmailStr
    password: str

@router.post("/login")
async def login(body: LoginRequest):
    # Dummy auth to match current frontend expectations
    role = "user"
    if "owner" in body.email:
        role = "owner"
    elif "admin" in body.email:
        role = "admin"

    user = {
        "id": str(uuid4()),
        "email": body.email,
        "name": body.email.split("@")[0],
        "role": role,
        "credits": 1250,
    }
    token = "mock-jwt-token"
    return {"user": user, "token": token}

@router.post("/signup")
async def signup(body: SignupRequest):
    user = {
        "id": str(uuid4()),
        "email": body.email,
        "name": body.name,
        "role": "user",
        "credits": 100,
    }
    token = "mock-jwt-token"
    return {"user": user, "token": token}
