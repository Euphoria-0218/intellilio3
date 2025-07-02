// 对应后端 ResponseModel 的接口定义
export interface ApiResponse<T = any> {
    status: 'success' | 'error';
    code: number;
    msg?: string;
    data?: T;
}

// 为了向后兼容，保留原有的接口
export interface LegacyApiResponse<T> {
    status: string;
    data: T;
    msg: string;
    code: number;
}

// 通用的分页响应类型
export interface PaginatedResponse<T> {
    total_pages: number;
    page: number;
    pre_page: number;
    items: T[];
}


export interface ResponseModel<T = any> {
    status: 'success' | 'error'
    code: number
    msg?: string
    data?: T
}

