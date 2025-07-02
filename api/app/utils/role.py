def set_role_by_identity_id(user_identity_id: str) -> str:
    if len(user_identity_id) >= 8: #本科生与研究生学号超过8位，则认为是学生
        return "student"
    return "staff"