from pydantic import BaseModel, field_validator
from typing import List
from app.utils.file import generate_static_icon_url


class AppExtraInfo(BaseModel):
    opening_statement: str = ""
    suggested_questions: List[str] = []
    deepthinking_enabled: bool = False
    websearch_enabled: bool = False
    upload_enabled : bool = False
    upload_max_size : int = 0
    upload_max_flies : int = 0
    upload_accepted_types : str = ""


class UserAppExtraInfo(BaseModel):
    opening_statement: str = ""
    suggested_questions: List[str] = []
    deepthinking_enabled: bool = False
    websearch_enabled: bool = False
    upload_enabled : bool = False





class AppCreate(BaseModel):
    name: str
    author: str
    description: str
    tags: List[str]
    mode: str
    status: bool
    source: str
    icon: str
    api_key: str
    extraInfo: AppExtraInfo


# 定义pydantic模型，对返回的app进行过滤，不返回apikey
class AppOutput(BaseModel):
    id: str
    name: str
    author: str
    description: str
    tags: List[str]
    mode: str
    icon: str
    index: int
    extraInfo: AppExtraInfo
    input: dict | None

    # 强制转换id类型
    @field_validator("id", mode="before")
    def id_to_str(cls, value) -> str:
        return str(value)

    # 添加icon的前缀"/images/"
    @field_validator("icon", mode="before")
    def add_icon_prefix(cls, value: str) -> str:
        return generate_static_icon_url(value)

    # 验证并修复input字段
    @field_validator("input", mode="before")
    def validate_input(cls, value):
        # 如果不是字典类型，返回None
        if not isinstance(value, dict) and value is not None:
            return None
        return value

    # 允许从 ORM 对象自动转换
    class Config:
        from_attributes = True


class SimpleApp(BaseModel):
    id: str
    name: str
    author: str
    description: str
    icon: str
    tags: List[str]
    mode: str
    index: int
    
    @field_validator("id", mode="before")
    def id_to_str(cls, value) -> str:
        return str(value)
    @field_validator("icon", mode="before")
    def add_icon_prefix(cls, value: str) -> str:
        return generate_static_icon_url(value)
    

    class Config:
        from_attributes = True
    
class SimpleAppsArray(BaseModel):
    total_pages: int
    page: int
    per_page: int
    items: List[SimpleApp]

    class Config:
        from_attributes = True


class AppsArray(BaseModel):
    total_pages: int
    page: int
    per_page: int
    items: List[AppOutput]

    # 允许从 ORM 对象自动转换
    class Config:
        from_attributes = True


# 最终返回的json格式
class AppsResponse(BaseModel):
    status: str
    data: AppsArray
    msg: str
    code: int


class AppResponse(BaseModel):
    status: str
    data: AppOutput | BaseModel
    msg: str
    code: int

