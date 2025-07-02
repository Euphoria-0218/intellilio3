import { ApiService } from "../base/api";
import { Conversation } from '@/models/conversations';

// 会话相关类型定义
interface ConvCreate {
  id: string;
  app_id: string;
  name: string;
  app_type: string;
}

interface ConvResponse {
  id: string;
  app_id: string;
  app_icon: string;
  app_type: string;
  user_id: string;
  name: string;
  created_at: string;
  updated_at: string;
  pinned: boolean;
}

// 创建会话
async function createConversation(
  params: ConvCreate
): Promise<object> {
  return await ApiService.post('/conversations/add', params);
}

// 删除会话
async function deleteConversation(
  id: string
): Promise<boolean> {
  if (!id || id.trim() === '') {
    throw new Error('会话ID不能为空');
  }
  return await ApiService.get(`/conversations/delete/${id}`);
}

// 更新会话时间
async function updateConversationTime(
  id: string,
  new_time: string
): Promise<{ update_at: string }> {
  if (!id || id.trim() === '') {
    throw new Error('会话ID不能为空');
  }
  return await ApiService.post(`/conversations/${id}/update_at`, {
    new_time
  });
}

// 更新会话名称
async function renameConversation(
  id: string,
  new_name: string
): Promise<{ name: string }> {
  if (!id || id.trim() === '') {
    throw new Error('会话ID不能为空');
  }
  return await ApiService.post(`/conversations/${id}/name?new_name=${new_name}`);
}

// 置顶会话
async function pinConversation(
  id: string,
): Promise<boolean> {
  if (!id || id.trim() === '') {
    throw new Error('会话ID不能为空');
  }
  return await ApiService.post(`/conversations/${id}/pin`);
}

// 获取会话详情
async function getConversation(
  id: string
): Promise<Conversation> {
  if (!id || id.trim() === '') {
    throw new Error('会话ID不能为空');
  }
  return await ApiService.get(`/conversations/get/${id}`);
}

// 获取所有会话
async function getAllConversation(): Promise<Conversation[]> {
  return await ApiService.get('/conversations/all');
}
// 获取用户最近使用的应用
async function getUserRecentApps(
  days: number = 3,
  limit: number = 3
): Promise<{
  apps: Array<{
    id: string;
    type: string;
    mode: string;
    name: string;
    icon: string;
    last_used: string;
  }>;
  total_count: number;
  days: number;
  limit: number;
}> {
  return await ApiService.get(`/conversations/recent-apps?days=${days}&limit=${limit}`);
}

// 获取置顶会话
async function getPinnedConversations(
  limit: number = 50
): Promise<{
  conversations: Conversation[];
  total_count: number;
  limit: number;
}> {
  return await ApiService.get(`/conversations/pinned?limit=${limit}`);
}

export { 
  getUserRecentApps,
  getPinnedConversations,
  createConversation, 
  deleteConversation, 
  updateConversationTime, 
  getConversation,
  getAllConversation,
  renameConversation,
  pinConversation,
  type ConvCreate,
  type ConvResponse
};