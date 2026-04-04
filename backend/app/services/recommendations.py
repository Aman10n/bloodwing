import google.generativeai as genai
from app.core.config import settings
from app.core.mood_activities import MOOD_ACTIVITIES
import asyncio

async def generate_mood_recommendation(mood_value: int, feeling: str, happening: str) -> dict:
    try:
        # 1. Get structured activities for this mood
        mood_data = MOOD_ACTIVITIES.get(mood_value, MOOD_ACTIVITIES[3])
        
        # 2. FAST PATH: If no specific context, bypass Gemini for immediate response
        if not feeling.strip() and not happening.strip():
            return {
                "mantra": mood_data.get("default_mantra", "Small steps today lead to big changes tomorrow."),
                "activities": mood_data["activities"],
                "title": mood_data["title"],
                "focus_area": mood_data["focus"],
                "emergency": mood_data.get("emergency", False)
            }

        # 3. Generate a short, personalized AI "Focus" or "Mantra"
        genai.configure(api_key=settings.GEMINI_API_KEY)
        model = genai.GenerativeModel(settings.GEMINI_MODEL)
        
        system_instruction = (
            "You are a compassionate mental health AI. Based on the user's check-in, "
            "provide a single, very short (max 15 words) personalized encouragement or focus for their day. "
            "Address them directly. Do not give a list, just one powerful sentence."
        )
        
        prompt = f"Mood: {mood_value}/5. Feeling: {feeling}. Situation: {happening}. \n\nProvide one short personalized focus sentence."
        
        loop = asyncio.get_event_loop()
        def fetch_gemini():
            response = model.generate_content([system_instruction, prompt])
            return response.text
            
        mantra = await loop.run_in_executor(None, fetch_gemini)
        
        return {
            "mantra": mantra.strip(),
            "activities": mood_data["activities"],
            "title": mood_data["title"],
            "focus_area": mood_data["focus"],
            "emergency": mood_data.get("emergency", False)
        }
        
    except Exception as e:
        print(f"Gemini API error: {e}")
        # Fallback
        mood_data = MOOD_ACTIVITIES.get(mood_value, MOOD_ACTIVITIES[3])
        return {
            "mantra": "Small steps today lead to big changes tomorrow. You've got this.",
            "activities": mood_data["activities"],
            "title": mood_data["title"],
            "focus_area": mood_data["focus"],
            "emergency": mood_data.get("emergency", False)
        }
