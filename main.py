import os
import uuid
from typing import Dict, List

from dotenv import load_dotenv
from fastapi import FastAPI, HTTPException
from fastapi.staticfiles import StaticFiles
from fastapi.responses import FileResponse
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

from langchain_openai import ChatOpenAI
from langchain_core.output_parsers import StrOutputParser
from langchain_core.messages import HumanMessage, AIMessage, SystemMessage

load_dotenv()

# ─────────────────────────────────────────────
#  App Setup
# ─────────────────────────────────────────────
app = FastAPI(title="AI Chatbot API", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ─────────────────────────────────────────────
#  LangChain / OpenAI Setup
# ─────────────────────────────────────────────
llm = ChatOpenAI(model="gpt-4o-mini")
output_parser = StrOutputParser()

SYSTEM_MESSAGE = (
    "You are an expert AI Engineer with deep knowledge in machine learning, "
    "deep learning, LLMs, LangChain, and modern AI tooling. "
    "Provide clear, concise, and helpful answers. "
    "Use markdown formatting where appropriate (code blocks, lists, headings)."
)

# ─────────────────────────────────────────────
#  In-Memory Session Storage  (no DB needed)
#  Structure: { session_id: { "title": str, "messages": [{"role", "content"}] } }
# ─────────────────────────────────────────────
sessions: Dict[str, dict] = {}


# ─────────────────────────────────────────────
#  Pydantic Models
# ─────────────────────────────────────────────
class ChatRequest(BaseModel):
    session_id: str
    message: str


class ChatResponse(BaseModel):
    response: str
    session_id: str


class SessionInfo(BaseModel):
    session_id: str
    title: str
    message_count: int


# ─────────────────────────────────────────────
#  Session Endpoints
# ─────────────────────────────────────────────
@app.post("/api/session/new", response_model=SessionInfo)
def create_session():
    """Create a brand-new chat session."""
    session_id = str(uuid.uuid4())
    sessions[session_id] = {"title": "New Chat", "messages": []}
    return SessionInfo(session_id=session_id, title="New Chat", message_count=0)


@app.get("/api/sessions", response_model=List[SessionInfo])
def list_sessions():
    """Return all active sessions."""
    return [
        SessionInfo(
            session_id=sid,
            title=data["title"],
            message_count=len(data["messages"]),
        )
        for sid, data in sessions.items()
    ]


@app.get("/api/session/{session_id}/history")
def get_history(session_id: str):
    """Return the full message history for a session."""
    if session_id not in sessions:
        raise HTTPException(status_code=404, detail="Session not found")
    return {
        "session_id": session_id,
        "title": sessions[session_id]["title"],
        "messages": sessions[session_id]["messages"],
    }


@app.delete("/api/session/{session_id}")
def delete_session(session_id: str):
    """Delete a session entirely."""
    if session_id not in sessions:
        raise HTTPException(status_code=404, detail="Session not found")
    del sessions[session_id]
    return {"message": "Session deleted", "session_id": session_id}


@app.patch("/api/session/{session_id}/clear")
def clear_session(session_id: str):
    """Clear all messages in a session but keep it alive."""
    if session_id not in sessions:
        raise HTTPException(status_code=404, detail="Session not found")
    sessions[session_id]["messages"] = []
    sessions[session_id]["title"] = "New Chat"
    return {"message": "Session cleared", "session_id": session_id}


# ─────────────────────────────────────────────
#  Chat Endpoint
# ─────────────────────────────────────────────
@app.post("/api/chat", response_model=ChatResponse)
def chat(request: ChatRequest):
    """Send a message and get an AI response within a session."""
    if request.session_id not in sessions:
        raise HTTPException(status_code=404, detail="Session not found. Create one first.")

    session = sessions[request.session_id]
    history = session["messages"]

    # Build full message list: system prompt + history + new user message
    lc_messages = [SystemMessage(content=SYSTEM_MESSAGE)]
    for msg in history:
        if msg["role"] == "user":
            lc_messages.append(HumanMessage(content=msg["content"]))
        else:
            lc_messages.append(AIMessage(content=msg["content"]))
    lc_messages.append(HumanMessage(content=request.message))

    # Call OpenAI via LangChain
    raw_response = llm.invoke(lc_messages)
    response_text = output_parser.invoke(raw_response)

    # Persist the exchange in session
    history.append({"role": "user", "content": request.message})
    history.append({"role": "assistant", "content": response_text})

    # Auto-title from first user message
    if len(history) == 2:
        session["title"] = request.message[:50] + ("..." if len(request.message) > 50 else "")

    return ChatResponse(response=response_text, session_id=request.session_id)


# ─────────────────────────────────────────────
#  Serve Built React App (production)
# ─────────────────────────────────────────────
FRONTEND_DIST = os.path.join(os.path.dirname(__file__), "frontend", "dist")

if os.path.exists(FRONTEND_DIST):
    app.mount("/assets", StaticFiles(directory=os.path.join(FRONTEND_DIST, "assets")), name="assets")

    @app.get("/")
    def root():
        return FileResponse(os.path.join(FRONTEND_DIST, "index.html"))

    @app.get("/{full_path:path}")
    def spa_fallback(full_path: str):
        """Return index.html for any non-API route (React Router support)."""
        index = os.path.join(FRONTEND_DIST, "index.html")
        if os.path.exists(index):
            return FileResponse(index)
        raise HTTPException(status_code=404, detail="Frontend not built. Run: cd frontend && npm run build")


# ─────────────────────────────────────────────
#  Entry Point
# ─────────────────────────────────────────────
if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
