import httpx
from app.core.config import settings

async def audio_to_text(file_bytes: bytes) -> str:
    # 硅基流动ASR
    url = 'https://api.siliconflow.cn/v1/audio/transcriptions'  # 示例接口
    headers = {"Authorization": f"Bearer {settings.SILICONFLOW_API_KEY}"}
    files = {"file": ("audio.wav", file_bytes, "audio/wav")}
    data = {"model": 'FunAudioLLM/SenseVoiceSmall'}
    async with httpx.AsyncClient(timeout=60) as client:
        resp = await client.post(url, headers=headers, files=files, data=data)
        resp.raise_for_status()
        return resp.json().get("text", "")


