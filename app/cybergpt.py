import requests
from app.database import SessionLocal
from app.models_db import ChatMemory

from app.cybergpt_context import get_context

from app.chat_memory import (
    save_chat,
    get_recent_chats
)

OLLAMA_URL = "http://localhost:11434/api/generate"
MODEL_NAME = "phi3:latest"


def clear_memory():

    db = SessionLocal()

    try:

        db.query(ChatMemory).delete()

        db.commit()

    finally:

        db.close()


def ask_cybergpt(question, username):

    try:

        dashboard_context = get_context()

        history_text = get_recent_chats(
    username,
    10
)

        full_prompt = f"""
You are CyberGPT, an Advanced Cyber Security Analyst.

Rules:
- Answer professionally.
- Use dashboard data when relevant.
- Remember previous conversation.
- Explain attacks, malware, CVEs, vulnerabilities, networking, SOC operations, threat intelligence, incident response, cloud security, web security and penetration testing.
- If the question is not cybersecurity related, still answer helpfully.

Dashboard Data:
{dashboard_context}

Previous Conversation:
{history_text}

Current Question:
{question}

Answer:
"""

        response = requests.post(
            OLLAMA_URL,
            json={
                "model": MODEL_NAME,
                "prompt": full_prompt,
                "stream": False
            },
            timeout=120
        )

        if response.status_code != 200:

            return f"Ollama Error: {response.text}"

        result = response.json()

        print("\nOLLAMA RESPONSE:")
        print(result)

        answer = result.get(
            "response",
            "No response received."
        )

        save_chat(
            username,
            question,
            answer
        )

        return answer

    except requests.exceptions.ConnectionError:

        return (
            "Cannot connect to Ollama.\n"
            "Make sure Ollama is running:\n"
            "ollama serve"
        )

    except Exception as e:

        return f"CyberGPT Error: {str(e)}"