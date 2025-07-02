import { PublicApiService } from "../base/api-public";
import { ApiService } from "../base/api";
import { ApiResponse } from "@/models/response";

// 定义发送密码重置验证码请求参数类型
interface SendPasswordResetCodeRequest {
    email: string;
}

// 定义重置密码请求参数类型
interface ResetPasswordRequest {
    email: string;
    verification_code: string;
    new_password: string;
}

// 定义快速重置密码请求参数类型
interface QuickResetPasswordRequest {
    old_password: string;
    new_password: string;
}

// 定义验证码响应数据类型
interface PasswordResetCodeResponseData {
    message: string;
    expires_in?: number;
}

// 定义重置密码响应数据类型
interface ResetPasswordResponseData {
    message: string;
}

// 定义快速重置密码响应数据类型
interface QuickResetPasswordResponseData {
    message: string;
}

/**
 * 发送密码重置验证码
 */
async function sendPasswordResetCode(data: SendPasswordResetCodeRequest): Promise<ApiResponse<PasswordResetCodeResponseData | null>> {
    try {
        const response = await PublicApiService.post<PasswordResetCodeResponseData>(
            '/auth/send-password-reset-code',
            data
        );
        
        return {
            status: 'success',
            data: response,
            msg: '验证码发送成功',
            code: 200
        };
    } catch (error: any) {
        return {
            status: 'error',
            data: null,
            msg: error?.response?.data?.msg || '验证码发送失败，请重试',
            code: error?.response?.status || 500
        };
    }
}

/**
 * 重置密码
 */
async function resetPassword(data: ResetPasswordRequest): Promise<ApiResponse<ResetPasswordResponseData | null>> {
    try {
        const response = await PublicApiService.post<ResetPasswordResponseData>(
            '/auth/reset-password',
            data
        );
        
        return {
            status: 'success',
            data: response,
            msg: '密码重置成功',
            code: 200
        };
    } catch (error: any) {
        return {
            status: 'error',
            data: null,
            msg: error?.response?.data?.msg || '密码重置失败，请重试',
            code: error?.response?.status || 500
        };
    }
}

/**
 * 快速重置密码（需要认证）
 */
async function quickResetPassword(data: QuickResetPasswordRequest): Promise<ApiResponse<string | null>> {
    try {
        const response = await ApiService.post<string>(
            '/local/quick-reset-password',
            data
        );
        
        return {
            status: 'success',
            data: response,
            msg: '密码重置成功',
            code: 200
        };
    } catch (error: any) {
        return {
            status: 'error',
            data: null,
            msg: error?.response?.data?.msg || '密码重置失败，请重试',
            code: error?.response?.status || 500
        };
    }
}

export { resetPassword, sendPasswordResetCode, quickResetPassword };
export type { 
    SendPasswordResetCodeRequest, 
    ResetPasswordRequest, 
    QuickResetPasswordRequest,
    PasswordResetCodeResponseData, 
    ResetPasswordResponseData,
    QuickResetPasswordResponseData
}; 