import { ApiResponse } from "@/models/response";
import { removeAccessToken } from "@/utils/token";
import axios, { AxiosError } from "axios";

// 处理 Axios 错误的函数
function handleAxiosError(error: unknown): ApiResponse<any> {
    if (axios.isAxiosError(error)) {
        const axiosError: AxiosError<ApiResponse<any>> = error;
        if (axiosError.response) {
            if (axiosError.response.status === 401) {
                // 移除存储的 token
                removeAccessToken();
                // 跳转到登录页面
                window.location.href = '/login';
            }
            return axiosError.response.data;
        } else if (axiosError.request) {
            return {
                status: 'error',
                data: {},
                msg: '请求已发送，但未收到服务器响应',
                code: 500
            };
        } else {
            return {
                status: 'error',
                data: {},
                msg: `设置请求时发生错误: ${axiosError.message}`,
                code: 500
            };
        }
    } else {
        return {
            status: 'error',
            data: {},
            msg: `发生未知错误: ${(error as Error).message}`,
            code: 500
        };
    }
}

export { handleAxiosError }