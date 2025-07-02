"""
TTS 核心配置
简化版本，只包含必要配置
"""
from typing import Dict
from dashscope.audio.tts_v2 import AudioFormat

class TTSConfig:
    """TTS核心配置"""
    
    # 默认参数
    DEFAULT_MODEL = 'cosyvoice-v2'
    DEFAULT_VOICE = 'longxiaochun_v2'
    DEFAULT_FORMAT = 'wav'
    
    # 支持的参数
    MODELS = ['cosyvoice-v1', 'cosyvoice-v2']
    VOICES = ['longwan', 'longxian', 'longxiaoxia', 'longxiaochun_v2', 'longyuan']
    FORMATS = ['wav', 'pcm', 'mp3']
    
    # 音频设置
    SAMPLE_RATE = 22050
    CHANNELS = 1
    SAMPLE_WIDTH = 2
    
    # 处理设置
    MAX_TEXT_LENGTH = 1000
    CHUNK_DURATION = 0.5
    THREAD_POOL_WORKERS = 4
    
    @classmethod
    def get_audio_format(cls, format_type: str) -> AudioFormat:
        """根据格式类型获取AudioFormat"""
        format_map = {
            'pcm': AudioFormat.PCM_22050HZ_MONO_16BIT,
            'wav': AudioFormat.PCM_22050HZ_MONO_16BIT,  # WAV通过PCM转换
            'mp3': AudioFormat.MP3_22050HZ_MONO
        }
        return format_map.get(format_type.lower(), AudioFormat.PCM_22050HZ_MONO_16BIT)
    
    @classmethod
    def get_mime_type(cls, format_type: str) -> str:
        """获取音频格式对应的MIME类型"""
        mime_types = {
            'wav': 'audio/wav',
            'mp3': 'audio/mpeg',
            'pcm': 'audio/pcm'
        }
        return mime_types.get(format_type.lower(), 'audio/wav')
    
    @classmethod
    def validate_parameters(cls, model: str, voice: str, format_type: str) -> Dict[str, str]:
        """验证并修正参数"""
        result = {}
        
        if model not in cls.MODELS:
            result['model'] = cls.DEFAULT_MODEL
        else:
            result['model'] = model
            
        if voice not in cls.VOICES:
            result['voice'] = cls.DEFAULT_VOICE
        else:
            result['voice'] = voice
            
        if format_type not in cls.FORMATS:
            result['format'] = cls.DEFAULT_FORMAT
        else:
            result['format'] = format_type
            
        return result
    
    @classmethod
    def get_chunk_size(cls) -> int:
        """计算音频块大小"""
        return int(cls.SAMPLE_RATE * cls.SAMPLE_WIDTH * cls.CHUNK_DURATION) 