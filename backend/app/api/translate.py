from fastapi import APIRouter
from pydantic import BaseModel
from typing import List
from groq import Groq
from app.core.config import settings

router = APIRouter()

LANG_MAP = {
    "hi": "Hindi",
    "ta": "Tamil",
    "te": "Telugu",
    "en": "English",
}

class TranslateRequest(BaseModel):
    texts: List[str]
    target_lang: str  # hi, ta, te, en

@router.post("/")
async def translate(req: TranslateRequest):
    lang_name = LANG_MAP.get(req.target_lang, "Hindi")

    if req.target_lang == "en":
        return {"translations": req.texts}

    try:
        g = Groq(api_key=settings.GROQ_API_KEY)

        numbered = "\n".join([f"{i+1}. {t}" for i, t in enumerate(req.texts)])

        r = g.chat.completions.create(
            model=settings.MODEL_NAME,
            messages=[
                {
                    "role": "system",
                    "content": f"""You are a translation engine. Translate the following numbered texts to {lang_name}. 
Rules:
- Return ONLY the translations, one per line, numbered the same way
- Keep proper nouns, URLs, phone numbers, and emojis unchanged
- Keep the meaning accurate and natural in {lang_name}
- Do NOT add explanations or notes
- Format: just "1. translation" per line"""
                },
                {"role": "user", "content": numbered}
            ],
            max_tokens=2000,
            temperature=0.1,
        )

        response_text = r.choices[0].message.content.strip()
        lines = response_text.split("\n")

        translations = []
        for line in lines:
            line = line.strip()
            if not line:
                continue
            # Remove numbering like "1. " or "1) "
            import re
            cleaned = re.sub(r'^\d+[\.)\]]\s*', '', line)
            if cleaned:
                translations.append(cleaned)

        # Pad if we got fewer translations than inputs
        while len(translations) < len(req.texts):
            translations.append(req.texts[len(translations)])

        return {"translations": translations[:len(req.texts)]}

    except Exception as e:
        print(f"Translation error: {e}")
        return {"translations": req.texts, "error": str(e)}
