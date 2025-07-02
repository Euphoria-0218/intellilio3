from datetime import datetime
from pydantic import BaseModel, field_validator
from typing import List
from app.schemas.app import UserAppExtraInfo
from app.utils.file import get_userapp_icon_url



class UserAppCreate(BaseModel):
    prompt: str
    name: str 
    description: str 
    tags: List[str] 
    icon: str
    extraInfo: UserAppExtraInfo 
    is_public: bool 
    
    
    @field_validator("icon")
    def validate_icon(cls, value: str) -> str:
        import re
        from uuid import UUID
        
        # 更全面的emoji检查，包含更多emoji范围
        emoji_pattern = re.compile(
            "["
            "\U0001F600-\U0001F64F"  # 表情符号
            "\U0001F300-\U0001F5FF"  # 符号和象形文字
            "\U0001F680-\U0001F6FF"  # 交通和地图符号
            "\U0001F1E0-\U0001F1FF"  # 旗帜
            "\U00002700-\U000027BF"  # 装饰符号
            "\U0001F900-\U0001F9FF"  # 补充符号和象形文字
            "\U0001FA00-\U0001FA6F"  # 扩展A
            "\U0001FA70-\U0001FAFF"  # 扩展B
            "\U00002600-\U000026FF"  # 杂项符号
            "\U0000FE00-\U0000FE0F"  # 变体选择器
            "\U0001F004"             # 麻将牌
            "\U0001F0CF"             # 纸牌
            "\U0001F170-\U0001F251"  # 字母数字符号
            "\U0000200D"             # 零宽连接符
            "]+", flags=re.UNICODE
        )
        
        # 首先尝试基本的emoji匹配
        if emoji_pattern.fullmatch(value):
            return value
        
        # 对于复杂的emoji序列（如带肤色修饰符的emoji），使用更宽松的检查
        # 检查字符串是否包含emoji字符
        emoji_chars = re.findall(
            "["
            "\U0001F600-\U0001F64F"
            "\U0001F300-\U0001F5FF"
            "\U0001F680-\U0001F6FF"
            "\U0001F1E0-\U0001F1FF"
            "\U00002700-\U000027BF"
            "\U0001F900-\U0001F9FF"
            "\U0001FA00-\U0001FA6F"
            "\U0001FA70-\U0001FAFF"
            "\U00002600-\U000026FF"
            "\U0001F004"
            "\U0001F0CF"
            "\U0001F170-\U0001F251"
            "]", value, flags=re.UNICODE
        )
        
        # 如果包含emoji字符且长度合理（考虑到可能有修饰符），则认为是有效的emoji
        if emoji_chars and len(value) <= 10:  # 大多数emoji组合不会超过10个字符
            return value
            
        # 检查是否为UUID格式
        # 检查是否为UUID格式或从URL中提取UUID
        if value.startswith("http"):
            # 从URL中提取UUID: /icons/user/{uuid}?signature=...
            import re
            url_uuid_match = re.search(r'/([0-9a-fA-F-]{32,36})\?', value)
            if url_uuid_match:
                return url_uuid_match.group(1)
        
        uuid_pattern = re.compile(r"^[0-9a-fA-F-]{32,36}$")
        if uuid_pattern.match(value):
            return value
            
        raise ValueError("图标必须是emoji表情或有效的UUID4格式")



class UserAppSimpleOutput(BaseModel):
    id: str
    name: str
    author: str
    description: str
    tags: List[str]
    mode: str
    icon: str
    updated_at: datetime


    @field_validator("id", mode="before")
    def id_to_str(cls, value) -> str:
        return str(value)

    # 添加icon的前缀"/images/"
    @field_validator("icon", mode="before")
    def add_icon_prefix(cls, value: str) -> str:
        return get_userapp_icon_url(value)

    # 允许从 ORM 对象自动转换
    class Config:
        from_attributes = True
        
        
class UserAppOutput(BaseModel):
    id: str
    prompt: str
    name: str
    author: str
    description: str
    tags: List[str]
    mode: str
    icon: str
    extraInfo: UserAppExtraInfo
    updated_at: datetime
    created_at: datetime

    @field_validator("id", mode="before")
    def id_to_str(cls, value) -> str:
        return str(value)

    @field_validator("icon", mode="before")
    def add_icon_prefix(cls, value: str) -> str:
        return get_userapp_icon_url(value)
    
    class Config:
        from_attributes = True
        
        
class UserAppSimpleArray(BaseModel):
    total_pages: int
    page: int
    per_page: int
    items: List[UserAppSimpleOutput]


class UserAppArray(BaseModel):
    total_pages: int
    page: int
    per_page: int
    items: List[UserAppOutput]