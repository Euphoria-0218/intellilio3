import logging
import requests
from app.core.config import settings
from app.schemas.error import ServiceUnavailableError

logger = logging.getLogger(__name__)

URL = settings.HEYGEN_BASE_URL
HEYGEN_API_KEY = settings.HEYGEN_API_KEY


class HeygenManager:
    @staticmethod
    def get_avatars():
        try:
            url = f"{URL}/v2/avatars"
            headers = {
                "accept": "application/json",
                "x-api-key": HEYGEN_API_KEY,
            }
            resp = requests.get(url, headers=headers)
            resp.raise_for_status()
            return resp.json()["data"]["avatars"]
        except Exception as e:
            logger.error(e)
            raise ServiceUnavailableError(
                f"Heygen get avatars service is unavailable:{e}"
            )

    @staticmethod
    def get_voices():
        try:
            url = f"{URL}/v2/voices"
            headers = {
                "accept": "application/json",
                "x-api-key": HEYGEN_API_KEY,
            }
            resp = requests.get(url, headers=headers)
            resp.raise_for_status()
            return resp.json()["data"]["voices"]
        except Exception as e:
            logger.error(e)
            raise ServiceUnavailableError(
                f"Heygen get voice service is unavailable:{e}"
            )

    @staticmethod
    def generate_video(video_inputs, dimension=None):
        try:
            url = f"{URL}/v2/video/generate"
            headers = {
                "accept": "application/json",
                "x-api-key": HEYGEN_API_KEY,
                "content-type": "application/json",
            }
            payload = {
                "video_inputs": video_inputs,
            }
            if dimension:
                payload["dimension"] = dimension
            resp = requests.post(url, headers=headers, json=payload)
            resp.raise_for_status()
            # Example response: { "error": null, "data": { "video_id": "xxx" } }
            return resp.json()["data"]["video_id"]
        except Exception as e:
            logger.error(e)
            raise ServiceUnavailableError(
                f"Heygen generate video service is unavailable:{e}"
            )

    @staticmethod
    def get_video_status(video_id):
        try:
            url = f"{URL}/v1/video_status.get"
            headers = {
                "accept": "application/json",
                "x-api-key": HEYGEN_API_KEY,
            }
            params = {"video_id": video_id}
            resp = requests.get(url, headers=headers, params=params)
            resp.raise_for_status()
            # status: "completed", "pending", "processing" etc.
            # video_url: present if completed
            data = resp.json()["data"]
            return {
                "status": data["status"],
                "video_url": data.get("video_url"),
                "thumbnail_url": data.get("thumbnail_url"),
                "error": data.get("error"),
            }
        except Exception as e:
            logger.error(e)
            raise ServiceUnavailableError(
                f"Heygen get video status service is unavailable:{e}"
            )
