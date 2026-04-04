
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from typing import Optional
from datetime import datetime
from app.core.database import get_db
from app.services.crisis import detect_crisis
from app.services.recommendations import generate_mood_recommendation
import uuid

router = APIRouter()
SUGGESTIONS = {5:["Maintaining mental wellness","Building resilience"],4:["Mindfulness for India","Sleep hygiene"],3:["Grounding techniques","Breathing exercises"],2:["When feeling low","Peer support resources"],1:["Crisis resources","iCall counselling guide"]}

class MoodRequest(BaseModel):
    mood_value: int
    note: Optional[str] = None
    region: Optional[str] = None

@router.post("/")
async def log_mood(req: MoodRequest):
    db = get_db()
    crisis = detect_crisis(req.note or "")
    if db:
        await db.mood_logs.insert_one({"_id": str(uuid.uuid4()), "mood_value": req.mood_value, "region": req.region, "created_at": datetime.utcnow()})
    return {"logged": True, "suggested_articles": SUGGESTIONS.get(req.mood_value, []), "crisis_detected": crisis["crisis_detected"], "helplines": crisis["helplines"] if crisis["crisis_detected"] else []}

class DailySurveyRequest(BaseModel):
    mood_value: int
    feeling: str
    happening: str

@router.post("/daily-survey")
async def daily_survey_checkin(req: DailySurveyRequest):
    db = get_db()
    
    # Check for crisis in the text they typed
    combined_text = f"{req.feeling} {req.happening}"
    crisis = detect_crisis(combined_text)
    
    # Generate recommendations using LLM (Gemini 2.5 Pro)
    recommendations = await generate_mood_recommendation(req.mood_value, req.feeling, req.happening)
    
    # Save to db ONLY if it exists
    if db is not None:
        doc = {
            "_id": str(uuid.uuid4()),
            "mood_value": req.mood_value,
            "feeling": req.feeling,
            "happening": req.happening,
            "recommendations": recommendations,
            "crisis_detected": crisis["crisis_detected"],
            "created_at": datetime.utcnow()
        }
        try:
            await db.daily_surveys.insert_one(doc)
        except Exception as e:
            print(f"⚠️ Failed to save to DB: {e}")
    else:
        print("ℹ️ Database not connected. Skipping save, but delivering recommendations.")
    
    return {
        "logged": True,
        "recommendations": recommendations,
        "crisis": crisis,
        "db_synced": db is not None
    }
@router.post("/quick-recommend")
async def quick_recommend(req: MoodRequest):
    # Just mood, no feeling/happening
    # The generate_mood_recommendation handle empty strings fine
    recommendations = await generate_mood_recommendation(req.mood_value, "", "")
    return {
        "success": True,
        "recommendations": recommendations
    }
