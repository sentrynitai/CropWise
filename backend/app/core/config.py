
import os
from pathlib import Path


# ==========================================
# PROJECT DIRECTORIES
# ==========================================

BASE_DIR = Path(__file__).resolve().parents[1]


# ==========================================
# MACHINE LEARNING MODEL CONFIGURATION
# ==========================================

DEFAULT_MODEL_PATH = (
    BASE_DIR / "models" / "crop_model.joblib"
)

MODEL_PATH = Path(
    os.getenv("MODEL_PATH", str(DEFAULT_MODEL_PATH))
).expanduser().resolve()


# ==========================================
# CORS CONFIGURATION
# ==========================================

DEFAULT_ORIGINS = [
    "http://localhost:5173",
    "http://127.0.0.1:5173",
    "http://localhost:3000",
    "http://localhost:5500",
    "http://127.0.0.1:5500",
]

ALLOWED_ORIGINS = [
    origin.strip().rstrip("/")
    for origin in os.getenv(
        "ALLOWED_ORIGINS",
        ",".join(DEFAULT_ORIGINS)
    ).split(",")
    if origin.strip()
]


# ==========================================
# APPLICATION SETTINGS
# ==========================================

APP_NAME = "Smart Crop Recommendation API"

APP_VERSION = "1.0.0"

DEBUG = (
    os.getenv("DEBUG", "false").lower() == "true"
)
