export type UploadStatus = 'pending' | 'uploading' | 'completed' | 'failed';

export interface UploadProgress {
    loaded: number;
    total: number;
    status: UploadStatus;
    uploadId?: string;
}

export interface Attachment {
    file?: File;
    url: string;
    type: string;
    name: string;
    uploadProgress?: UploadProgress;
    fileId?: string;
    mimeType?: string;
    fileSize?: number;
}
