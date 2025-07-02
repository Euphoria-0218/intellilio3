from app.tasks.celery_app import celery_app
from app.core.audio.audio_to_text import audio_to_text

@celery_app.task
def asr_task(file_bytes: bytes):
    import asyncio
    return asyncio.run(audio_to_text(file_bytes))
