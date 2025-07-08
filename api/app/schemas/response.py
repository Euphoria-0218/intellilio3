from typing import Generic, TypeVar, Optional
from pydantic import BaseModel, Field

T = TypeVar('T')

class ResponseModel(BaseModel, Generic[T]):
    status: str = Field(..., description="请求状态: success/error")
    code: int = Field(..., description="状态码")
    msg: str | None = Field(None, description="提示信息")
    data: T | None = Field(None, description="返回数据")

    @classmethod
    def success(cls, data: T | None = None, msg: str = "操作成功", code: int = 200):
        return cls(status="success", code=code, msg=msg, data=data)

    @classmethod
    def error(cls, msg: str, code: int = 200, data: T | None = None):
        return cls(status="error", code=code, msg=msg, data=data)
    
    
    
class SuccessResponseModel(BaseModel):
    status: str = Field(..., description="请求状态: success/error")
    code: int = Field(..., description="状态码")
    msg: str | None = Field(None, description="提示信息")
    data: T | None = Field(None, description="返回数据")
    
    def __init__(self, data: T | None = None, msg: str = "操作成功", code: int = 200):
        super().__init__(status="success", code=code, msg=msg, data=data)
    

    
class ErrorResponseModel(BaseModel):
    status: str = Field(..., description="请求状态: success/error")
    code: int = Field(..., description="状态码")
    msg: str | None = Field(None, description="提示信息")
    data: T | None = Field(None, description="返回数据")
    
    def __init__(self, msg: str, code: int = 200, data: T | None = None):
        super().__init__(status="error", code=code, msg=msg, data=data)
 