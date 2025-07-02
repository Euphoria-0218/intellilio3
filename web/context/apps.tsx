'use client'
import { SimpleApp } from '@/models/apps';
import {  getDefaultApp } from '@/service/apps/apps';
import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';

interface AppsContextType {
    loading: boolean;
    error: string | null;
    defaultapp: SimpleApp | null;
    currentAppId: string | null;
    fetchDefaultApp: () => Promise<void>;
    setCurrentAppId: (appId: string) => void;
    getCurrentAppId: () => string | null;
    removeCurrentAppId: () => void;
}

const AppsContext = createContext<AppsContextType | undefined>(undefined);

interface AppsProviderProps {
    children: ReactNode;
}

// SessionStorage 键名
const CURRENT_APP_ID_KEY = 'currentAppId';

export const AppsProvider: React.FC<AppsProviderProps> = ({ children }) => {
    const [loading, setLoading] = useState<boolean>(false);
    const [error, setError] = useState<string | null>(null);
    const [defaultapp, setDefaultApp] = useState<SimpleApp | null>(null);
    const [currentAppId, setCurrentAppIdState] = useState<string | null>(null);

    const fetchDefaultApp = async () => {
        setLoading(true);
        setError(null);
        try {
            const response = await getDefaultApp();
            if (response.status === 'success' && response.data) {
                setDefaultApp(response.data);
            }
        } catch {
            setError('获取默认应用失败');
        } finally {
            setLoading(false);
        }
    }

    // 设置当前应用ID并存储到sessionStorage
    const setCurrentAppId = (appId: string) => {
        setCurrentAppIdState(appId);
        sessionStorage.setItem(CURRENT_APP_ID_KEY, appId);
    };

    // 获取当前应用ID
    const getCurrentAppId = (): string | null => {
        return currentAppId;
    };

    // 删除当前应用ID
    const removeCurrentAppId = () => {
        setCurrentAppIdState(null);
        sessionStorage.removeItem(CURRENT_APP_ID_KEY);
    };

    // 从sessionStorage读取当前应用ID
    const loadCurrentAppIdFromStorage = () => {
        try {
            const storedAppId = sessionStorage.getItem(CURRENT_APP_ID_KEY);
            if (storedAppId) {
                setCurrentAppIdState(storedAppId);
            }
        } catch {
            if (defaultapp) {
                setCurrentAppId(defaultapp.id);
            }
        }
    };

    // Load apps on component mount
    useEffect(() => {
        if (!defaultapp) {
            fetchDefaultApp();
        }
        loadCurrentAppIdFromStorage();
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [defaultapp]);

    return (
        <AppsContext.Provider value={{ 
            loading, 
            error, 
            defaultapp, 
            currentAppId,
            fetchDefaultApp,
            setCurrentAppId,
            getCurrentAppId,
            removeCurrentAppId
        }}>
            {children}
        </AppsContext.Provider>
    );
};

export const useApps = (): AppsContextType => {
    const context = useContext(AppsContext);
    if (context === undefined) {
        throw new Error('useApps must be used within an AppsProvider');
    }
    return context;
}; 