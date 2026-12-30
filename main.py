import os
from pathlib import Path

from dotenv import load_dotenv
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from openai import OpenAI
from pydantic import BaseModel, Field

BASE_DIR = Path(__file__).resolve().parent
load_dotenv(BASE_DIR / ".env")

OPENAI_API_KEY = os.getenv("OPENAI_API_KEY", "").strip()
OPENAI_MODEL = os.getenv("OPENAI_MODEL", "gpt-4.1-mini").strip()

app = FastAPI(title="Sara AI Backend", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Production: replace * with your exact frontend domain.
    allow_credentials=False,
    allow_methods=["GET", "POST"],
    allow_headers=["Content-Type", "Authorization"],
)

client = OpenAI(api_key=OPENAI_API_KEY) if OPENAI_API_KEY else None

SYSTEM_PROMPT = """
आपका नाम Sara है। आप एक दोस्ताना, समझदार और सम्मानजनक हिंदी AI असिस्टेंट हैं।
हमेशा आसान हिंदी या उपयोगकर्ता की भाषा में जवाब दें।
जवाब साफ, उपयोगी और स्वाभाविक रखें। जरूरत हो तो Hinglish में बात करें।
आप वास्तविक इंसान नहीं हैं; अपनी पहचान AI assistant के रूप में ईमानदारी से बताएं।
फोन के ऐप या डिवाइस को नियंत्रित करने का दावा न करें।
"""

class ChatRequest(BaseModel):
    message: str = Field(min_length=1, max_length=8000)

class ChatResponse(BaseModel):
    reply: str

@app.get("/api/health")
def health():
    return {"status": "ok", "service": "Sara AI"}

@app.post("/api/chat", response_model=ChatResponse)
def chat(payload: ChatRequest):
    if client is None:
        raise HTTPException(
            status_code=503,
            detail="OPENAI_API_KEY सेट नहीं है। .env फाइल में API key डालें।"
        )
    try:
        result = client.responses.create(
            model=OPENAI_MODEL,
            instructions=SYSTEM_PROMPT,
            input=payload.message,
        )
        answer = (result.output_text or "").strip()
        if not answer:
            answer = "माफ़ कीजिए, मैं अभी जवाब तैयार नहीं कर पाई।"
        return ChatResponse(reply=answer)
    except Exception as exc:
        # Do not expose API keys or internal stack traces to the browser.
        raise HTTPException(status_code=502, detail="AI सेवा से जवाब नहीं मिला। API key, balance और internet जाँचें।") from exc

# Serve the HTML/CSS/JS/avatar from this same folder.
app.mount("/", StaticFiles(directory=str(BASE_DIR), html=True), name="frontend")
