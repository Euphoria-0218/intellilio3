import { ApiService } from "../base/api";
import { Version } from "@/models/changelog";

export async function getChangeLog(): Promise<Version[]> {
    const data = await ApiService.get<Version[]>('/changelog');
    return data
}
