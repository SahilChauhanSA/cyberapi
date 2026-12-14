from app.database import SessionLocal
from app.auth_models import User

def get_user(username):
    db = SessionLocal()

    user = db.query(User).filter(User.username == username).first()

    db.close()

    return user

def create_user(username, password, role = "viewer"):

    db = SessionLocal()

    user = User(
        username=username,
        password=password,
        role=role
    )

    db.add(user)

    db.commit()

    db.refresh(user)

    db.close()

    return user
