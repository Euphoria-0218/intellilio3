import { PublicApiService } from "../base/api-public";
import { ApiResponse } from "@/models/response";

// 定义注册请求参数类型
interface RegisterRequest {
    username: string;
    email: string;
    password: string;
    invitation_code: string;
    verification_code?: string;
}

// 定义发送验证码请求参数类型
interface SendVerificationCodeRequest {
    email: string;
}

// 定义注册响应数据类型
interface RegisterResponseData {
    message: string;
    user_id?: string;
}

// 定义验证码响应数据类型
interface VerificationCodeResponseData {
    message: string;
    expires_in?: number;
}

/**
 * 发送邮箱验证码
 */
async function sendVerificationCode(data: SendVerificationCodeRequest): Promise<VerificationCodeResponseData> {
    return await PublicApiService.post<VerificationCodeResponseData>(
        '/auth/send-verification-code',
        data
    );
}

/**
 * 用户注册
 */
async function register(data: RegisterRequest): Promise<RegisterResponseData> {
    // 构建请求数据，将字段名映射为后端期望的格式
    const requestData = {
        email: data.email,
        name: data.username,
        password: data.password,
        invitation_code: data.invitation_code
    };
    return await PublicApiService.post<RegisterResponseData>(
        '/local/register',
        requestData
    );
}

export { register, sendVerificationCode };
export type { RegisterRequest, SendVerificationCodeRequest, RegisterResponseData, VerificationCodeResponseData }; 