import logging

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

async def log_auth_attempt(username: str, success: bool, ip: str):
    logger.info(
        f"访问请求 - 用户名: {username}, 成功: {success}, IP: {ip}"
    )