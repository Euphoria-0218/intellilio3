import axios, { AxiosInstance, AxiosRequestConfig, AxiosResponse, AxiosError } from 'axios'
import { ResponseModel } from '@/models/response'
import { BusinessError, NetworkError, RequestError } from '@/models/error'

// 创建公共axios实例（不携带JWT token）
const publicApiClient: AxiosInstance = axios.create({
    baseURL: process.env.NEXT_PUBLIC_BASE_CONSOLE_URL,
    timeout: 30000,
    withCredentials: true,
    headers: {
        'Content-Type': 'application/json',
    }
})

// 请求拦截器 - 不添加JWT token
publicApiClient.interceptors.request.use(
    (config) => {
        // 公共客户端不添加Authorization头
        return config
    },
    (error) => {
        return Promise.reject(error)
    }
)

// 响应拦截器 - 处理数据和错误
publicApiClient.interceptors.response.use(
    (response: AxiosResponse<ResponseModel>) => {
        const { data } = response
        
        // 检查业务状态
        if (data.status === 'success') {
            return response
        } else {
            // 业务错误
            return Promise.reject(new BusinessError(data.msg || '业务处理失败', data.code))
        }
    },
    (error: AxiosError<any>) => {
        if (error.status) {
            const status = error.status
            
            switch (status) {
                case 400:
                    break
                case 403:
                    break
                case 404:
                    break
                case 429:
                    break
                case 500:
                    break
                default:
                    break
            }
            return Promise.reject(new RequestError(error.message || error.response?.data?.details || '请求错误'))
            
        } else if (error.request) {
            // 网络错误
            return Promise.reject(new NetworkError('网络连接失败，请检查网络设置'))
        } else {
            // 其他错误
            return Promise.reject(new RequestError(error.message))
        }
    }
)

// 公共API服务封装
class PublicApiService {
    /**
     * GET请求
     */
    static async get<T = any>(url: string, config?: AxiosRequestConfig): Promise<T> {
        try {
            const response = await publicApiClient.get<ResponseModel<T>>(url, config)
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
            const response = await publicApiClient.post<ResponseModel<T>>(url, data, config)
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
            const response = await publicApiClient.put<ResponseModel<T>>(url, data, config)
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
            const response = await publicApiClient.delete<ResponseModel<T>>(url, config)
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
            const response = await publicApiClient.patch<ResponseModel<T>>(url, data, config)
            return response.data.data as T
        } catch (error) {
            throw this.handleError(error)
        }
    }
    
    /**
     * 上传文件（公共接口）
     */
    static async upload<T = any>(url: string, file: File | FormData, config?: AxiosRequestConfig): Promise<T> {
        const formData = file instanceof FormData ? file : new FormData()
        if (file instanceof File) {
            formData.append('file', file)
        }
        
        try {
            const response = await publicApiClient.post<ResponseModel<T>>(url, formData, {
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
            const response = await publicApiClient.get<ResponseModel<T>>(url, config)
            return response.data
        } catch (error) {
            throw this.handleError(error)
        }
    }
    
    /**
     * 错误处理
     */
    private static handleError(error: any): Error {        
        return new Error(error.message)
    }
}

// 导出
export default publicApiClient
export { PublicApiService, BusinessError, NetworkError, RequestError }
export type { ResponseModel } 