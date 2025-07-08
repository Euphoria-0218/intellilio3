import axios, { AxiosInstance, AxiosRequestConfig, AxiosResponse, AxiosError } from 'axios'
import { getAccessToken, clearAllTokens } from '@/utils/token'
import { ResponseModel } from '@/models/response'
import { BusinessError, NetworkError, RequestError } from '@/models/error'

// 创建axios实例
const apiClient: AxiosInstance = axios.create({
    baseURL: process.env.NEXT_PUBLIC_BASE_CONSOLE_URL,
    timeout: 3000,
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
            // 业务错误 统一返回错误
            return Promise.reject(new BusinessError(data.msg || '处理失败', data.code))
        }

    },

    // 响应错误拦截器 非业务错误处理
    (error: AxiosError<any>) => {
        if (error.status) {
            const status = error.status
            switch (status) {
                case 401:
                    // 未授权，清除token并跳转登录
                    clearAllTokens()
                    if (typeof window !== 'undefined') { window.location.href = '/auth/login' }
                    break
                case 403:
                    // 访问被拒绝，可能是权限不足或token过期，跳转到登录页面
                    clearAllTokens()
                    if (typeof window !== 'undefined') { window.location.href = '/auth/login' }
                    break
                case 404:
                    break
                case 500:
                    break
                default:
                    break
            }
            return Promise.reject(new RequestError(error.message || error.response?.data?.details || '请求错误'))
        } else if (error.request) {
            return Promise.reject(new NetworkError('网络错误'))
        } else {
            return Promise.reject(new RequestError('请求错误'))
        }
    }
)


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
     * 参考响应错误拦截器，细化错误处理逻辑
     */
    private static handleError(error: any): Error {
        return new Error(error.message)
    }
}





export default apiClient
export { ApiService, BusinessError }
export type { ResponseModel }