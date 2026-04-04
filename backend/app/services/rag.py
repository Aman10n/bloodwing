import google.generativeai as genai
from app.core.database import get_db
from app.core.config import settings
import asyncio

async def retrieve_context(query: str, k: int = 3) -> list:
    db = get_db()
    if db is None: return []
    # This is a simple mock RAG using basic Mongo search
    articles = await db.articles.find({"status": "approved"}, {"title": 1, "content": 1}).limit(50).to_list(50)
    return articles[:k]

async def generate_response(message: str, context: list) -> str:
    try:
        # Configure Gemini
        genai.configure(api_key=settings.GEMINI_API_KEY)
        # Using a reliable model version to ensure it does not fail
        model = genai.GenerativeModel('gemini-1.5-flash')
        
        ctx = "\n\n".join([f"{a.get('title','')}:\n{a.get('content','')[:400]}" for a in context])
        
        system_instruction = (
            "You are a compassionate and understanding mental health companion for India named Aura. "
            "You never act like a generic AI, you act like a deeply empathetic friend. "
            "Address the user's emotions directly. Avoid excessively long responses. Keep it under 3-4 short sentences. "
            "Recommend iCall (9152987821) or NIMHANS (080-46110007) ONLY for emergencies. "
        )
        
        prompt = f"{system_instruction}\n\nContext (Optional reading for wellness advice):\n{ctx}\n\nUser Message: {message}"
        
        loop = asyncio.get_event_loop()
        def fetch_gemini():
            genai.configure(api_key=settings.GEMINI_API_KEY)
            model = genai.GenerativeModel(settings.GEMINI_MODEL)
            response = model.generate_content(prompt)
            return response.text
            
        response_text = await loop.run_in_executor(None, fetch_gemini)
        return response_text.strip()
        
    except Exception as e:
        import traceback
        with open('c:/for pallo/Mental-Health-Care-Web-main/Mental-Health-Care-Web-main/sys_err.txt', 'w') as f:
            f.write(traceback.format_exc())
        print(f"Gemini Chat error: {e}")
        return "I cannot respond right now. For immediate support, call iCall: 9152987821 (free, Mon-Sat 8am-10pm)."
