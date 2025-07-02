'use client'
import { useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import * as Form from '@radix-ui/react-form';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Button } from '@/app/components/ui/button';
import { Input } from '@/app/components/ui/input';
import LogoSite from '@/app/components/base/logo/logo-site';
import { ThemeButton } from '@/app/components/base/theme-button';
import { localLogin, verifyToken, refreshToken } from '@/service/auth/login';
import { getAccessToken, removeAccessToken, removeRefreshToken } from '@/utils/token';
import { showSuccess, showError } from '@/utils/toast';
import { useSystemConfig } from '@/context/system';
import { useAuth } from '@/context/user';
import { isMobileDevice } from '@/utils/device';
import Loading from '@/app/components/base/loading-square';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isCheckingToken, setIsCheckingToken] = useState(true);
  const [agreeToPolicy, setAgreeToPolicy] = useState(false);
  const router = useRouter();
  const { userInfo } = useAuth();
  
  // 获取系统配置
  const {
    canLoginWithEmail,
    canLoginWithCAS,
    canRegister,
    isSystemConfigLoaded
  } = useSystemConfig();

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
          router.push(isMobile ? '/v2' : '/home');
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
            router.push(isMobile ? '/v2' : '/home');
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
  }, [router, userInfo]);

  // 页面加载时检查token
  useEffect(() => {
    const checkTokenOnLoad = async () => {
      if (isSystemConfigLoaded) {
        setIsCheckingToken(true);
        const hasValidToken = await handleTokenVerification();
        if (!hasValidToken) {
          setIsCheckingToken(false);
        }
      }
    };

    checkTokenOnLoad();
  }, [isSystemConfigLoaded, handleTokenVerification]);
  
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // 检查是否启用了邮箱登录
    if (!canLoginWithEmail) {
      showError('邮箱登录功能未启用');
      return;
    }
    
    if (!agreeToPolicy) {
      showError('请先同意隐私政策和用户协议');
      return;
    }
    
    if (!email || !password) {
      showError('请输入邮箱和密码');
      return;
    }
    
    setIsLoading(true);
    
    try {
      const result = await localLogin({
        email: email,
        password: password,
        client_type: 'web'
      });
      
      if (result.status === 'success') {
        showSuccess(result.msg || '登录成功');
        await userInfo();
        const isMobile = isMobileDevice();
        // 根据设备类型重定向
        router.push(isMobile ? '/v2' : '/home');
      } else {
        showError(result.msg || '登录失败');
      }
    } catch {
      showError('登录失败，请稍后重试');
    } finally {
      setIsLoading(false);
    }
  };

  const handleCasLogin = () => {
    if (!canLoginWithCAS) {
      showError('CAS登录功能未启用');
      return;
    }
    // 直接跳转到CAS登录页面，由CAS页面处理具体的登录流程
    router.push('/auth/login/cas');
  };

  // 如果系统配置还未加载或正在检查token，显示加载状态
  if (!isSystemConfigLoaded || isCheckingToken) {
    return (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="min-h-screen flex items-center justify-center bg-background"
      >
        <div className="text-center">
          <div className='w-full flex justify-center mb-6'>
              <Loading/>
          </div>
          <p className="text-lg font-medium text-foreground mb-2">
            {!isSystemConfigLoaded ? '加载系统配置中...' : '验证登录状态...'}
          </p>
          <p className="text-sm text-muted-foreground">请稍候</p>
        </div>
      </motion.div>
    );
  }

  // 如果没有启用任何登录方式，显示提示
  if (!canLoginWithEmail && !canLoginWithCAS) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 1 }}
        className="min-h-screen flex items-center justify-center bg-gradient-to-br"
      >
        <div className="text-center p-8">
          <LogoSite className='h-12 mx-auto mb-4' />
          <h1 className="text-2xl font-bold text-foreground mb-2">登录功能暂未开放</h1>
          <p className="text-muted-foreground">系统管理员尚未启用登录功能，请稍后再试</p>
        </div>
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 1 }}
      className="min-h-screen flex items-center justify-center bg-gradient-to-br p-4"
    >
      <div className="w-[95vw] sm:w-[90vw] lg:w-[85vw] max-w-[1200px] min-h-[60vh] flex rounded-xl shadow-lg overflow-hidden">
        <div className="hidden w-3/5 lg:flex bg-gradient-to-br from-primary/20 via-primary/10 to-primary/5 dark:from-primary/30 dark:via-primary/20 dark:to-primary/10 relative p-8">
          <div className="text-start text-white flex flex-col justify-center">
            <h1 className="text-4xl lg:text-5xl xl:text-6xl font-extrabold mb-6 lg:mb-8 text-foreground">
              欢迎👋
            </h1>
            <h1 className="text-4xl lg:text-5xl xl:text-6xl font-extrabold mb-6 lg:mb-8 text-foreground">
              使用智源南狮
            </h1>
            {/* <h1 className="text-4xl lg:text-5xl xl:text-6xl font-extrabold mb-6 lg:mb-8 text-foreground">
              本地化部署DeepSeek 
            </h1> */}
          </div>
        </div>

        <div className="bg-card w-full lg:w-2/5 p-6 lg:p-8 space-y-6 lg:space-y-8 relative flex flex-col justify-center">
          {/* Theme toggle button */}
          <div className='w-full flex justify-between items-center mb-4'>
            <LogoSite className='h-6' />
            <ThemeButton/>
          </div>

          {/* 移动端欢迎区域 */}
          <div className="lg:hidden text-center py-4">
            <h1 className="text-3xl font-extrabold mb-2 bg-gradient-to-r from-primary to-primary/70 bg-clip-text text-transparent">
              欢迎使用智源南狮
            </h1>
            <p className="text-sm text-muted-foreground">
              本地化部署DeepSeek
            </p>
          </div>

          <div className="text-center mt-4">
            <h1 className="text-2xl lg:text-3xl font-bold text-foreground">
              登录
            </h1>
          </div>

          {/* 邮箱登录表单 - 仅在启用时显示 */}
          {canLoginWithEmail && (
            <Form.Root onSubmit={handleSubmit} className="mt-8 space-y-6">
              <div className="space-y-4">
                <Form.Field name="email">
                  <div className="flex items-center justify-between">
                    <Form.Label className="block text-sm font-medium text-foreground">邮箱</Form.Label>
                    <Form.Message match="valueMissing" className="text-sm text-destructive">
                      请输入邮箱
                    </Form.Message>
                    <Form.Message match="typeMismatch" className="text-sm text-destructive">
                      请输入有效的邮箱
                    </Form.Message>
                  </div>
                  <Form.Control asChild>
                    <Input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="mt-1"
                      placeholder="邮箱"
                      disabled={isLoading}
                    />
                  </Form.Control>
                </Form.Field>

                <Form.Field name="password">
                  <div className="flex items-center justify-between">
                    <Form.Label className="block text-sm font-medium text-foreground">密码</Form.Label>
                  </div>
                  <Form.Control asChild>
                    <Input
                      type="password"
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="mt-1"
                      placeholder="请输入密码"
                      disabled={isLoading}
                    />
                  </Form.Control>
                  <Form.Message match="valueMissing" className="text-sm text-destructive">
                    请输入密码
                  </Form.Message>
                </Form.Field>

                <div className="flex items-center justify-between">
                  <div className="flex items-center">
                    <Input
                      id="agree-policy"
                      name="agree-policy"
                      type="checkbox"
                      checked={agreeToPolicy}
                      onChange={(e) => setAgreeToPolicy(e.target.checked)}
                      className="h-4 w-4"
                      disabled={isLoading}
                    />
                    <label htmlFor="agree-policy" className="ml-2 block text-sm text-foreground">
                      我已阅读并同意
                      <Link href="/privacy" className="ml-1 font-medium text-primary hover:text-primary/80 transition-colors">
                        隐私政策
                      </Link>
                      &
                      <Link href="/privacy" className="font-medium text-primary hover:text-primary/80 transition-colors">
                        用户协议
                      </Link>
                    </label>
                  </div>
                  
                  {/* 忘记密码链接 - 仅在启用邮箱登录和邮件功能时显示 */}
                  {canLoginWithEmail && (
                    <Link 
                      href="/auth/reset-password" 
                      className="text-sm font-medium text-primary hover:text-primary/80 transition-colors"
                    >
                      忘记密码？
                    </Link>
                  )}
                </div>
              </div>

              <div className="flex space-x-4">
                <Form.Submit asChild>
                  <Button
                    variant="default"
                    className="flex-1 w-full font-black"
                    disabled={isLoading}
                  >
                    {isLoading ? '登录中...' : '登录'}
                  </Button>
                </Form.Submit>
                
                {/* 注册按钮 - 仅在启用时显示 */}
                {canRegister && (
                  <Link href="/auth/register" className="flex-1 w-full">
                    <Button
                      variant="outline"
                      className="w-full font-black"
                    >
                      注册
                    </Button>
                  </Link>
                )}
              </div>
            </Form.Root>
          )}

          {/* 分隔线 - 仅在两种登录方式都启用时显示 */}
          {canLoginWithEmail && canLoginWithCAS && (
            <div className="mt-6">
              <div className="relative">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-border" />
                </div>
                <div className="relative flex justify-center text-sm">
                  <span className="px-2 bg-card text-muted-foreground">
                    其他登录方式
                  </span>
                </div>
              </div>
            </div>
          )}

          {/* CAS登录 - 仅在启用时显示 */}
          {canLoginWithCAS && (
            <div className={canLoginWithEmail ? "mt-6 center" : "center"}>
              <Button 
                variant="outline" 
                className="w-full"
                onClick={handleCasLogin}
                disabled={isLoading}
              >
                <div className="flex items-center justify-center">
                  <NNULogo className="h-5 w-5 mr-2" />
                  <span className='font-black'>南师大统一身份认证</span>
                </div>
              </Button>
            </div>
          )}
        </div>
      </div>
    </motion.div>
  );
}

// Icons for NNU and education theme
function NNULogo({ className }: { className?: string }) {
  return (
    <img src='/logo/nnu.png' className={className} />
  );
}