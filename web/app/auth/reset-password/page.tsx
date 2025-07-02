'use client'
import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import * as Form from '@radix-ui/react-form';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Button } from '@/app/components/ui/button';
import { Input } from '@/app/components/ui/input';
import LogoSite from '@/app/components/base/logo/logo-site';
import { ThemeButton } from '@/app/components/base/theme-button';
import { useSystemConfig } from '@/context/system';
import { resetPassword, sendPasswordResetCode } from '@/service/auth/reset-password';
import { showSuccess, showError } from '@/utils/toast';

export default function ResetPasswordPage() {
  const [email, setEmail] = useState('');
  const [verificationCode, setVerificationCode] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isCodeLoading, setIsCodeLoading] = useState(false);
  const [showVerificationCodeField, setShowVerificationCodeField] = useState(false);
  const [codeCountdown, setCodeCountdown] = useState(0);
  const router = useRouter();

  // 获取系统配置
  const {
    canLoginWithEmail,
    emailEnabled,
    isSystemConfigLoaded
  } = useSystemConfig();

  // 验证码倒计时
  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (codeCountdown > 0) {
      timer = setTimeout(() => setCodeCountdown(codeCountdown - 1), 1000);
    }
    return () => clearTimeout(timer);
  }, [codeCountdown]);

  // 检查系统是否支持邮箱登录和邮件功能
  useEffect(() => {
    if (isSystemConfigLoaded && (!canLoginWithEmail || !emailEnabled)) {
      showError('系统当前不支持邮箱密码重置功能');
      router.push('/auth/login');
    }
  }, [isSystemConfigLoaded, canLoginWithEmail, emailEnabled, router]);

  // 表单验证
  const validateForm = () => {
    if (!email.trim()) {
      showError('请输入邮箱地址');
      return false;
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      showError('请输入有效的邮箱地址');
      return false;
    }
    if (!showVerificationCodeField) {
      showError('请先获取验证码');
      return false;
    }
    if (!verificationCode.trim()) {
      showError('请输入验证码');
      return false;
    }
    if (!password) {
      showError('请输入新密码');
      return false;
    }
    if (password.length < 6) {
      showError('密码至少需要6个字符');
      return false;
    }
    if (password !== confirmPassword) {
      showError('两次输入的密码不一致');
      return false;
    }
    return true;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    setIsLoading(true);
    try {
      const result = await resetPassword({
        email: email.trim(),
        verification_code: verificationCode.trim(),
        new_password: password
      });

      if (result.status === 'success') {
        showSuccess(result.msg || '密码重置成功！请使用新密码登录');
        router.push('/auth/login');
      } else {
        showError(result.msg || '密码重置失败，请重试');
      }
    } catch {
      showError('密码重置失败，请检查网络连接后重试');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSendVerificationCode = async () => {
    if (!email.trim()) {
      showError('请先输入邮箱地址');
      return;
    }
    
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      showError('请输入有效的邮箱地址');
      return;
    }

    setIsCodeLoading(true);
    try {
      const result = await sendPasswordResetCode({ email: email.trim() });
      
      if (result.status === 'success') {
        showSuccess(result.msg || '验证码已发送到您的邮箱');
        setShowVerificationCodeField(true);
        setCodeCountdown(60); // 60秒倒计时
      } else {
        showError(result.msg || '验证码发送失败');
      }
    } catch {
      showError('验证码发送失败，请检查网络连接后重试');
    } finally {
      setIsCodeLoading(false);
    }
  };

  // 如果系统配置还未加载，显示加载状态
  if (!isSystemConfigLoaded) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">正在加载系统配置...</p>
        </div>
      </div>
    );
  }

  // 如果系统不支持邮箱登录或邮件功能，显示提示
  if (!canLoginWithEmail || !emailEnabled) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="text-center max-w-md">
          <h1 className="text-2xl font-bold text-foreground mb-4">密码重置不可用</h1>
          <p className="text-muted-foreground mb-6">
            系统当前不支持邮箱密码重置功能，请联系管理员或使用其他登录方式。
          </p>
          <Link href="/auth/login">
            <Button variant="default">返回登录</Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="min-h-screen flex items-center justify-center bg-background"
    >
      <div className="flex w-full max-w-md rounded-xl shadow-lg overflow-hidden bg-card border border-border">
        <div className="w-full p-8 space-y-8 relative">
          {/* Theme toggle button */}
          <div className='w-full flex justify-between items-center'>
            <LogoSite className='h-6' />
            <ThemeButton/>
          </div>

          <div className="text-center">
            <h1 className="text-3xl font-bold text-card-foreground">
              重置密码
            </h1>
            <p className="mt-2 text-sm text-muted-foreground">
              请输入您的邮箱并设置新密码
            </p>
          </div>

          <Form.Root onSubmit={handleSubmit} className="mt-8 space-y-6">
            <div className="space-y-4">
              <Form.Field name="email">
                <div className="flex items-center justify-between">
                  <Form.Label className="block text-sm font-medium text-card-foreground">邮箱</Form.Label>
                  <Form.Message match="valueMissing" className="text-sm text-destructive">
                    请输入邮箱
                  </Form.Message>
                  <Form.Message match="typeMismatch" className="text-sm text-destructive">
                    请输入有效的邮箱
                  </Form.Message>
                </div>
                <div className="flex gap-2">
                  <Form.Control asChild>
                    <Input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="mt-1 flex-1"
                      placeholder="请输入注册邮箱"
                      disabled={isLoading}
                    />
                  </Form.Control>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={handleSendVerificationCode}
                    disabled={!email || isLoading || isCodeLoading || codeCountdown > 0}
                    className="mt-1 shrink-0"
                  >
                    {isCodeLoading ? '发送中...' : 
                     codeCountdown > 0 ? `${codeCountdown}s` : '获取验证码'}
                  </Button>
                </div>
              </Form.Field>

              {showVerificationCodeField && (
                <Form.Field name="verificationCode">
                  <div className="flex items-center justify-between">
                    <Form.Label className="block text-sm font-medium text-card-foreground">验证码</Form.Label>
                    <Form.Message match="valueMissing" className="text-sm text-destructive">
                      请输入验证码
                    </Form.Message>
                  </div>
                  <Form.Control asChild>
                    <Input
                      type="text"
                      required
                      value={verificationCode}
                      onChange={(e) => setVerificationCode(e.target.value)}
                      className="mt-1"
                      placeholder="请输入邮箱验证码"
                      disabled={isLoading}
                    />
                  </Form.Control>
                </Form.Field>
              )}

              <Form.Field name="password">
                <div className="flex items-center justify-between">
                  <Form.Label className="block text-sm font-medium text-card-foreground">新密码</Form.Label>
                  <Form.Message match="valueMissing" className="text-sm text-destructive">
                    请输入新密码
                  </Form.Message>
                </div>
                <Form.Control asChild>
                  <Input
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="mt-1"
                    placeholder="请输入新密码（至少6个字符）"
                    disabled={isLoading}
                  />
                </Form.Control>
              </Form.Field>

              <Form.Field name="confirmPassword">
                <div className="flex items-center justify-between">
                  <Form.Label className="block text-sm font-medium text-card-foreground">确认新密码</Form.Label>
                  <Form.Message match="valueMissing" className="text-sm text-destructive">
                    请再次输入新密码
                  </Form.Message>
                </div>
                <Form.Control asChild>
                  <Input
                    type="password"
                    required
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    className="mt-1"
                    placeholder="请再次输入新密码"
                    disabled={isLoading}
                  />
                </Form.Control>
                {password && confirmPassword && password !== confirmPassword && (
                  <div className="text-sm text-destructive mt-1">两次输入的密码不一致</div>
                )}
              </Form.Field>
            </div>

            <div className="flex space-x-4">
              <Form.Submit asChild>
                <Button
                  variant="default"
                  className="flex-1 w-full"
                  disabled={isLoading}
                >
                  {isLoading ? '重置中...' : '重置密码'}
                </Button>
              </Form.Submit>
              
              <Link href="/auth/login" className="flex-1 w-full">
                <Button
                  variant="outline"
                  className="w-full"
                  disabled={isLoading}
                >
                  返回登录
                </Button>
              </Link>
            </div>
          </Form.Root>

          <div className="text-center">
            <p className="text-sm text-muted-foreground">
              记起密码了？
              <Link href="/auth/login" className="ml-1 font-medium text-primary hover:text-primary/80">
                立即登录
              </Link>
            </p>
          </div>
        </div>
      </div>
    </motion.div>
  );
}