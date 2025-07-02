import { getAccessToken, getRefreshToken, removeAccessToken, removeRefreshToken, storeAccessToken, storeRefreshToken } from "@/utils/token";
import { PublicApiService } from "../base/api-public";
import { ApiResponse } from "@/models/response";

// 定义登录接口的响应数据类型
interface LoginResponseData {
    access_token: string;
    refresh_token: string;
    token_type: string;
}

// 定义本地登录请求参数类型
interface LocalLoginRequest {
    email: string;
    password: string;
    client_type?: string;
}

// 定义验证令牌接口的响应数据类型
type VerifyTokenResponseData = unknown;

// 定义刷新令牌响应数据类型
interface RefreshTokenResponseData {
    access_token: string;
    token_type: string;
}

/**
 * 本地登录
 */
async function localLogin(loginData: LocalLoginRequest): Promise<ApiResponse<null>> {
    try {
        const requestData = {
            email: loginData.email,
            password: loginData.password,
            client_type: loginData.client_type || 'web'
        };
        
        const responseData = await PublicApiService.post<LoginResponseData>('/local/login', requestData);
        
        // 存储tokens
        storeAccessToken(responseData.access_token);
        storeRefreshToken(responseData.refresh_token);
        
        return {
            status: 'success',
            data: null,
            msg: '登录成功',
            code: 200
        };

    } catch (error: any) {
        return {
            status: 'error',
            data: null,
            msg: error?.message || '登录失败，请刷新重试！',
            code: error?.code || 500
        };
    }
}

/**
 * CAS登录
 */
async function casLogin(ticket: string): Promise<ApiResponse<null>> {
    try {
        const responseData = await PublicApiService.get<LoginResponseData>('/cas/login', {
            params: { ticket }
        });

        // 存储tokens
        storeAccessToken(responseData.access_token);
        storeRefreshToken(responseData.refresh_token);
        
        return {
            status: 'success',
            data: null,
            msg: 'CAS登录成功',
            code: 200
        };

    } catch (error: any) {
        return {
            status: 'error',
            data: null,
            msg: error?.message || '登录失败请刷新重试！',
            code: error?.code || 500
        };
    }
}

/**
 * 验证访问令牌
 */
async function verifyToken(): Promise<ApiResponse<null>> {
    try {
        const token = getAccessToken();
        
        if (!token) {
            return {
                status: 'error',
                data: null,
                msg: '令牌验证失败！',
                code: 500
            };
        }

        await PublicApiService.get<VerifyTokenResponseData>('/token/verify', {
            headers: {
                Authorization: `Bearer ${token}`
            }
        });

        return {
            status: 'success',
            data: null,
            msg: '令牌验证成功',
            code: 200
        };

    } catch {
        removeAccessToken();
        return {
            status: 'error',
            data: null,
            msg: '令牌验证失败！',
            code: 500
        };
    }
}

/**
 * 使用refresh_token刷新访问令牌
 */
async function refreshToken(): Promise<ApiResponse<null>> {
    try {
        const refreshTokenValue = getRefreshToken();
        
        if (!refreshTokenValue) {
            // 如果没有refresh_token，清除所有令牌并返回错误
            removeAccessToken();
            removeRefreshToken();
            return {
                status: 'error',
                data: null,
                msg: '未找到刷新令牌，请重新登录',
                code: 401
            };
        }

        const responseData = await PublicApiService.get<RefreshTokenResponseData>('/token/refresh', {
            headers: {
                Authorization: `Bearer ${refreshTokenValue}`
            }
        });

        // 存储新的access_token
        storeAccessToken(responseData.access_token);
        
        return {
            status: 'success',
            data: null,
            msg: '令牌刷新成功',
            code: 200
        };

    } catch {
        // 发生错误时清除所有令牌
        removeAccessToken();
        removeRefreshToken();
        return {
            status: 'error',
            data: null,
            msg: '令牌刷新失败，请重新登录',
            code: 500
        };
    }
}

export { localLogin, casLogin, verifyToken, refreshToken };
export type { LocalLoginRequest, LoginResponseData };
