from motor.motor_asyncio import AsyncIOMotorClient
from app.core.config import settings

client = None
db = None

async def connect_db():
    global client, db
    try:
        # Check if URL is still placeholder
        if "cluster.mongodb.net" in settings.MONGODB_URL and "user:pass" in settings.MONGODB_URL:
            print("⚠️ WARNING: MongoDB URL is still placeholder. Database features will be limited.")
            return
            
        client = AsyncIOMotorClient(settings.MONGODB_URL)
        db = client[settings.MONGODB_DB]
        # Basic ping to verify
        await client.admin.command('ping')
        print("✅ Connected to MongoDB")
    except Exception as e:
        print(f"❌ MongoDB Connection failed: {e}")
        db = None

async def close_db():
    global client
    if client: 
        client.close()
        print("Disconnected from MongoDB")

def get_db():
    return db
