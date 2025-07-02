from pydantic import BaseModel


from pydantic import BaseModel, Field
from typing import Optional



class UserInfo(BaseModel):
    description: str | None = Field(
        None,
        description="用户描述",
        example="用户描述"
    )
    
    grade: str | None = Field(
        None,
        description="用户年级",
        example="2023"
    )
    
    major: str | None = Field(
        None,
        min_length=2,
        max_length=50,
        description="User's major field of study",
        example="Computer Science"
    )
    
    college: str | None = Field(
        None,
        min_length=2,
        max_length=50,
        description="User's college or faculty",
        example="School of Engineering"
    )


class UserProfileSchemas(BaseModel):
    user_id: str
    user_info: UserInfo
    personalized_info: str


class UpdateProfile(BaseModel):
    user_info: UserInfo | None = None




class OutUserProfileSchemas(BaseModel):
    user_id: str
    user_info: UserInfo
    personalized_info: str = ""
    
    class Config:
        from_attributes = True
