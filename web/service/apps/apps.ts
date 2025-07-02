import { ApiService } from '../base/api';
import { ApiResponse, PaginatedResponse } from '@/models/response';
import { App, SimpleApp } from '@/models/apps';

/**
 * 获取所有应用（分页）
 */
async function getAllApps(page?: number, per_page?: number): Promise<ApiResponse<PaginatedResponse<SimpleApp>>> {
    try {
        return await ApiService.getFullResponse<PaginatedResponse<SimpleApp>>('/apps/app', {
            params: {
                page,
                per_page
            }
        });
    } catch (error) {
        throw error;
    }
}

/**
 * 根据ID获取应用详情
 */
async function getAppByID(id: string): Promise<ApiResponse<App>> {
    try {
        return await ApiService.getFullResponse<App>(`/apps/app/${id}`);
    } catch (error) {
        throw error;
    }
}

/**
 * 获取默认应用
 */
async function getDefaultApp(): Promise<ApiResponse<SimpleApp>> {
    try {
        return await ApiService.getFullResponse<SimpleApp>('/apps/default');
    } catch (error) {
        throw error;
    }
}

/**
 * 获取推荐应用列表
 */
async function getRecommendedApps(): Promise<ApiResponse<SimpleApp[]>> {
    try {
        return await ApiService.getFullResponse<SimpleApp[]>('/apps/recommend');
    } catch (error) {
        throw error;
    }
}

/**
 * 搜索应用
 */
async function searchApps(search: string, page?: number, per_page?: number): Promise<ApiResponse<PaginatedResponse<SimpleApp>>> {
    try {
        return await ApiService.getFullResponse<PaginatedResponse<SimpleApp>>('/apps/search', {
            params: {
                search,
                page,
                per_page
            }
        });
    } catch (error) {
        throw error;
    }
}

/**
 * 根据标签搜索应用
 */
async function getAppsByTags(tags: string, page?: number, per_page?: number): Promise<ApiResponse<PaginatedResponse<SimpleApp>>> {
    try {
        return await ApiService.getFullResponse<PaginatedResponse<SimpleApp>>('/apps/tags', {
            params: {
                tags,
                page,
                per_page
            }
        });
    } catch (error) {
        throw error;
    }
}

/**
 * 获取所有标签
 */
async function getAllTags(): Promise<ApiResponse<string[]>> {
    try {
        return await ApiService.getFullResponse<string[]>('/apps/tags/all');
    } catch (error) {
        throw error;
    }
}

export { getAllApps, getDefaultApp, getAppByID, getRecommendedApps, searchApps, getAppsByTags, getAllTags };