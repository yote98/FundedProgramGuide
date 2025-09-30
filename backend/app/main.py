from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, HttpUrl
from typing import Any, Dict, List
import asyncio

from .scraper import scrape_page
from .supabase_client import get_supabase_client


class ScrapeRequest(BaseModel):
    url: HttpUrl


app = FastAPI(title="Web Scraper API", version="0.1.0")

# CORS - adjust origins as needed
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/health")
async def health() -> Dict[str, str]:
    return {"status": "ok"}


@app.post("/scrape")
async def scrape(req: ScrapeRequest) -> Dict[str, Any]:
    try:
        scraped = await scrape_page(str(req.url))
    except Exception as exc:  # noqa: BLE001
        raise HTTPException(status_code=500, detail=f"Scrape failed: {exc}") from exc

    # Persist to Supabase if configured
    supabase = get_supabase_client(optional=True)
    record = None
    if supabase is not None:
        try:
            insert_data = {
                "url": scraped["url"],
                "title": scraped.get("title"),
                "html": scraped.get("html"),
            }
            result = supabase.table("scrapes").insert(insert_data).execute()
            record = (result.data or [None])[0]
        except Exception as exc:  # noqa: BLE001
            # Non-fatal if Supabase is not available or insertion fails
            record = None

    return {"scraped": scraped, "record": record}


@app.get("/scrapes")
async def list_scrapes() -> Dict[str, List[Dict[str, Any]]]:
    supabase = get_supabase_client(optional=True)
    if supabase is None:
        return {"scrapes": []}

    try:
        result = supabase.table("scrapes").select("*").order("created_at", desc=True).limit(50).execute()
        return {"scrapes": result.data or []}
    except Exception as exc:  # noqa: BLE001
        raise HTTPException(status_code=500, detail=f"Failed to fetch scrapes: {exc}") from exc


if __name__ == "__main__":
    import uvicorn

    uvicorn.run("app.main:app", host="0.0.0.0", port=8000, reload=True)

