"""
文本处理工具函数
"""
import re
import logging
from typing import List
from app.core.audio.utils.config import TTSConfig
from app.utils.markdown import clean_markdown

logger = logging.getLogger(__name__)

def clean_text(text: str) -> str:
    """清理文本"""
    if not text or not text.strip():
        return ""
    
    # 清理markdown
    cleaned = clean_markdown(text).strip()
    
    # 长度限制
    if len(cleaned) > TTSConfig.MAX_TEXT_LENGTH:
        logger.warning(f"Text truncated to {TTSConfig.MAX_TEXT_LENGTH} chars")
        cleaned = cleaned[:TTSConfig.MAX_TEXT_LENGTH]
    
    return cleaned

def split_text(text: str, max_length: int = 200) -> List[str]:
    """分割文本为段落"""
    if len(text) <= max_length:
        return [text]
    
    segments = []
    sentences = re.split(r'[.!?。！？]', text)
    
    current = ""
    for sentence in sentences:
        sentence = sentence.strip()
        if not sentence:
            continue
        
        if len(current + sentence) <= max_length:
            current += sentence + "。"
        else:
            if current:
                segments.append(current.strip())
            current = sentence + "。"
    
    if current:
        segments.append(current.strip())
    
    return segments if segments else [text[:max_length]]

def validate_encoding(text: str) -> bool:
    """验证文本编码"""
    try:
        text.encode('utf-8')
        return True
    except UnicodeEncodeError:
        return False 