import { ApiService } from "../base/api";
import { Version } from "@/models/changelog";

async function getChangeLog(): Promise<{ status: string; data: Version[] | null; msg?: string; code?: number }> {
    try {
        const data = await ApiService.get<Version[]>('/changelog');
        return {
            status: 'success',
            data: data,
        };
    } catch {
        return {
            status: 'error',
            data: null,
            msg: '获取更新日志失败',
            code: 500
        };
    }
}

export { getChangeLog };