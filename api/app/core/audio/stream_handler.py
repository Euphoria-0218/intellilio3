"""
简化的TTS流式回调处理器（无线程池版本）
"""
import asyncio
import logging
from datetime import datetime
from typing import Optional
from dashscope.audio.tts_v2 import ResultCallback

from app.core.audio.utils.config import TTSConfig
from app.core.audio.utils.audio_utils import pcm_to_wav, validate_audio_data

logger = logging.getLogger(__name__)

def get_timestamp():
    """获取时间戳"""
    return datetime.now().strftime("[%Y-%m-%d %H:%M:%S.%f]")

class TTSStreamCallback(ResultCallback):
    """简化的TTS流式回调处理器"""
    
    def __init__(self, convert_to_wav: bool = True):
        self.queue = asyncio.Queue()
        self.loop = asyncio.get_event_loop()
        self.convert_to_wav = convert_to_wav
        self.accumulated_pcm = b""
        self._chunk_count = 0
        
    def on_open(self):
        logger.info(f"TTS connection opened: {get_timestamp()}")
        
    def on_data(self, data: bytes) -> None:
        """处理音频数据"""
        try:
            self._chunk_count += 1
            logger.debug(f"Received chunk {self._chunk_count}, size: {len(data)}")
            
            if self.convert_to_wav:
                self.accumulated_pcm += data
                
                # 达到chunk大小时转换
                chunk_size = int(TTSConfig.SAMPLE_RATE * TTSConfig.SAMPLE_WIDTH * TTSConfig.CHUNK_DURATION)
                if len(self.accumulated_pcm) >= chunk_size:
                    pcm_chunk = self.accumulated_pcm
                    self.accumulated_pcm = b""
                    
                    # 直接同步处理（小数据块，处理很快）
                    try:
                        wav_data = pcm_to_wav(pcm_chunk)
                        if validate_audio_data(wav_data, 'wav'):
                            self.loop.call_soon_threadsafe(self.queue.put_nowait, wav_data)
                        else:
                            self.loop.call_soon_threadsafe(self.queue.put_nowait, pcm_chunk)
                    except Exception as e:
                        logger.error(f"Error processing chunk: {e}")
                        self.loop.call_soon_threadsafe(self.queue.put_nowait, pcm_chunk)
            else:
                # 直接发送PCM
                self.loop.call_soon_threadsafe(self.queue.put_nowait, data)
                
        except Exception as e:
            logger.error(f"Error processing audio data: {e}")
    
    def on_complete(self):
        """合成完成"""
        logger.info(f"TTS completed: {get_timestamp()}")
        
        if self.convert_to_wav and self.accumulated_pcm:
            # 处理剩余数据
            try:
                wav_data = pcm_to_wav(self.accumulated_pcm)
                self.loop.call_soon_threadsafe(self.queue.put_nowait, wav_data)
            except Exception as e:
                logger.error(f"Error processing final chunk: {e}")
        
        # 发送结束信号
        self.loop.call_soon_threadsafe(self.queue.put_nowait, None)
    
    def on_error(self, message: str):
        logger.error(f"TTS error: {message}")
        self.loop.call_soon_threadsafe(self.queue.put_nowait, None)
    
    def on_close(self):
        logger.info(f"TTS connection closed: {get_timestamp()}")
    
    def on_event(self, message):
        logger.debug(f"TTS event: {message}")
    
    async def get_chunk(self, timeout: float = 30.0) -> Optional[bytes]:
        """获取音频块"""
        try:
            return await asyncio.wait_for(self.queue.get(), timeout=timeout)
        except asyncio.TimeoutError:
            logger.error(f"Timeout after {timeout}s")
            return None 