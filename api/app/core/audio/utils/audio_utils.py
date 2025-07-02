"""
音频处理工具函数 - 简化版（无线程池）
"""
import io
import wave
import base64
import logging
from app.core.audio.utils.config import TTSConfig

logger = logging.getLogger(__name__)

def pcm_to_wav(pcm_data: bytes) -> bytes:
    """PCM转WAV"""
    try:
        wav_buffer = io.BytesIO()
        with wave.open(wav_buffer, 'wb') as wav_file:
            wav_file.setnchannels(TTSConfig.CHANNELS)
            wav_file.setsampwidth(TTSConfig.SAMPLE_WIDTH)
            wav_file.setframerate(TTSConfig.SAMPLE_RATE)
            wav_file.writeframes(pcm_data)
        
        wav_data = wav_buffer.getvalue()
        wav_buffer.close()
        return wav_data
    except Exception as e:
        logger.error(f"PCM to WAV conversion error: {e}")
        return pcm_data

def encode_audio(audio_data: bytes) -> str:
    """Base64编码音频"""
    try:
        return base64.b64encode(audio_data).decode('ascii')
    except Exception as e:
        logger.error(f"Audio encoding error: {e}")
        raise

def validate_audio_data(audio_data: bytes, format_type: str) -> bool:
    """验证音频数据"""
    if not audio_data or len(audio_data) < 100:
        return False
    
    if format_type.lower() == 'wav':
        return audio_data[:4] == b'RIFF' and b'WAVE' in audio_data[:12]
    elif format_type.lower() == 'mp3':
        return (audio_data[:3] == b'ID3' or 
                audio_data[:2] == b'\xff\xfb' or 
                audio_data[:2] == b'\xff\xfa')
    return True

def cleanup_thread_pool():
    """空函数，保持兼容性"""
    logger.info("No thread pool to clean up") 