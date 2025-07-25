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
async function sendPasswordResetCode(data: SendPasswordResetCodeRequest): Promise<PasswordResetCodeResponseData> {
    return await PublicApiService.post<PasswordResetCodeResponseData>(
        '/auth/send-password-reset-code',
        data
    );
}

/**
 * 重置密码
 */
async function resetPassword(data: ResetPasswordRequest): Promise<ResetPasswordResponseData> {
    return await PublicApiService.post<ResetPasswordResponseData>(
        '/auth/reset-password',
        data
    );
}

/**
 * 快速重置密码（需要认证）
 */
async function quickResetPassword(data: QuickResetPasswordRequest): Promise<string> {
    return await ApiService.post<string>(
        '/local/quick-reset-password',
        data
    );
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