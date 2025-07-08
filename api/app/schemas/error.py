class DatabaseError(Exception):
    """数据库相关错误的基类
    
    用于所有与数据库操作相关的异常的基础类，
    比如连接失败、查询错误等场景。
    """
    pass


class InputValidationError(Exception):
    """输入数据验证失败
    
    当用户输入的数据不符合业务规则或格式要求时抛出，
    例如：邮箱格式错误、密码强度不足等。
    """
    pass


class ConflictError(Exception):
    """资源冲突错误
    
    当尝试创建或更新资源时与现有数据产生冲突时抛出，
    例如：用户名已存在、重复订单号等场景。
    """
    pass


class NotFoundError(Exception):
    """资源未找到异常"""
    pass


class UnauthorizedError(Exception):
    """未授权访问错误
    
    当用户尝试访问需要认证的资源但未提供有效凭证，
    或凭证权限不足时抛出。
    """
    pass


class ServiceUnavailableError(Exception):
    """服务不可用错误
    
    当依赖的第三方服务不可用时抛出，
    例如：支付网关无响应、短信服务失败等场景。
    """
    pass


class RateLimitExceededError(Exception):
    """请求频率超限错误
    
    当用户请求频率超过系统限制时抛出，
    用于防止暴力破解或API滥用等情况。
    """
    pass


class TimeoutError(Exception):
    """操作超时错误
    
    当数据库查询、API调用等操作超过预定时间时抛出，
    注意与内置的TimeoutError区分，建议使用时添加模块前缀。
    """
    pass


class DBError(Exception):
    """数据库操作异常"""
    pass


class BusinessLogicError(Exception):
    """业务逻辑错误
    
    当违反业务规则时抛出（区别于数据验证错误），
    例如：账户余额不足、库存不足等场景。
    """
    pass



class ValidationError(Exception):
    """数据校验异常"""
    pass



