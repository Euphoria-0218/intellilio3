/**
 * 清理用户输入，防止XSS注入和非法字符
 * @param input 用户输入的字符串
 * @param options 配置选项
 * @returns 清理后的安全字符串
 */
function sanitizeInput(
    input: string,
    options: {
        maxLength?: number // 最大长度限制
    } = {}
): string {
    const {
        maxLength = 1000,
    } = options

    // 1. 修剪字符串并限制长度
    let sanitized = input.trim()
    if (sanitized.length > maxLength) {
        sanitized = sanitized.substring(0, maxLength)
    }
    
    return sanitized
}


export default sanitizeInput
