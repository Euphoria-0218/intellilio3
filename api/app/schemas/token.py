from pydantic import BaseModel, IPvAnyAddress

class TokenPayload(BaseModel):
    id: str | None = None
    name: str | None = None
    role: str | None = None
    status: str | None = None
    ip: IPvAnyAddress | None = None
    client_type: str | None = None
    
