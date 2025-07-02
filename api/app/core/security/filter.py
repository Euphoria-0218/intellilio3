__all__ = ["DFAFilter"]


class DFAFilter:
    """Filter Messages from keywords
    Use DFA to keep algorithm perform constantly
    """

    def __init__(self):
        self.keyword_chains = {}
        self.delimit = "\x00"

    def load_keywords_from_file(self, file_path):
        try:
            with open(file_path, "r", encoding="utf-8") as file:
                for line in file:
                    keyword = line.strip()
                    if keyword:
                        self.add(keyword)
        except FileNotFoundError:
            print(f"文件 {file_path} 未找到。")
        except Exception as e:
            print(f"加载文件时出现错误: {e}")

    def add(self, keyword):
        keyword = keyword.lower()
        chars = keyword.strip()
        if not chars:
            return
        level = self.keyword_chains
        for i in range(len(chars)):
            if chars[i] in level:
                level = level[chars[i]]
            else:
                if not isinstance(level, dict):
                    break
                for j in range(i, len(chars)):
                    level[chars[j]] = {}
                    last_level, last_char = level, chars[j]
                    level = level[chars[j]]
                last_level[last_char] = {self.delimit: 0}
                break
        if i == len(chars) - 1:
            level[self.delimit] = 0

    def has_keyword(self, message):
        message = message.lower()
        start = 0
        while start < len(message):
            level = self.keyword_chains
            step_ins = 0
            for char in message[start:]:
                if char in level:
                    step_ins += 1
                    if self.delimit in level[char]:
                        return True
                    level = level[char]
                else:
                    break
            start += 1
        return False
