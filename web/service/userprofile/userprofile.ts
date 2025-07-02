import { ApiService } from "../base/api";
import {  UserInfo, UserBaseInfo } from "@/models/user";




// 获取用户基本信息
async function getUserBaseInfo(): Promise<UserBaseInfo> {
    return await ApiService.get<UserBaseInfo>('/profile/base/info');
}

// 获取用户详细信息
async function getUserInfo(): Promise<any> {
    return await ApiService.get('/profile/user_info');
}

// 更新用户信息
async function updateUserInfo(userInfo: UserInfo): Promise<any> {
    return await ApiService.post('/profile/user_info/update', userInfo);
}


// 更新用户名
async function updateUserName(name: string): Promise<any> {
    return await ApiService.post(`/profile/base/update/name?name=${encodeURIComponent(name)}`, {});
}

// 统一导出所有函数
export { getUserBaseInfo, getUserInfo, updateUserInfo, updateUserName };