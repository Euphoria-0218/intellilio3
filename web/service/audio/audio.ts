import { ApiService } from '@/service/base/api'

// 语音识别响应数据类型
interface AsrInstantResponse {
    text: string
}

// 音频服务类
class AudioService {
    /**
     * 即时语音识别
     * @param audioFile 音频文件
     * @returns 识别的文字结果
     */
    static async asrInstant(audioFile: File): Promise<string> {
        try {
            const response = await ApiService.upload<AsrInstantResponse>('/audio/asr/instant', audioFile)
            return response.text
        } catch (error) {
            throw error
        }
    }
}

export default AudioService
export { AudioService }
export type { AsrInstantResponse }
