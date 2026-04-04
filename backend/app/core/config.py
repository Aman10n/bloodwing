
from pydantic_settings import BaseSettings, SettingsConfigDict
from typing import List
import os

env_path = os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(__file__))), '.env')

class Settings(BaseSettings):
    MONGODB_URL: str = "mongodb://localhost:27017"
    MONGODB_DB: str = "bloodwing"
    GROQ_API_KEY: str = ""
    GEMINI_API_KEY: str = ""
    MODEL_NAME: str = "llama3-8b-8192"
    GEMINI_MODEL: str = "models/gemini-2.5-flash"
    EMBEDDING_MODEL: str = "sentence-transformers/all-MiniLM-L6-v2"
    SECRET_KEY: str = "change-me"
    ALLOWED_ORIGINS: List[str] = ["http://localhost:3000"]
    
    model_config = SettingsConfigDict(env_file=env_path, env_file_encoding='utf-8')

settings = Settings()
