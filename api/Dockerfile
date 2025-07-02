# 使用 python:3.12-slim 作为基础镜像
FROM python:3.12-slim

# 设置工作目录
WORKDIR /app

# 安装构建所需的依赖
RUN apt-get update && apt-get install -y \
    libpq-dev \
    gcc \
    && rm -rf /var/lib/apt/lists/*

# 复制 requirements.txt 文件到工作目录
COPY requirements.txt .

# 升级 pip
RUN pip install --upgrade pip

# 使用清华源安装项目依赖
RUN pip install --no-cache-dir -i https://pypi.tuna.tsinghua.edu.cn/simple -r requirements.txt

# 复制当前目录下的所有文件到工作目录
COPY . .

