from collections.abc import AsyncIterator
from contextlib import asynccontextmanager
from datetime import datetime, timezone

from fastapi import FastAPI, HTTPException, Request, WebSocket, WebSocketDisconnect
from fastapi.exceptions import RequestValidationError
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse

from app.core.logging_config import configure_logging, get_logger
from app.middleware.request_logging import RequestLoggingMiddleware

configure_logging()
logger = get_logger("app.main")
ws_logger = get_logger("app.ws")


@asynccontextmanager
async def lifespan(_app: FastAPI) -> AsyncIterator[None]:
    logger.info("Starting Real-Time Lecture Companion backend")
    try:
        yield
    finally:
        logger.info("Shutting down Real-Time Lecture Companion backend")


app = FastAPI(title="Real-Time Lecture Companion", lifespan=lifespan)

ALLOWED_ORIGINS = [
    "http://localhost:5173",
    "http://127.0.0.1:5173",
]

app.add_middleware(RequestLoggingMiddleware)
app.add_middleware(
    CORSMiddleware,
    allow_origins=ALLOWED_ORIGINS,
    allow_credentials=False,
    allow_methods=["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allow_headers=["*"],
)


@app.exception_handler(HTTPException)
async def http_exception_handler(
    request: Request, exc: HTTPException
) -> JSONResponse:
    logger.warning(
        "HTTPException on %s %s: status=%d",
        request.method,
        request.url.path,
        exc.status_code,
    )
    return JSONResponse(
        status_code=exc.status_code,
        content={
            "error": "request_error",
            "message": exc.detail if isinstance(exc.detail, str) else "Request failed",
            "path": request.url.path,
        },
    )


@app.exception_handler(RequestValidationError)
async def validation_exception_handler(
    request: Request, _exc: RequestValidationError
) -> JSONResponse:
    logger.warning("Validation error on %s %s", request.method, request.url.path)
    return JSONResponse(
        status_code=422,
        content={
            "error": "validation_error",
            "message": "Invalid request parameters.",
            "path": request.url.path,
        },
    )


@app.exception_handler(Exception)
async def unhandled_exception_handler(
    request: Request, _exc: Exception
) -> JSONResponse:
    # Log full details server-side only; never expose stack traces to clients.
    logger.exception(
        "Unhandled server error on %s %s", request.method, request.url.path
    )
    return JSONResponse(
        status_code=500,
        content={
            "error": "internal_server_error",
            "message": "An unexpected error occurred. Please try again later.",
            "path": request.url.path,
        },
    )


@app.get("/health")
def health_check() -> dict[str, str]:
    return {
        "status": "healthy",
        "application": "Real-Time Lecture Companion",
    }


@app.websocket("/ws")
async def websocket_endpoint(websocket: WebSocket) -> None:
    client_host = websocket.client.host if websocket.client else "unknown"
    await websocket.accept()
    ws_logger.info("WebSocket connected from %s", client_host)

    try:
        await websocket.send_json(
            {
                "type": "welcome",
                "message": "Connected to Real-Time Lecture Companion WebSocket",
                "timestamp": datetime.now(timezone.utc).isoformat(),
            }
        )

        while True:
            raw_text = await websocket.receive_text()
            await websocket.send_json(
                {
                    "type": "echo",
                    "message": raw_text,
                    "timestamp": datetime.now(timezone.utc).isoformat(),
                }
            )
    except WebSocketDisconnect as exc:
        ws_logger.info(
            "WebSocket disconnected from %s (code=%s)", client_host, exc.code
        )
    except Exception:
        ws_logger.exception("WebSocket error for client %s", client_host)
        try:
            await websocket.close(code=1011)
        except Exception:
            ws_logger.debug("WebSocket already closed for %s", client_host)