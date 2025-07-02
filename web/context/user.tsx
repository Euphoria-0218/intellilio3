// src/contexts/UserContext.tsx
'use client'
import React, { createContext, useContext, useState, ReactNode, useCallback, useEffect } from 'react';
import { UserBaseInfo } from '../models/user';
import { clearAllTokens, hasAccessToken } from '@/utils/token';
import { getUserBaseInfo } from '@/service/userprofile/userprofile';

export type UserRole = 'student' | 'staff' | 'admin';

interface AuthContextType {
  user: UserBaseInfo;
  codeDisplayStyle: string;
  isAuthenticated: boolean;
  setLoginUserInfo: (userData: UserBaseInfo) => void;
  updateCodeDisplayStyle: (style: string) => void;
  logout: () => void;
  userInfo: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const CAS_SERVER = process.env.NEXT_PUBLIC_CAS_SERVER;
const CAS_SERVICE_URL = process.env.NEXT_PUBLIC_CAS_SERVICE_URL;

interface AuthProviderProps {
  children: ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [user, setUser] = useState<UserBaseInfo>({
    icon: null,
    name: 'Guest',
    email: '',
    role: 'student',
    auth_type: 'local',
  });
  
  // 从本地存储读取代码展示样式
  const [codeDisplayStyle, setCodeDisplayStyle] = useState<string>(() => {
    if (typeof window !== 'undefined') {
      return localStorage.getItem('codeDisplayStyle') || 'default';
    }
    return 'default';
  });

  const isAuthenticated = !!user && user.name !== 'Guest';

  const userInfo = useCallback(async () => {
    try {
      const data = await getUserBaseInfo();
      if (data) {
        setUser(data);
      } else {
        throw new Error('获取用户信息失败');
      }
    } catch (error) {
      throw error;
    }
  }, []);

  // 检查本地token并自动获取用户资料
  useEffect(() => {
    const checkTokenAndGetUserInfo = async () => {
      if (hasAccessToken()) {
        try {
          await userInfo();
        } catch {
          setUser({
            icon: null,
            name: 'Guest',
            email: '',
            role: 'student',
            auth_type: 'local',
          });
        }
      }
    };

    checkTokenAndGetUserInfo();
  }, [userInfo]);

  const setLoginUserInfo = (userData: UserBaseInfo) => {
    setUser(userData);
  };

  const updateCodeDisplayStyle = (style: string) => {
    setCodeDisplayStyle(style);
    // 保存到本地存储
    if (typeof window !== 'undefined') {
      localStorage.setItem('codeDisplayStyle', style);
    }
  };

  const logout = () => {
    const auth_type = user.auth_type;

    setUser({
      icon: null,
      name: 'Guest',
      email: '',
      role: 'student',
      auth_type: 'local',
    });

    
    // 清除本地存储的代码展示样式
    if (typeof window !== 'undefined') {
      clearAllTokens();
      localStorage.removeItem('codeDisplayStyle');
      setCodeDisplayStyle('default');
    }

    if (auth_type === 'cas') {
      window.location.href = `${CAS_SERVER}/logout?service=${CAS_SERVICE_URL}`;
    } else {
      window.location.href = '/';
    }

  };

  return (
    <AuthContext.Provider value={{ 
      user, 
      codeDisplayStyle,
      isAuthenticated, 
      setLoginUserInfo, 
      updateCodeDisplayStyle,
      logout,
      userInfo
    }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};