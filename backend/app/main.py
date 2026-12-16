from app.services.model_loader import load_model

from app.core.config import ALLOWED_ORIGINS, APP_NAME, APP_VERSION

import logging
import time

from app.core.logging_config import configure_logging

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from contextlib import asynccontextmanager
from app.services.model_loader import load_model

from app.routes import prediction

from app.core.exception_handlers import register_exception_handlers

@asynccontextmanager
async def lifespan(app: FastAPI):

    load_model()

    yield

configure_logging()

logger = logging.getLogger("smart_crop.api")

app = FastAPI(
    title=APP_NAME,
    description="AI-powered crop recommendation system",
    version=APP_VERSION,
    lifespan=lifespan
)

@app.on_event("startup")
def startup_event():
    load_model()

register_exception_handlers(app)


@app.middleware("http")
async def log_requests(request, call_next):

    start_time = time.perf_counter()

    try:
        response = await call_next(request)

        duration = (
            time.perf_counter() - start_time
        ) * 1000

        logger.info(
            "%s %s | Status: %s | Duration: %.2f ms",
            request.method,
            request.url.path,
            response.status_code,
            duration
        )

        return response

    except Exception:
        logger.exception(
            "Unexpected error: %s %s",
            request.method,
            request.url.path
        )
        raise


# Frontend development URLs
origins = [
    "http://localhost:3000",
    "http://localhost:5173",
    "http://127.0.0.1:5500"
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/")
def home():
    return {
        "message": "Smart Crop Recommendation API is running!"
    }


@app.get("/health")
def health():
    return {
        "status": "healthy"
    }


app.include_router(
    prediction.router,
    prefix="/api/v1",
    tags=["Crop Prediction"]
)