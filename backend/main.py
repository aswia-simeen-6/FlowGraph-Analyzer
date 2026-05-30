# main.py

import logging
import os

from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from pydantic import ValidationError

from pipeline.models import PipelineRequest, PipelineResponse
from pipeline.parser import parse_pipeline

logger = logging.getLogger(__name__)

app = FastAPI(title="VectorShift Pipeline API", version="1.0.0")
origins = [
    "http://localhost:3000",                          # local dev
    os.getenv("FRONTEND_URL", ""),                    # Render frontend URL
]
app.add_middleware(
    CORSMiddleware,
    allow_origins=[o for o in origins if o],
    allow_credentials=True,
    allow_methods=["POST", "GET", "OPTIONS"],
    allow_headers=["Content-Type"],
)


@app.exception_handler(ValidationError)
async def validation_error_handler(_request: Request, exc: ValidationError) -> JSONResponse:
    """Return a readable 422 instead of FastAPI's default nested structure."""
    return JSONResponse(
        status_code=422,
        content={"detail": exc.errors()},
    )


@app.get("/")
def health_check():
    return {"status": "ok"}


@app.post("/pipelines/parse", response_model=PipelineResponse)
def parse(body: PipelineRequest):
    try:
        return parse_pipeline(body)
    except Exception as exc:  # pragma: no cover
        logger.exception("Unexpected error in parse_pipeline")
        return JSONResponse(status_code=500, content={"detail": str(exc)})

