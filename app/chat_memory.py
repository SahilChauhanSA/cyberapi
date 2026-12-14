from app.database import SessionLocal
from app.models_db import ChatMemory


def save_chat(
    username,
    question,
    answer
):

    db = SessionLocal()

    try:

        chat = ChatMemory(

            username=username,

            question=question,

            answer=answer

        )

        db.add(chat)

        db.commit()

    finally:

        db.close()


def get_recent_chats(
    username,
    limit=10
):

    db = SessionLocal()

    try:

        chats = (

            db.query(ChatMemory)

            .filter(
                ChatMemory.username == username
            )

            .order_by(
                ChatMemory.id.desc()
            )

            .limit(limit)

            .all()

        )

        chats.reverse()

        history = ""

        for row in chats:

            history += f"""
User: {row.question}

CyberGPT: {row.answer}

"""

        return history

    finally:

        db.close()


def clear_memory():

    db = SessionLocal()

    try:

        db.query(
            ChatMemory
        ).delete()

        db.commit()

    finally:

        db.close()