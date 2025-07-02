export interface UserAppExtraInfo {
    opening_statement: string
    suggested_questions: string[]
    deepthinking_enabled: boolean
    websearch_enabled: boolean
    upload_enabled: boolean
  }
  
  // 添加用户应用请求参数接口
  export interface AddUserAppRequest {
    prompt: string
    name: string
    description: string
    tags: string[]
    icon: string // emoji表情或者uuid
    extraInfo: UserAppExtraInfo
    is_public: boolean
  }
  
  // 用户应用响应数据接口
  export interface UserAppResponse {
    id: string
    prompt?: string
    name: string
    description: string
    author:string
    tags: string[]
    icon: string
    mode: string
    extraInfo: UserAppExtraInfo
    is_public: boolean
    created_at?: string
    updated_at?: string
  }
  