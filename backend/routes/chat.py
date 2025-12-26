"""
AI Chat Routes
"""

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from sqlalchemy.orm import Session
import os
import httpx

from database import get_db
from models.setting import Setting
from middleware import get_current_user

router = APIRouter()

class ChatRequest(BaseModel):
    message: str
    context: str = None  # Optional context (e.g., patient data)

@router.post("/")
async def chat_with_ai(
    request: ChatRequest,
    current_user = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Interact with OpenAI for clinical assistance"""
    # Get API key from settings
    setting = db.query(Setting).filter(Setting.key == "OPENAI_API_KEY").first()
    api_key = setting.value if setting else os.getenv("OPENAI_API_KEY")
    
    if not api_key:
        raise HTTPException(status_code=400, detail="OpenAI API Key not configured in platform settings.")

    # Prepare the prompt
    system_prompt = "You are a helpful clinical assistant for a doctor. You provide concise, evidence-based information to support clinical decision-making. Always advise the doctor to use their professional judgment."
    if request.context:
        system_prompt += f"\nContext: {request.context}"

    try:
        async with httpx.AsyncClient() as client:
            response = await client.post(
                "https://api.openai.com/v1/chat/completions",
                headers={
                    "Authorization": f"Bearer {api_key}",
                    "Content-Type": "application/json"
                },
                json={
                    "model": "gpt-3.5-turbo", # Default to 3.5 for speed/cost, can be a setting later
                    "messages": [
                        {"role": "system", "content": system_prompt},
                        {"role": "user", "content": request.message}
                    ],
                    "max_tokens": 500
                },
                timeout=30.0
            )
            
            if response.status_code != 200:
                error_detail = response.json().get("error", {}).get("message", "OpenAI API error")
                raise HTTPException(status_code=response.status_code, detail=error_detail)
            
            result = response.json()
            return {"reply": result["choices"][0]["message"]["content"]}
            
    except httpx.RequestError as e:
        raise HTTPException(status_code=500, detail=f"Request failed: {str(e)}")
