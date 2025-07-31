import os
import requests

HEYGEN_API_KEY = os.getenv("HEYGEN_API_KEY", "YOUR_HEYGEN_API_KEY")

BASE_URL = "https://api.heygen.com"

def get_avatars():
    url = f"{BASE_URL}/v2/avatars"
    headers = {
        "accept": "application/json",
        "x-api-key": HEYGEN_API_KEY,
    }
    resp = requests.get(url, headers=headers)
    resp.raise_for_status()
    return resp.json()["data"]["avatars"]

def get_voices():
    url = f"{BASE_URL}/v2/voices"
    headers = {
        "accept": "application/json",
        "x-api-key": HEYGEN_API_KEY,
    }
    resp = requests.get(url, headers=headers)
    resp.raise_for_status()
    return resp.json()["data"]["voices"]

def generate_video(video_inputs, dimension=None):
    url = f"{BASE_URL}/v2/video/generate"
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

def get_video_status(video_id):
    url = f"{BASE_URL}/v1/video_status.get"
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