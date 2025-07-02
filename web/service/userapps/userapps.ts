import { PaginatedResponse } from '@/models/response'
import { AddUserAppRequest, UserAppResponse } from '@/models/userapp'
import { ApiService } from '@/service/base/api'

// 分页响应接口


// 分页参数接口
export interface PaginationParams {
  page?: number
  per_page?: number
}

/**
 * 用户应用服务类
 */
export class UserAppsService {
  /**
   * 添加用户应用
   * POST /userapps/add
   */
  static async addUserApp(data: AddUserAppRequest): Promise<UserAppResponse> {
    return await ApiService.post<UserAppResponse>('/userapps/add', data)
  }

  /**
   * 获取用户应用详情
   * GET /userapps/one/{id}
   */
  static async getUserApp(id: string): Promise<UserAppResponse> {
    return await ApiService.get<UserAppResponse>(`/userapps/one/${id}`)
  }

  /**
   * 更新用户应用
   * POST /userapps/update/{id}
   */
  static async updateUserApp(id: string, data: Partial<AddUserAppRequest>): Promise<UserAppResponse> {
    return await ApiService.post<UserAppResponse>(`/userapps/update/${id}`, data)
  }

  /**
   * 删除用户应用
   * POST /userapps/delete/{id}
   */
  static async deleteUserApp(id: string): Promise<boolean> {
    return await ApiService.post<boolean>(`/userapps/delete/${id}`)
  }

  /**
   * 获取我的用户应用列表
   * GET /userapps/current/all
   */
  static async getMyUserApps(params?: PaginationParams): Promise<PaginatedResponse<UserAppResponse>> {
    return await ApiService.get<PaginatedResponse<UserAppResponse>>('/userapps/current/all', { params })
  }

  /**
   * 获取公共应用列表
   * GET /userapps/public
   */
  static async getPublicApps(params?: PaginationParams): Promise<PaginatedResponse<UserAppResponse>> {
    return await ApiService.get<PaginatedResponse<UserAppResponse>>('/userapps/public', { params })
  }

  /**
   * 搜索用户应用
   * GET /userapps/search
   */
  static async searchUserApps(params: {
    query?: string
    page?: number
    per_page?: number
  }): Promise<PaginatedResponse<UserAppResponse>> {
    return await ApiService.get<PaginatedResponse<UserAppResponse>>('/userapps/search', { params })
  }

  /**
   * 根据标签获取用户应用
   * GET /userapps/tags
   */
  static async getUserAppsByTags(params: {
    tags?: string[]
    page?: number
    per_page?: number
  }): Promise<PaginatedResponse<UserAppResponse>> {
    return await ApiService.get<PaginatedResponse<UserAppResponse>>('/userapps/tags', { params })
  }

  /**
   * 获取所有标签
   * GET /userapps/tags/all
   */
  static async getAllTags(): Promise<{tags: string[], total_count: number}> {
    return await ApiService.get<{tags: string[], total_count: number}>('/userapps/tags/all')
  }
}







// 导出服务实例
export default UserAppsService
