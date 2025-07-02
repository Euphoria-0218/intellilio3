"""
简化的TTS核心模块（无线程池版本）
"""
import asyncio
import logging
from typing import AsyncGenerator
from dashscope.audio.tts_v2 import SpeechSynthesizer
import dashscope
from app.core.audio.stream_handler import TTSStreamCallback
from app.core.audio.utils.audio_utils import cleanup_thread_pool, encode_audio, validate_audio_data
from app.core.audio.utils.format_utils import get_audio_format, validate_params
from app.core.audio.utils.text_utils import clean_text, split_text, validate_encoding
from app.core.config import settings

logger = logging.getLogger(__name__)
dashscope.api_key = settings.TONGYI_QWEN_API_KEY

async def tts_streaming(
    text: str, 
    model: str = 'cosyvoice-v2', 
    voice: str = 'longxiaochun_v2',
    format_type: str = 'wav'
) -> AsyncGenerator[str, None]:
    """
    简化的TTS流式接口（无线程池版本）
    
    Args:
        text: 要合成的文本
        model: TTS模型
        voice: 语音类型  
        format_type: 输出格式
        
    Yields:
        Base64编码的音频数据块
    """
    # 清理文本
    cleaned_text = clean_text(text)
    if not cleaned_text:
        logger.warning("No valid text for synthesis")
        return
    
    # 验证参数
    params = validate_params(model, voice, format_type)
    
    logger.info(f"TTS synthesis - Model: {params['model']}, Voice: {params['voice']}, "
               f"Format: {params['format']}, Text length: {len(cleaned_text)}")
    
    try:
        # 创建回调处理器
        convert_to_wav = (params['format'] == 'wav')
        callback = TTSStreamCallback(convert_to_wav=convert_to_wav)
        
        # 创建合成器
        synthesizer = SpeechSynthesizer(
            model=params['model'],
            voice=params['voice'],
            format=get_audio_format(params['format']),
            callback=callback,
        )
        
        # 分割并发送文本
        segments = split_text(cleaned_text)
        await _send_text_segments(synthesizer, segments)
        
        # 处理音频流
        chunk_count = 0
        while True:
            chunk = await callback.get_chunk()
            if chunk is None:
                break
                
            if not isinstance(chunk, bytes) or len(chunk) == 0:
                continue
                
            if not validate_audio_data(chunk, params['format']):
                continue
                
            try:
                # 直接同步编码（速度很快）
                encoded = encode_audio(chunk)
                chunk_count += 1
                yield encoded
            except Exception as e:
                logger.error(f"Encoding error: {e}")
                continue
        
        logger.info(f"TTS completed - {chunk_count} chunks")
        
    except Exception as e:
        logger.error(f"TTS synthesis error: {e}")
        # 简单备用方案
        async for fallback_chunk in _fallback_synthesis(cleaned_text):
            yield fallback_chunk

async def _send_text_segments(synthesizer: SpeechSynthesizer, segments: list):
    """发送文本段落"""
    try:
        for i, segment in enumerate(segments):
            if not validate_encoding(segment):
                logger.error(f"Invalid encoding in segment {i+1}")
                continue
                
            synthesizer.streaming_call(segment)
            await asyncio.sleep(0.1)
        
        synthesizer.streaming_complete()
        
    except Exception as e:
        logger.error(f"Error sending segments: {e}")
        raise

async def _fallback_synthesis(text: str) -> AsyncGenerator[str, None]:
    """备用合成方案"""
    try:
        logger.info("Using fallback synthesis")
        callback = TTSStreamCallback(convert_to_wav=True)
        synthesizer = SpeechSynthesizer(
            model='cosyvoice-v2',
            voice='longwan',
            format=get_audio_format('wav'),
            callback=callback,
        )
        
        fallback_text = text[:300] if len(text) > 300 else text
        synthesizer.streaming_call(fallback_text)
        synthesizer.streaming_complete()
        
        while True:
            chunk = await callback.get_chunk(timeout=15.0)
            if chunk is None:
                break
            if isinstance(chunk, bytes) and len(chunk) > 0:
                try:
                    encoded = encode_audio(chunk)
                    yield encoded
                except:
                    break
                    
    except Exception as e:
        logger.error(f"Fallback synthesis failed: {e}")

def cleanup_tts_resources():
    """清理TTS资源"""
    cleanup_thread_pool()
    logger.info("TTS resources cleaned up")
