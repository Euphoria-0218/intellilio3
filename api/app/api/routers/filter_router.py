import asyncio
from fastapi import APIRouter, HTTPException, Request
from app.core.security.filter import DFAFilter
import logging
from app.core.config import settings
from concurrent.futures import ThreadPoolExecutor

logger = logging.getLogger(__name__)
logger.setLevel(logging.ERROR)

filter_router = APIRouter()

filter = DFAFilter()
filter.load_keywords_from_file("./app/core/security/keywords.txt")


@filter_router.post("/filter")
async def filter_route(request: Request, apikey: str, messgae: str):
    if apikey != settings.SERVER_APIKEY:
        raise HTTPException(status_code=401, detail="Invalid apikey")
    try:
        loop = asyncio.get_running_loop()
        executor = ThreadPoolExecutor()
        response = await loop.run_in_executor(
                                        executor, 
                                        filter.has_keyword,
                                        messgae 
                                        )
    except Exception as e:
        logger.error(f"Error occurred: {e}")
        response = False
    return response
