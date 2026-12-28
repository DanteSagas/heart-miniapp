"""Backend: віддає статичний Mini App. Дані користувача не приймає."""
from pathlib import Path

from fastapi import FastAPI, Request
from fastapi.staticfiles import StaticFiles

app = FastAPI(docs_url=None, redoc_url=None, openapi_url=None)


@app.middleware("http")
async def revalidate(request: Request, call_next):
    response = await call_next(request)
    # щоб Telegram не тримав стару версію в кеші
    response.headers["Cache-Control"] = "no-cache"
    return response


@app.get("/health")
async def health() -> dict[str, str]:
    return {"status": "ok"}


# монтуємо останнім, щоб не перекрити /health
app.mount("/", StaticFiles(directory=Path(__file__).parent / "frontend", html=True))
