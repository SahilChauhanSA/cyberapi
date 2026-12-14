from app.database import engine
from app.models_db import Base
import app.auth_models

Base.metadata.create_all(
    bind=engine
)

print("User table created!")