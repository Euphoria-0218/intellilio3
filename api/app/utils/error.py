
class BusinessException(Exception):
    def __init__(self, msg: str, code: int = 200, data: dict | None = None):
        self.msg = msg
        self.code = code
        self.data = data
