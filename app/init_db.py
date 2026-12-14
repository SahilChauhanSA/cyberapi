from app.database import engine
from app.models_db import Base

from app.models_db import Detection

import app.auth_models
#import app.detection_model

Base.metadata.create_all(bind=engine)

print("Database initialized.")