export interface GenerateVideoResponse {
  video_id: string;
}

export interface VideoStatusResponse {
  status: string; // pending/completed/failed
  video_url?: string;
  thumbnail_url?: string;
  error?: any;
}