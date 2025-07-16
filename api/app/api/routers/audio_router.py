from fastapi import APIRouter, UploadFile, File
from fastapi.responses import StreamingResponse, JSONResponse
from app.core.audio.tts import tts_streaming
from app.core.audio.utils.format_utils import validate_params, get_mime_type
from app.core.auth.token import UserPayloadDep
from app.schemas.response import ResponseModel
from app.tasks.task_audio import asr_task
from app.core.audio.audio_to_text import audio_to_text
import logging
import json
import asyncio
from pydantic import BaseModel

logger = logging.getLogger(__name__)


class TTSStreamRequest(BaseModel):
    text: str
    model: str = "cosyvoice-v2"
    voice: str = "longxiaochun_v2"
    format: str = "wav"  # 支持 'wav', 'pcm', 'mp3'


audio_router = APIRouter(prefix="/audio", tags=["audio"])


# 语音合成流式接口
@audio_router.post("/tts/stream")
async def tts_stream(
    payload: UserPayloadDep,
    text: str,
    model: str = "cosyvoice-v2",
    voice: str = "longxiaochun_v2",
    format: str = "wav",  # 新增格式参数
):
    """
    流式TTS接口 - 生成语音并流式返回
    支持自定义模型和语音参数，以及音频格式

    Args:
        text: 要合成的文本
        model: TTS模型 (cosyvoice-v1, cosyvoice-v2)
        voice: 语音类型 (longwan, longxian, longxiaoxia, longxiaochun_v2, longyuan)
        format: 音频格式 (wav, pcm, mp3) - wav格式可以直接在浏览器中播放
    """
    try:
        # 验证输入
        if not text or not text.strip():
            return StreamingResponse(
                iter(
                    [
                        json.dumps(
                            {"event": "error", "data": {"error": "Text is required"}},
                            ensure_ascii=True,
                        )
                        + "\n"
                    ]
                ),
                media_type="text/plain",
            )

        # 文本长度限制
        max_text_length = 1000
        if len(text) > max_text_length:
            text = text[:max_text_length]
            logger.warning(f"Text truncated to {max_text_length} characters")

        user_id = payload.get("user_id", "anonymous") if payload else "anonymous"
        logger.info(
            f"Starting TTS stream for user {user_id}, model={model}, voice={voice}, format={format}, text length: {len(text)}"
        )

        # 验证参数
        validated_params = validate_params(model, voice, format)
        model = validated_params["model"]
        voice = validated_params["voice"]
        format = validated_params["format"]

        async def generate_audio_stream():
            try:
                # 发送开始事件
                yield json.dumps(
                    {
                        "event": "start",
                        "data": {
                            "text": text,
                            "model": model,
                            "voice": voice,
                            "format": format,
                            "timestamp": asyncio.get_event_loop().time(),
                            "message": f"Starting TTS synthesis in {format.upper()} format",
                        },
                    },
                    ensure_ascii=True,
                ) + "\n"

                audio_chunks_sent = 0
                total_audio_size = 0

                # 生成音频流，使用指定的格式
                async for audio_chunk in tts_streaming(
                    text, model=model, voice=voice, format_type=format
                ):
                    if audio_chunk:
                        audio_chunks_sent += 1
                        total_audio_size += len(audio_chunk)

                        yield json.dumps(
                            {
                                "event": "audio_chunk",
                                "data": {
                                    "audio": audio_chunk,
                                    "chunk_index": audio_chunks_sent,
                                    "chunk_size": len(audio_chunk),
                                    "format": format,
                                    "mime_type": get_mime_type(format),
                                },
                            },
                            ensure_ascii=True,
                        ) + "\n"

                        # 适度控制发送速度
                        if audio_chunks_sent % 3 == 0:  # WAV格式数据块更大，减少延迟
                            await asyncio.sleep(0.005)

                # 发送结束事件
                yield json.dumps(
                    {
                        "event": "end",
                        "data": {
                            "total_chunks": audio_chunks_sent,
                            "total_audio_size": total_audio_size,
                            "format": format,
                            "mime_type": get_mime_type(format),
                            "message": "TTS synthesis completed successfully",
                            "usage_info": f"Generated {audio_chunks_sent} {format.upper()} chunks",
                        },
                    },
                    ensure_ascii=True,
                ) + "\n"

                logger.info(
                    f"TTS stream completed for user {user_id}, sent {audio_chunks_sent} chunks, total size: {total_audio_size}, format: {format}"
                )

            except Exception as e:
                logger.error(f"Error in TTS stream generation: {e}")
                yield json.dumps(
                    {
                        "event": "error",
                        "data": {"error": str(e), "error_type": type(e).__name__},
                    },
                    ensure_ascii=True,
                ) + "\n"

        return StreamingResponse(
            generate_audio_stream(),
            media_type="text/plain; charset=utf-8",
            headers={
                "Cache-Control": "no-cache",
                "Connection": "keep-alive",
                "X-Accel-Buffering": "no",  # 禁用nginx缓冲
                "Content-Encoding": "identity",  # 禁用压缩
            },
        )

    except Exception as e:
        logger.error(f"TTS stream endpoint error: {e}")

        # 返回错误响应
        async def error_stream():
            yield json.dumps(
                {
                    "event": "error",
                    "data": {"error": str(e), "error_type": type(e).__name__},
                },
                ensure_ascii=True,
            ) + "\n"

        return StreamingResponse(
            error_stream(), media_type="text/plain", status_code=500
        )


# 语音识别异步接口
@audio_router.post("/asr")
async def asr(file: UploadFile = File(...)):
    file_bytes = await file.read()
    task = asr_task.delay(file_bytes)
    return JSONResponse({"task_id": task.id})


# 语音识别结果查询
@audio_router.get("/asr/result/{task_id}")
async def asr_result(task_id: str):
    try:
        from app.tasks.celery_app import celery_app

        result = celery_app.AsyncResult(task_id)
        if result.ready():
            return ResponseModel.success(
                data={"text": result.result}, msg="语音识别成功"
            )
        else:
            return ResponseModel.success(data={"status": "pending"}, msg="语音识别中")
    except Exception as e:
        logger.error(f"Error fetching ASR result for task {task_id}: {e}")
        return ResponseModel.error(msg="服务器内部错误", code=500)


@audio_router.post("/asr/instant")
async def asr_instant(
    file: UploadFile = File(...),
):
    file_bytes = await file.read()
    try:
        text = await audio_to_text(file_bytes)
        return ResponseModel.success(data={"text": text}, msg="语音识别成功")
    except Exception as e:
        return ResponseModel.error(msg="语音识别失败", code=500)
