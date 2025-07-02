from pydantic import BaseModel
from typing import List



class RemoteFile(BaseModel):
    type: str = ""
    transfer_method: str = "remote_url"
    url: str = ""


class LocalFile(BaseModel):
    type: str = ""
    transfer_method: str = "local_file"
    upload_file_id: str = ""


class DifyCreatMessage(BaseModel):
    app_id: str
    query: str
    inputs: object = {}
    response_mode: str = "streaming"
    conversation_id: str = ""
    files: List[RemoteFile | LocalFile] = []
    auto_generate_name: bool = True
