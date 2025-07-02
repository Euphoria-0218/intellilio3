from typing import List, Literal, Optional
from pydantic import BaseModel

class ChangeItem(BaseModel):
    type: Literal['added', 'fixed', 'improved', 'removed']
    description: str

class Version(BaseModel):
    version: str
    date: str
    changes: List[ChangeItem]

class VersionCreate(BaseModel):
    version: str
    date: str
    changes: List[ChangeItem]

class VersionUpdate(BaseModel):
    version: Optional[str] = None
    date: Optional[str] = None
    changes: Optional[List[ChangeItem]] = None