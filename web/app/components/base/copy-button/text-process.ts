/**
 * 去除文本中指定标签及其内容的工具函数
 */

/**
 * 去除文本中的 <think></think> 和 <tool></tool> 标签及其内容
 * @param text 需要处理的文本
 * @returns 处理后的文本
 */
export function removeTagsAndContent(text: string): string {
  if (!text) return text;
  
  // 去除 <think></think> 标签及其内容（支持多行和嵌套）
  let processedText = text.replace(/<think>[\s\S]*?<\/think>/gi, '');
  
  // 去除 <tool></tool> 标签及其内容（支持多行和嵌套）
  processedText = processedText.replace(/<tool>[\s\S]*?<\/tool>/gi, '');
  
  // 清理多余的空行（连续的换行符替换为单个换行符）
  processedText = processedText.replace(/\n\s*\n\s*\n/g, '\n\n');
  
  // 去除首尾空白字符
  return processedText.trim();
}

/**
 * 更灵活的标签移除函数，可以指定要移除的标签名称
 * @param text 需要处理的文本
 * @param tagNames 要移除的标签名称数组
 * @returns 处理后的文本
 */
export function removeCustomTagsAndContent(text: string, tagNames: string[]): string {
  if (!text || !tagNames || tagNames.length === 0) return text;
  
  let processedText = text;
  
  // 遍历所有要移除的标签
  tagNames.forEach(tagName => {
    // 转义特殊字符，创建正则表达式
    const escapedTagName = tagName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const regex = new RegExp(`<${escapedTagName}>[\\\s\\\S]*?<\/${escapedTagName}>`, 'gi');
    processedText = processedText.replace(regex, '');
  });
  
  // 清理多余的空行
  processedText = processedText.replace(/\n\s*\n\s*\n/g, '\n\n');
  
  return processedText.trim();
}

/**
 * 专门用于移除思考标签的函数
 * @param text 需要处理的文本
 * @returns 处理后的文本
 */
export function removeThinkTags(text: string): string {
  return removeCustomTagsAndContent(text, ['think']);
}

/**
 * 专门用于移除工具标签的函数
 * @param text 需要处理的文本
 * @returns 处理后的文本
 */
export function removeToolTags(text: string): string {
  return removeCustomTagsAndContent(text, ['tool']);
}

/**
 * 同时移除思考和工具标签的便捷函数
 * @param text 需要处理的文本
 * @returns 处理后的文本
 */
export function removeThinkAndToolTags(text: string): string {
  return removeCustomTagsAndContent(text, ['think', 'tool']);
}

/**
 * 删除文本中的所有HTML代码（包括标签和标签之间的内容），但保留markdown代码块
 * @param text 需要处理的文本
 * @returns 处理后的文本
 */
export function removeHtmlButKeepMarkdownCodeBlocks(text: string): string {
  if (!text) return text;
  
  // 先保存所有markdown代码块内容
  const codeBlocks: string[] = [];
  const codeBlockPlaceholder = '___MARKDOWN_CODE_BLOCK___';
  
  // 匹配markdown代码块（```开始和结束的）
  let processedText = text.replace(/```[\s\S]*?```/g, (match) => {
    codeBlocks.push(match);
    return `${codeBlockPlaceholder}${codeBlocks.length - 1}`;
  });
  
  // 匹配行内代码块（`代码`）
  processedText = processedText.replace(/`[^`\n]*`/g, (match) => {
    codeBlocks.push(match);
    return `${codeBlockPlaceholder}${codeBlocks.length - 1}`;
  });
  
  // 移除完整的HTML元素（包括标签和内容）
  // 支持自闭合标签和配对标签
  processedText = processedText.replace(/<[^>]*\/>/g, ''); // 自闭合标签
  processedText = processedText.replace(/<([a-zA-Z][^>]*?)>[\s\S]*?<\/\1>/gi, ''); // 配对标签及其内容
  
  // 移除剩余的单独标签（防止不匹配的标签）
  processedText = processedText.replace(/<[^>]*>/g, '');
  
  // 清理多余的空行
  processedText = processedText.replace(/\n\s*\n\s*\n/g, '\n\n');
  
  // 恢复markdown代码块
  codeBlocks.forEach((codeBlock, index) => {
    processedText = processedText.replace(
      `${codeBlockPlaceholder}${index}`,
      codeBlock
    );
  });
  
  return processedText.trim();
}
