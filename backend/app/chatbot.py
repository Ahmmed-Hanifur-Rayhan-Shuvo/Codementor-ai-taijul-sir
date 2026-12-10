import json
from openai import OpenAI
from typing import List, Dict
from .core.config import settings

class ChatbotService:
    def __init__(self):
        self.client = None
        if settings.OPENAI_API_KEY:
            self.client = OpenAI(
                api_key=settings.OPENAI_API_KEY,
                base_url=settings.OPENAI_BASE_URL
            )
        # সরাসরি Groq মডেল সেট করা হলো
        self.model = "openai/gpt-oss-120b" 

    def chat(self, messages: List[Dict[str, str]], context: str = "") -> Dict:
        if not self.client:
            return {
                "reply": "⚠️ AI Chatbot is not configured. Please add your OPENAI_API_KEY in the backend .env file.",
                "model": "none"
            }

        try:
            system_prompt = (
                "You are CodeMentor AI, a helpful coding assistant. "
                "Answer clearly and concisely. Never generate malicious code."
            )
            if context:
                system_prompt += f"\n\nProject context:\n{context}"

            full_messages = [{"role": "system", "content": system_prompt}] + messages

            response = self.client.chat.completions.create(
                model=self.model,
                messages=full_messages,
                temperature=0.5,
                max_tokens=800
            )

            return {"reply": response.choices[0].message.content, "model": self.model}

        except Exception as e:
            error_message = str(e)
            print(f"🔴 CHATBOT ERROR: {error_message}")
            return {
                "reply": f"Backend Error: {error_message}",
                "model": self.model
            }