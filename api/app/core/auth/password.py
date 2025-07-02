import bcrypt


def hashed_password_with_salt(password: str) -> str:
    """密码加密
    Args:
        password (str): 明文密码
    Returns:
        str: 加密后的密码
    """
    if isinstance(password, str):
        password = password.encode("utf-8")
    salt = bcrypt.gensalt()
    hashed = bcrypt.hashpw(password, salt)
    return hashed.decode("utf-8")


def verify_password(password: str, hashed_password: str) -> bool:
    """
    验证密码是否正确
    Args:
        password (str): 明文密码
        hashed_password (str): 加密后的密码(数据中的密码)
    Returns:
        bool: 验证结果
    """
    try:
        # 检查参数是否为None
        if password is None or hashed_password is None:
            return False
            
        if isinstance(password, str):
            password = password.encode("utf-8")
        if isinstance(hashed_password, str):
            hashed_password = hashed_password.encode("utf-8")
        return bcrypt.checkpw(password, hashed_password)
    except (UnicodeEncodeError, ValueError) as e:
        return False
