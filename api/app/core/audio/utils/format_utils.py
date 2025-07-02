"""
格式处理工具函数
"""
from dashscope.audio.tts_v2 import AudioFormat

from app.core.audio.utils.config import TTSConfig


def get_audio_format(format_type: str) -> AudioFormat:
    """获取音频格式"""
    format_map = {
        'pcm': AudioFormat.PCM_22050HZ_MONO_16BIT,
        'wav': AudioFormat.PCM_22050HZ_MONO_16BIT,
        'mp3': AudioFormat.MP3_22050HZ_MONO_256KBPS
    }
    return format_map.get(format_type.lower(), AudioFormat.PCM_22050HZ_MONO_16BIT)

def get_mime_type(format_type: str) -> str:
    """获取MIME类型"""
    mime_types = {
        'wav': 'audio/wav',
        'mp3': 'audio/mpeg',
        'pcm': 'audio/pcm'
    }
    return mime_types.get(format_type.lower(), 'audio/wav')

def validate_params(model: str, voice: str, format_type: str) -> dict:
    """验证参数"""
    result = {}
    
    if model not in TTSConfig.MODELS:
        result['model'] = TTSConfig.DEFAULT_MODEL
    else:
        result['model'] = model
        
    if voice not in TTSConfig.VOICES:
        result['voice'] = TTSConfig.DEFAULT_VOICE
    else:
        result['voice'] = voice
        
    if format_type not in TTSConfig.FORMATS:
        result['format'] = TTSConfig.DEFAULT_FORMAT
    else:
        result['format'] = format_type
        
    return result 