"""Blue's API server. Forwards chat requests to a configured OpenAI-compatible API."""
from __future__ import annotations

import os
from typing import Literal

import httpx
from dotenv import load_dotenv
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

load_dotenv()

API_URL = os.getenv("AI_API_URL", "https://api.openai.com/v1").rstrip("/")
API_KEY = os.getenv("AI_API_KEY", "")
MODEL = os.getenv("AI_MODEL", "gpt-4o-mini")
PORT = int(os.getenv("PORT", "8080"))
origins = [origin.strip() for origin in os.getenv(
    "CORS_ORIGINS", "http://localhost:5173,http://127.0.0.1:5173"
).split(",") if origin.strip()]

app = FastAPI(title="Blue API", version="0.1.0", description="Chat and code assistance API")
app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=False,
    allow_methods=["GET", "POST"],
    allow_headers=["Content-Type"],
)

Language = Literal[
    "general", "python", "javascript", "typescript", "java", "cpp", "go",
    "rust", "html", "css", "jsx"
]

class ChatRequest(BaseModel):
    message: str = Field(min_length=1, max_length=20_000)
    language: Language = "general"
    history: list[dict[str, str]] = Field(default_factory=list, max_length=30)

class ChatResponse(BaseModel):
    reply: str
    model: str

@app.get("/api/health")
def health() -> dict[str, str | bool]:
    return {"ok": True, "configured": bool(API_KEY), "model": MODEL}

@app.post("/api/chat", response_model=ChatResponse)
async def chat(body: ChatRequest) -> ChatResponse:
    if not API_KEY:
        raise HTTPException(status_code=503, detail="AI provider is not configured. Set AI_API_KEY in blue/api/.env.")

    # Accept only ordinary user/assistant history entries and cap content sizes.
    messages: list[dict[str, str]] = [{
        "role": "system",
        "content": (
            "You are Blue, a helpful chat and coding assistant. Be clear about uncertainty. "
            "When a programming language is specified, use it for code examples. "
            "Never claim generated code was executed or tested unless it actually was. "
            f"Requested language: {body.language}."
        ),
    }]
    for item in body.history[-20:]:
        role, content = item.get("role"), item.get("content", "")
        if role in {"user", "assistant"} and isinstance(content, str):
            messages.append({"role": role, "content": content[:20_000]})
    messages.append({"role": "user", "content": body.message})

    try:
        async with httpx.AsyncClient(timeout=httpx.Timeout(90.0, connect=10.0)) as client:
            response = await client.post(
                f"{API_URL}/chat/completions",
                headers={"Authorization": f"Bearer {API_KEY}", "Content-Type": "application/json"},
                json={"model": MODEL, "messages": messages, "temperature": 0.3},
            )
        response.raise_for_status()
        payload = response.json()
        reply = payload["choices"][0]["message"]["content"]
        if not isinstance(reply, str) or not reply.strip():
            raise ValueError("Provider returned an empty response")
        return ChatResponse(reply=reply, model=MODEL)
    except httpx.TimeoutException as exc:
        raise HTTPException(status_code=504, detail="The AI provider timed out.") from exc
    except httpx.HTTPStatusError as exc:
        # Do not expose provider response bodies, which may contain sensitive details.
        raise HTTPException(status_code=502, detail=f"AI provider returned HTTP {exc.response.status_code}.") from exc
    except (httpx.RequestError, KeyError, IndexError, ValueError) as exc:
        raise HTTPException(status_code=502, detail="Could not read a valid response from the AI provider.") from exc
