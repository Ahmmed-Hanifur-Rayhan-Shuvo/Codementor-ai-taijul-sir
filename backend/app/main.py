from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
import logging
from pydantic import BaseModel

from .api import router, ws_router
from .core.config import settings
from .policy import PRIVACY_POLICY, TERMS_OF_SERVICE, CODE_POLICY
from .chatbot import ChatbotService

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

app = FastAPI(title="CodeMentor AI", version="4.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(router, prefix="/api")
app.include_router(ws_router, prefix="/api")

chatbot_service = ChatbotService()

# --- Policies ---
@app.get("/api/policy/privacy")
async def get_privacy_policy(): return PRIVACY_POLICY

@app.get("/api/policy/terms")
async def get_terms_of_service(): return TERMS_OF_SERVICE

@app.get("/api/policy/code")
async def get_code_policy(): return CODE_POLICY

# --- Chatbot ---
class ChatMessage(BaseModel):
    role: str
    content: str

class ChatRequest(BaseModel):
    messages: list[ChatMessage]
    context: str = ""

@app.post("/api/chat")
async def chat_endpoint(request: ChatRequest):
    try:
        msgs = [{"role": m.role, "content": m.content} for m in request.messages]
        result = chatbot_service.chat(msgs, context=request.context)
        return result
    except Exception as e:
        logger.error(f"Chat endpoint error: {e}")
        return {"reply": f"Error: {str(e)}", "model": "none"}

@app.get("/")
async def root():
    return {"message": "Welcome to CodeMentor AI API"}