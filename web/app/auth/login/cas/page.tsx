"use client"
import React, { useCallback, useEffect, useState } from 'react';
import { casLogin, refreshToken, verifyToken } from '@/service/auth/login';
import { getAccessToken, removeAccessToken, removeRefreshToken } from '@/utils/token';
import Loading from '@/app/components/base/loading-square';
import '@ant-design/v5-patch-for-react-19';
import toast from 'react-hot-toast';
import { useAuth } from '@/context/user';
import { isMobileDevice } from '@/utils/device';

/**
 * CAS 自动登录页面
 * 整合了原有app/login页面的登录逻辑，专门用于CAS自动登录流程
 */
const CasLoginPage = () => {
    const [showButton, setShowButton] = useState(false);
    const [loginStatus, setLoginStatus] = useState<'checking' | 'redirecting' | 'failed'>('checking');

    const CAS_SERVER = process.env.NEXT_PUBLIC_CAS_SERVER;
    const CAS_SERVICE_URL = process.env.NEXT_PUBLIC_CAS_SERVICE_URL;
    const { userInfo } = useAuth();

    /**
     * 处理登录重定向到CAS服务器
     */
    const handleLoginRedirect = useCallback(() => {
        if (!CAS_SERVER || !CAS_SERVICE_URL) {
            toast.error('CAS配置错误，请联系管理员');
            return;
        }
        
        const casLoginUrl = `${CAS_SERVER}/login?service=${CAS_SERVICE_URL}`;
        setLoginStatus('redirecting');
        window.location.href = casLoginUrl;
    }, [CAS_SERVER, CAS_SERVICE_URL]);

    /**
     * 验证并处理现有token
     */
    const handleTokenVerification = useCallback(async () => {
        try {
            let token = getAccessToken();
            
            // 如果没有access token，尝试刷新
            if (!token) {
                const refreshed = await refreshToken();
                if (refreshed.status === 'success') {
                    token = getAccessToken(); // 获取新的access token
                } else {
                    return false;
                }
            }

            if (token) {
                const res = await verifyToken();
                if (res.status === 'success') {
                    await userInfo();
                    const isMobile = isMobileDevice();
                    // 根据设备类型重定向
                    window.location.href = isMobile ? '/v2' : '/home';
                    return true;
                }
                
                // 如果token验证失败，尝试刷新
                const refreshed = await refreshToken();
                if (refreshed.status === 'success') {
                    // 用新token重试验证
                    const retryRes = await verifyToken();
                    if (retryRes.status === 'success') {
                        await userInfo();
                        const isMobile = isMobileDevice();
                        window.location.href = isMobile ? '/v2' : '/home';
                        return true;
                    }
                }
                
                // 如果所有尝试都失败了，清除tokens
                removeAccessToken();
                removeRefreshToken();
            }
            return false;
        } catch {
            return false;
        }
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    /**
     * 处理CAS回调
     */
    const handleCasCallback = useCallback(async () => {
        const urlParams = new URLSearchParams(window.location.search);
        const ticket = urlParams.get('ticket');

        if (!ticket) {
            // 没有ticket，重定向到CAS登录
            handleLoginRedirect();
            return;
        }

        try {
            setLoginStatus('checking');
            const loginResult = await casLogin(ticket);
            
            if (loginResult.status === 'success') {
                await userInfo();
                const isMobile = isMobileDevice();
                setLoginStatus('redirecting');
                window.location.href = isMobile ? '/v2' : '/home';
            } else {
                throw new Error(loginResult.msg || 'Login failed');
            }
        } catch {
            setLoginStatus('failed');
            toast.error("自动登录失败，请手动登录!", {
                duration: 5000,
            });
            setShowButton(true);
        }
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [handleLoginRedirect]);

    /**
     * 初始化登录流程
     */
    useEffect(() => {
        const initializeLoginFlow = async () => {
            try {
                // 首先检查是否有有效的token或能够刷新token
                const hasValidToken = await handleTokenVerification();
                if (hasValidToken) return;

                // 如果没有有效token，进行CAS流程
                await handleCasCallback();

                // 5秒后显示手动登录按钮
                const timer = setTimeout(() => {
                    if (loginStatus === 'checking') {
                        setShowButton(true);
                        setLoginStatus('failed');
                    }
                }, 5000);

                return () => clearTimeout(timer);
            } catch {
                setLoginStatus('failed');
                setShowButton(true);
            }
        };

        initializeLoginFlow();
    }, [handleTokenVerification, handleCasCallback, loginStatus]);

    /**
     * 渲染状态信息
     */
    const renderStatusMessage = () => {
        switch (loginStatus) {
            case 'checking':
                return (
                    <div className="text-center text-muted-foreground">
                        <p className="text-lg mb-2">正在验证登录状态...</p>
                        <p className="text-sm text-muted-foreground/80">请稍候</p>
                    </div>
                );
            case 'redirecting':
                return (
                    <div className="text-center text-primary">
                        <p className="text-lg mb-2">登录成功！</p>
                        <p className="text-sm text-muted-foreground">正在跳转...</p>
                    </div>
                );
            case 'failed':
                return (
                    <div className="text-center text-destructive">
                        <p className="text-lg mb-2">自动登录失败</p>
                        <p className="text-sm text-muted-foreground">请点击下方按钮手动登录</p>
                    </div>
                );
            default:
                return null;
        }
    };

    return (
        <>
            <div className="min-h-screen bg-background">
                <div className='flex flex-col justify-center min-h-screen py-12 sm:px-6 lg:px-8'>
                    <div className='sm:mx-auto sm:w-full sm:max-w-md'>
                        <div className='bg-card shadow-xl rounded-lg px-8 py-12 border border-border'>
                            <div className='text-center mb-8'>
                                <h1 className='text-2xl font-bold text-foreground mb-8'>
                                    CAS 统一登录
                                </h1>
                                <div className='w-full flex justify-center mb-6'>
                                    <Loading/>
                                </div>
                                {renderStatusMessage()}
                            </div>
                            
                            <div className='mt-8 text-center'>
                                {showButton && (
                                    <button
                                        onClick={handleLoginRedirect}
                                        className="w-full flex justify-center items-center px-4 py-3 border border-transparent rounded-md shadow-sm text-sm font-medium text-primary-foreground bg-primary hover:opacity-90 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-ring transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
                                        disabled={loginStatus === 'redirecting'}
                                    >
                                        <span className="mr-2">🚀</span>
                                        {loginStatus === 'redirecting' ? '跳转中...' : '点击登录'}
                                    </button>
                                )}
                            </div>
                            
                            {/* 额外信息 */}
                            <div className="mt-6 text-center">
                                <p className="text-xs text-muted-foreground">
                                    如果长时间无法自动登录，请检查网络连接或联系系统管理员
                                </p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
};

export default CasLoginPage; 