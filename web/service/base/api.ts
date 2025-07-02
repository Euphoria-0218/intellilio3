import axios, { AxiosInstance, AxiosRequestConfig, AxiosResponse, AxiosError } from 'axios'
import { getAccessToken,  clearAllTokens } from '@/utils/token'
import { ResponseModel } from '@/models/response'

// 定义后端响应类型，对应Python的ResponseModel


// 创建axios实例
const apiClient: AxiosInstance = axios.create({
    baseURL: process.env.NEXT_PUBLIC_BASE_CONSOLE_URL,
    timeout: 30000,
    withCredentials: true,
    headers: {
        'Content-Type': 'application/json',
    }
})

// 请求拦截器 - 添加JWT token
apiClient.interceptors.request.use(
    (config) => {
        const token = getAccessToken()
        if (token) {
            config.headers.Authorization = `Bearer ${token}`
        }
        return config
    },
    (error) => {
        return Promise.reject(error)
    }
)

// 响应拦截器 - 处理数据和错误
apiClient.interceptors.response.use(
    (response: AxiosResponse<ResponseModel>) => {
        const { data } = response
        
        // 检查业务状态
        if (data.status === 'success') {
            return response
        } else {
            // 业务错误
            return Promise.reject(new BusinessError(data.msg || '业务处理失败', data.code, data))
        }
    },
    (error: AxiosError<ResponseModel>) => {
        if (error.response) {
            const { status, data } = error.response
            
            switch (status) {
                case 401:
                    // 未授权，清除token并跳转登录
                    clearAllTokens()
                    if (typeof window !== 'undefined') {
                        window.location.href = '/auth/login'
                    }
                    break
                case 403:
                    // 访问被拒绝，可能是权限不足或token过期，跳转到登录页面
                    clearAllTokens()
                    if (typeof window !== 'undefined') {
                        window.location.href = '/auth/login'
                    }
                    break
                case 404:
                    break
                case 500:
                    break
                default:
                    break
            }
            
            // 如果后端返回了ResponseModel格式的错误数据
            if (data && typeof data === 'object' && 'status' in data) {
                return Promise.reject(new BusinessError(data.msg || '请求失败', data.code || status, data))
            }
        } else if (error.request) {
            // 网络错误
            return Promise.reject(new NetworkError('网络连接失败，请检查网络设置'))
        } else {
            // 其他错误
            return Promise.reject(new RequestError(error.message))
        }
        
        return Promise.reject(error)
    }
)

// 自定义错误类
class BusinessError extends Error {
    public code: number
    public data?: any
    
    constructor(message: string, code: number = 400, data?: any) {
        super(message)
        this.name = 'BusinessError'
        this.code = code
        this.data = data
    }
}

class NetworkError extends Error {
    constructor(message: string) {
        super(message)
        this.name = 'NetworkError'
    }
}

class RequestError extends Error {
    constructor(message: string) {
        super(message)
        this.name = 'RequestError'
    }
}

// 统一的请求方法封装
class ApiService {
    /**
     * GET请求
     */
    static async get<T = any>(url: string, config?: AxiosRequestConfig): Promise<T> {
        try {
            const response = await apiClient.get<ResponseModel<T>>(url, config)
            return response.data.data as T
        } catch (error) {
            throw this.handleError(error)
        }
    }
    
    /**
     * POST请求
     */
    static async post<T = any>(url: string, data?: any, config?: AxiosRequestConfig): Promise<T> {
        try {
            const response = await apiClient.post<ResponseModel<T>>(url, data, config)
            return response.data.data as T
        } catch (error) {
            throw this.handleError(error)
        }
    }
    
    /**
     * PUT请求
     */
    static async put<T = any>(url: string, data?: any, config?: AxiosRequestConfig): Promise<T> {
        try {
            const response = await apiClient.put<ResponseModel<T>>(url, data, config)
            return response.data.data as T
        } catch (error) {
            throw this.handleError(error)
        }
    }
    
    /**
     * DELETE请求
     */
    static async delete<T = any>(url: string, config?: AxiosRequestConfig): Promise<T> {
        try {
            const response = await apiClient.delete<ResponseModel<T>>(url, config)
            return response.data.data as T
        } catch (error) {
            throw this.handleError(error)
        }
    }
    
    /**
     * PATCH请求
     */
    static async patch<T = any>(url: string, data?: any, config?: AxiosRequestConfig): Promise<T> {
        try {
            const response = await apiClient.patch<ResponseModel<T>>(url, data, config)
            return response.data.data as T
        } catch (error) {
            throw this.handleError(error)
        }
    }
    
    /**
     * 上传文件
     */
    static async upload<T = any>(url: string, file: File | FormData, config?: AxiosRequestConfig): Promise<T> {
        const formData = file instanceof FormData ? file : new FormData()
        if (file instanceof File) {
            formData.append('file', file)
        }
        
        try {
            const response = await apiClient.post<ResponseModel<T>>(url, formData, {
                ...config,
                headers: {
                    'Content-Type': 'multipart/form-data',
                    ...config?.headers,
                },
            })
            return response.data.data as T
        } catch (error) {
            throw this.handleError(error)
        }
    }
    
    /**
     * 获取完整响应（包含status、code、msg等信息）
     */
    static async getFullResponse<T = any>(url: string, config?: AxiosRequestConfig): Promise<ResponseModel<T>> {
        try {
            const response = await apiClient.get<ResponseModel<T>>(url, config)
            return response.data
        } catch (error) {
            throw this.handleError(error)
        }
    }
    
    /**
     * 错误处理
     */
    private static handleError(error: any): Error {
        if (error instanceof BusinessError || error instanceof NetworkError || error instanceof RequestError) {
            return error
        }
        
        if (axios.isAxiosError(error)) {
            const axiosError = error as AxiosError<ResponseModel>
            if (axiosError.response?.data) {
                return new BusinessError(
                    axiosError.response.data.msg || '请求失败',
                    axiosError.response.data.code || axiosError.response.status,
                    axiosError.response.data
                )
            }
            return new NetworkError(axiosError.message)
        }
        
        return new RequestError(error.message || '未知错误')
    }
}

// 导出
export default apiClient
export { ApiService, BusinessError, NetworkError, RequestError }
export type { ResponseModel }



async function processStream(
    reader: ReadableStreamDefaultReader,
    callbacks: {
      onMessage: (data: any) => void;
      onError?: (error: Error) => void;
      onComplete?: () => void;
    }
  ) {
    const decoder = new TextDecoder();
    let buffer = '';
  
    try {
      while (true) {
        const { done, value } = await reader.read();
        if (done) {
          callbacks.onComplete?.();
          break;
        }
  
        buffer += decoder.decode(value);
        const lines = buffer.split('\n');
        buffer = lines.pop() || '';
  
        for (const line of lines) {
          if (line.startsWith('data: ')) {
            try {
              const data = JSON.parse(line.substring(6));
              callbacks.onMessage(data);
            } catch (e) {
              callbacks.onError?.(e as Error);
            }
          }
        }
      }
    } catch (error) {
      callbacks.onError?.(error as Error);
    }
  }
  
  export { processStream }
  
  