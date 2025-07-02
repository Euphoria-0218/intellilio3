import { getAccessToken } from "@/utils/token";
import { handleAxiosError } from "../base/error";
import { AxiosResponse } from "axios";
import apiClient from "../base/api";
import { ApiResponse } from "@/models/response";



interface FeedbackBase {
  feedback_type: string;
  content: string;
  email?: string;
}


// Add new feedback
export async function addFeedback(
  feedback: FeedbackBase
): Promise<ApiResponse<object>> {
  try {
    const apiUrl = `/feedbacks/`;
    const token = getAccessToken();
    
    const config = {
      method: 'post',
      url: apiUrl,
      headers: { 
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      },
      data: feedback
    };
    
    const response: AxiosResponse<ApiResponse<object>>= await apiClient(config);
    return response.data;
  } catch (error) {
    return handleAxiosError(error);
  }
}


