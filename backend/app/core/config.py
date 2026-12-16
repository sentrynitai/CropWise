
import os
from pathlib import Path

# Main application directory
BASE_DIR = Path(__file__).resolve().parents[1]

# ML model location
DEFAULT_MODEL_PATH = (
    BASE_DIR / "models" / "crop_model.joblib"
)

MODEL_PATH = Path(
    os.getenv("MODEL_PATH", str(DEFAULT_MODEL_PATH))
)

# Frontend allowed origins
DEFAULT_ORIGINS = [
    "http://localhost:3000",
    "http://localhost:5173",
    "http://127.0.0.1:5173",
    "http://localhost:5500",
    "http://127.0.0.1:5500",
]

ALLOWED_ORIGINS = [
    origin.strip()
    for origin in os.getenv(
        "ALLOWED_ORIGINS",
        ",".join(DEFAULT_ORIGINS)
    ).split(",")
    if origin.strip()
]

# Application settings
APP_NAME = "Smart Crop Recommendation API"
APP_VERSION = "1.0.0"
DEBUG = os.getenv("DEBUG", "false").lower() == "true"
