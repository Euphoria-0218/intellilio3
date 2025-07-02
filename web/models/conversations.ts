export interface Conversation {
  id: string;
  name: string;
  app_id: string; //会话对应的app类型
  app_icon: string; //会话对应的app图标url
  app_type: string; //会话对应的app类型
  app_mode: string; //会话对应的app模式
  created_at: string; // Unix timestamp
  updated_at: string; // Unix timestamp
  pinned: boolean; // 是否置顶
}

export interface ConversationSetting {
  deepthinking: boolean;
  websearch: boolean;
}