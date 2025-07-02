from uuid import UUID
from pydantic import BaseModel, field_validator
from datetime import datetime


class ConvCreate(BaseModel):
    id: UUID
    app_id: UUID
    name: str
    app_type: str = "local"  # 默认为系统应用，支持 "local" 和 "user"


# 定义pydantic模型
class ConvOutput(BaseModel):
    id: str
    app_id: str
    app_type: str
    app_icon : str
    user_id: str
    name: str
    created_at: datetime
    updated_at: datetime
    pinned: bool = False

    # 强制转换id类型
    @field_validator("id", mode="before")
    def id_to_str(cls, value) -> str:
        return str(value)

    # 强制转换app_id类型
    @field_validator("app_id", mode="before")
    def app_id_to_str(cls, value) -> str:
        return str(value)

    # 强制转换user_id类型
    @field_validator("user_id", mode="before")
    def user_id_to_str(cls, value) -> str:
        return str(value)

    # 允许从 ORM 对象自动转换
    class Config:
        # orm_mode = True
        from_attributes = True


# 最终返回的json格式
class ConvResponse(BaseModel):
    status: str
    data: ConvOutput
    msg: str
    code: int
