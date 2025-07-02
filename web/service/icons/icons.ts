import { ApiService } from '@/service/base/api'

// 图标上传响应数据类型
export interface IconUploadResponse {
  icon_id: string
  url: string
}

// 图标API服务类
export class IconsService {
  /**
   * 上传用户图标
   * @param file 要上传的图标文件
   * @returns Promise<IconUploadResponse> 上传成功后的图标信息
   */
  static async uploadUserIcon(file: File): Promise<IconUploadResponse> {
    return await ApiService.upload<IconUploadResponse>('/icons/user/upload', file)
  }
}

export default IconsService
