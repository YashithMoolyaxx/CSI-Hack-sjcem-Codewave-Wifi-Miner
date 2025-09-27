from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from typing import List
import time

router = APIRouter()

class Reward(BaseModel):
    id: str
    name: str
    description: str
    creditsRequired: int
    stock: int
    category: str
    icon: str | None = None

# Dummy rewards catalog to mirror frontend shape
REWARDS: List[Reward] = [
    Reward(
        id="1",
        name="$10 Amazon Gift Card",
        description="Redeem for Amazon purchases",
        creditsRequired=1000,
        stock=25,
        category="gift_card",
        icon="Gift",
    ),
    Reward(
        id="2",
        name="Starbucks Coffee",
        description="Free grande coffee at Starbucks",
        creditsRequired=500,
        stock=50,
        category="coffee",
        icon="Coffee",
    ),
    Reward(
        id="3",
        name="$5 Spotify Gift Card",
        description="Add credit to your Spotify account",
        creditsRequired=750,
        stock=30,
        category="premium",
        icon="Star",
    ),
    Reward(
        id="4",
        name="Steam Game Key",
        description="Random indie game on Steam",
        creditsRequired=1200,
        stock=15,
        category="gaming",
        icon="Gamepad2",
    ),
    Reward(
        id="5",
        name="$25 Walmart Gift Card",
        description="Use at Walmart stores or online",
        creditsRequired=2000,
        stock=10,
        category="shopping",
        icon="ShoppingBag",
    ),
    Reward(
        id="6",
        name="$50 Visa Gift Card",
        description="Use anywhere Visa is accepted",
        creditsRequired=4000,
        stock=5,
        category="gift_card",
        icon="CreditCard",
    ),
]

class RedeemRequest(BaseModel):
    reward_id: str
    user_id: str | None = None  # optional for now (frontend is local-only)
    current_credits: int

@router.get("/list", response_model=List[Reward])
async def list_rewards():
    return REWARDS

@router.post("/redeem")
async def redeem_reward(body: RedeemRequest):
    reward = next((r for r in REWARDS if r.id == body.reward_id), None)
    if not reward:
        raise HTTPException(status_code=404, detail="Reward not found")

    if reward.stock <= 0:
        raise HTTPException(status_code=400, detail="Reward out of stock")

    if body.current_credits < reward.creditsRequired:
        raise HTTPException(status_code=400, detail="Insufficient credits")

    # Simulate work
    time.sleep(1)

    # Decrement stock in the in-memory list (demo only)
    reward.stock -= 1

    new_credits = body.current_credits - reward.creditsRequired

    return {
        "message": f"Successfully redeemed {reward.name}",
        "new_credits": new_credits,
        "reward": reward,
    }
