'use client'
import React, { createContext, useContext, useState, ReactNode, useCallback, useEffect } from 'react';
import { PublicApiService } from '@/service/base/api-public';
import { SystemInfo } from '@/models/system';

// 强制启用登录功能（仅用于测试）
// 修改此处为 true 可临时开启登录功能，无需依赖后端配置
const FORCE_ENABLE_LOGIN = true;

// 上下文类型定义
interface SystemContextType {
  systemInfo: SystemInfo | null;
  isLoading: boolean;
  error: string | null;
  refreshSystemInfo: () => Promise<void>;
  clearSystemInfo: () => void;
}

// 默认系统信息
const defaultSystemInfo: SystemInfo = {
  ENABLE_USER_LOGIN_WITH_EMAIL: false,
  ENABLE_USER_LOGIN_WITH_CAS: false,
  ENABLE_USER_REGISTER: false,
  SYSTEM_VERSION: '1.0.0',
  SERVER_EMAIL_ENABLED: false,
};

// sessionStorge 键名
const SYSTEM_INFO_STORAGE_KEY = 'system_info';
const SYSTEM_INFO_TIMESTAMP_KEY = 'system_info_timestamp';

// 创建上下文
const SystemContext = createContext<SystemContextType | undefined>(undefined);

interface SystemProviderProps {
  children: ReactNode;
}

export const SystemProvider: React.FC<SystemProviderProps> = ({ children }) => {
  const [systemInfo, setSystemInfo] = useState<SystemInfo | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  // 保存系统信息到 sessionStorge
  const saveSystemInfoToStorage = useCallback((info: SystemInfo) => {
    try {
      sessionStorage.setItem(SYSTEM_INFO_STORAGE_KEY, JSON.stringify(info));
      sessionStorage.setItem(SYSTEM_INFO_TIMESTAMP_KEY, Date.now().toString());
    } catch {
      // Error handling
    }
  }, []);

  // 从API获取系统信息
  const fetchSystemInfo = useCallback(async (): Promise<SystemInfo> => {
    try {
      const response = await PublicApiService.get<SystemInfo>('/system/info');
      return response;
    } catch (error) {
      throw error;
    }
  }, []);

  // 刷新系统信息
  const refreshSystemInfo = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    
    try {
      const info = await fetchSystemInfo();
      
      // 强制启用登录功能（仅用于测试）
      if (FORCE_ENABLE_LOGIN) {
        info.ENABLE_USER_LOGIN_WITH_EMAIL = true;
        info.ENABLE_USER_LOGIN_WITH_CAS = true;
        info.ENABLE_USER_REGISTER = true; // 可选：同时启用注册功能
      }
      
      setSystemInfo(info);
      saveSystemInfoToStorage(info);
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : '获取系统信息失败';
      setError(errorMessage);
      
      // 如果获取失败，使用默认值并应用测试配置
      const testInfo = { ...defaultSystemInfo };
      if (FORCE_ENABLE_LOGIN) {
        testInfo.ENABLE_USER_LOGIN_WITH_EMAIL = true;
        testInfo.ENABLE_USER_LOGIN_WITH_CAS = true;
        testInfo.ENABLE_USER_REGISTER = true;
      }
      setSystemInfo(testInfo);
    } finally {
      setIsLoading(false);
    }
  }, [fetchSystemInfo, saveSystemInfoToStorage]);

  // 清除系统信息
  const clearSystemInfo = useCallback(() => {
    setSystemInfo(null);
    setError(null);
    sessionStorage.removeItem(SYSTEM_INFO_STORAGE_KEY);
    sessionStorage.removeItem(SYSTEM_INFO_TIMESTAMP_KEY);
  }, []);

  // 初始化加载系统信息
  useEffect(() => {
    const initializeSystemInfo = async () => {
      // 首先尝试从 sessionStorge 加载
      try {
        const storedInfo = sessionStorage.getItem(SYSTEM_INFO_STORAGE_KEY);
        const storedTimestamp = sessionStorage.getItem(SYSTEM_INFO_TIMESTAMP_KEY);
        
        if (storedInfo && storedTimestamp) {
          const timestamp = parseInt(storedTimestamp, 10);
          const now = Date.now();
          
          if (now - timestamp < 24 * 60 * 60 * 1000) {
            const info = JSON.parse(storedInfo);
            
            // 应用测试配置（如果启用）
            if (FORCE_ENABLE_LOGIN) {
              info.ENABLE_USER_LOGIN_WITH_EMAIL = true;
              info.ENABLE_USER_LOGIN_WITH_CAS = true;
            }
            
            setSystemInfo(info);
            return; // 使用缓存数据，直接返回
          } else {
            // 数据过期，清除缓存
            sessionStorage.removeItem(SYSTEM_INFO_STORAGE_KEY);
            sessionStorage.removeItem(SYSTEM_INFO_TIMESTAMP_KEY);
          }
        }
      } catch {
        // Error handling
      }
      
      // 如果没有有效缓存，从API获取
      setIsLoading(true);
      setError(null);
      
      try {
        const response = await PublicApiService.get<SystemInfo>('/system/info');
        
        // 应用测试配置（如果启用）
        if (FORCE_ENABLE_LOGIN) {
          response.ENABLE_USER_LOGIN_WITH_EMAIL = true;
          response.ENABLE_USER_LOGIN_WITH_CAS = true;
          response.ENABLE_USER_REGISTER = true;
        }
        
        setSystemInfo(response);

        try {
          sessionStorage.setItem(SYSTEM_INFO_STORAGE_KEY, JSON.stringify(response));
          sessionStorage.setItem(SYSTEM_INFO_TIMESTAMP_KEY, Date.now().toString());
        } catch {
          // Error handling
        }
      } catch (error) {
        const errorMessage = error instanceof Error ? error.message : '获取系统信息失败';
        setError(errorMessage);
        
        // 使用默认值并应用测试配置
        const testInfo = { ...defaultSystemInfo };
        if (FORCE_ENABLE_LOGIN) {
          testInfo.ENABLE_USER_LOGIN_WITH_EMAIL = true;
          testInfo.ENABLE_USER_LOGIN_WITH_CAS = true;
        }
        setSystemInfo(testInfo);
      } finally {
        setIsLoading(false);
      }
    };

    initializeSystemInfo();
  }, []);

  // 定期刷新系统信息
  useEffect(() => {
    const interval = setInterval(async () => {
      try {
        const response = await PublicApiService.get<SystemInfo>('/system/info');
        
        // 应用测试配置（如果启用）
        if (FORCE_ENABLE_LOGIN) {
          response.ENABLE_USER_LOGIN_WITH_EMAIL = true;
          response.ENABLE_USER_LOGIN_WITH_CAS = true;
        }
        
        setSystemInfo(response);
        try {
          sessionStorage.setItem(SYSTEM_INFO_STORAGE_KEY, JSON.stringify(response));
          sessionStorage.setItem(SYSTEM_INFO_TIMESTAMP_KEY, Date.now().toString());
        } catch {
          // Error handling
        }
      } catch {
        // Error handling
      }
    }, 24 * 60 * 60 * 1000); 
    return () => clearInterval(interval);
  }, []);

  const contextValue: SystemContextType = {
    systemInfo,
    isLoading,
    error,
    refreshSystemInfo,
    clearSystemInfo,
  };

  return (
    <SystemContext.Provider value={contextValue}>
      {children}
    </SystemContext.Provider>
  );
};

// Hook for using system context
export const useSystem = (): SystemContextType => {
  const context = useContext(SystemContext);
  if (context === undefined) {
    throw new Error('useSystem must be used within a SystemProvider');
  }
  return context;
};

// 便捷的获取特定系统配置的Hook
export const useSystemConfig = () => {
  const { systemInfo } = useSystem();
  
  return {
    // 登录配置
    canLoginWithEmail: systemInfo?.ENABLE_USER_LOGIN_WITH_EMAIL ?? false,
    canLoginWithCAS: systemInfo?.ENABLE_USER_LOGIN_WITH_CAS ?? false,
    
    // 注册配置
    canRegister: systemInfo?.ENABLE_USER_REGISTER ?? false,
    
    // 邮件配置
    emailEnabled: systemInfo?.SERVER_EMAIL_ENABLED ?? false,
    
    // 系统版本
    systemVersion: systemInfo?.SYSTEM_VERSION ?? '1.0.0',
    
    // 是否已加载
    isSystemConfigLoaded: !!systemInfo,
  };
};