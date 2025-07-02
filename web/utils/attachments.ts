import { Attachment } from "@/models/attachment";
import { getFileType } from "./file";

// 提取为独立函数
export const createAttachment = async (file: File): Promise<Attachment> => {
    const type = getFileType(file);
    
    // 为所有文件类型创建blob URL
    const url = URL.createObjectURL(file);
    
    return {
        file,
        url,
        type,
        name: file.name,
        uploadProgress: {
            loaded: 0,
            total: file.size,
            status: 'pending'
        },
        mimeType: file.type,
        fileSize: file.size
    };
};