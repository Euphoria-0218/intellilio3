import re

def clean_markdown(text):
    """
    清理Markdown文本但保留换行符
    
    参数:
        text (str): 原始Markdown文本
        
    返回:
        str: 清理后的文本，保留换行但移除其他不需要的元素
    """
    # 移除HTML标签及其内容（保留换行符）
    text = re.sub(r'<[^>]*>.*?</[^>]*>', '', text, flags=re.DOTALL)
    text = re.sub(r'<[^>]+>', '', text)  # 自闭合标签
    
    # 移除Markdown链接和图片（保留换行符）
    text = re.sub(r'!\[.*?\]\(.*?\)', '', text)  # 图片
    text = re.sub(r'\[(.*?)\]\(.*?\)', r'\1', text)  # 链接保留文字
    
    # 移除所有URL（保留换行符）
    text = re.sub(r'http[s]?://(?:[a-zA-Z]|[0-9]|[$-_@.&+]|[!*\\(\\),]|(?:%[0-9a-fA-F][0-9a-fA-F]))+', '', text)
    text = re.sub(r'www\.(?:[a-zA-Z]|[0-9]|[$-_@.&+]|[!*\\(\\),]|(?:%[0-9a-fA-F][0-9a-fA-F]))+', '', text)
    
    # 移除代码块和内联代码（保留换行符）
    text = re.sub(r'```.*?```', '', text, flags=re.DOTALL)
    text = re.sub(r'`[^`]+`', '', text)
    
    # 移除Markdown格式标记（保留换行符）
    text = re.sub(r'^#+\s*', '', text, flags=re.MULTILINE)  # 标题
    text = re.sub(r'\*{1,2}(.*?)\*{1,2}', r'\1', text)  # 加粗/斜体
    text = re.sub(r'_{1,2}(.*?)_{1,2}', r'\1', text)  # 下划线强调
    text = re.sub(r'^[\*\+\-]\s+', '', text, flags=re.MULTILINE)  # 列表
    text = re.sub(r'^>\s*', '', text, flags=re.MULTILINE)  # 引用
    
    # 移除HTML实体（保留换行符）
    text = re.sub(r'&[a-z]+;', '', text)
    
    # 清理多余空格（但不合并换行）
    text = re.sub(r'[^\S\n]+', ' ', text)  # 多个空格变一个，保留换行
    text = re.sub(r' *\n *', '\n', text)  # 清理行首行尾空格
    text = text.strip()
    
    return text
