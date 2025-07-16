// 通用 hooks 层错误处理工具
export interface CommonError extends Error {
    code?: string;
    isNetworkError?: boolean;
    retryable?: boolean;
}

export function handleError(error: unknown, defaultMessage: string): CommonError {
    let commonError: CommonError;
    if (error instanceof Error) {
        if (error.name === 'AbortError') {
            commonError = new Error('操作已取消') as CommonError;
            commonError.code = 'ABORTED';
            commonError.retryable = false;
        } else if (error.message.includes('404') || error.message.includes('不存在')) {
            commonError = new Error('资源不存在') as CommonError;
            commonError.code = 'NOT_FOUND';
            commonError.retryable = false;
        } else if (error.message.includes('网络') || error.message.includes('Network')) {
            commonError = new Error('网络连接异常，请检查网络设置') as CommonError;
            commonError.isNetworkError = true;
            commonError.retryable = true;
        } else {
            commonError = error as CommonError;
            commonError.retryable = true;
        }
    } else {
        commonError = new Error(defaultMessage) as CommonError;
        commonError.retryable = true;
    }
    return commonError;
} 