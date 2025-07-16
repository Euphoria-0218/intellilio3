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
async function localLogin(loginData: LocalLoginRequest): Promise<LoginResponseData> {
    const requestData = {
        email: loginData.email,
        password: loginData.password,
        client_type: loginData.client_type || 'web'
    };
    const responseData = await PublicApiService.post<LoginResponseData>('/local/login', requestData);
    storeAccessToken(responseData.access_token);
    storeRefreshToken(responseData.refresh_token);
    return responseData;
}

/**
 * CAS登录
 */
async function casLogin(ticket: string): Promise<LoginResponseData> {
    const responseData = await PublicApiService.get<LoginResponseData>('/cas/login', {
        params: { ticket }
    });
    storeAccessToken(responseData.access_token);
    storeRefreshToken(responseData.refresh_token);
    return responseData;
}

/**
 * 验证访问令牌
 */
async function verifyToken(): Promise<void> {
    const token = getAccessToken();
    if (!token) throw new Error('令牌验证失败！');
    await PublicApiService.get<VerifyTokenResponseData>('/token/verify', {
        headers: {
            Authorization: `Bearer ${token}`
        }
    });
}

/**
 * 使用refresh_token刷新访问令牌
 */
async function refreshToken(): Promise<RefreshTokenResponseData> {
    const refreshTokenValue = getRefreshToken();
    if (!refreshTokenValue) {
        removeAccessToken();
        removeRefreshToken();
        throw new Error('未找到刷新令牌，请重新登录');
    }
    const responseData = await PublicApiService.get<RefreshTokenResponseData>('/token/refresh', {
        headers: {
            Authorization: `Bearer ${refreshTokenValue}`
        }
    });
    storeAccessToken(responseData.access_token);
    return responseData;
}

export { localLogin, casLogin, verifyToken, refreshToken };
export type { LocalLoginRequest, LoginResponseData };
