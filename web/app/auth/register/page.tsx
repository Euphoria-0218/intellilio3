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
import { register, sendVerificationCode } from '@/service/auth/register';
import { showSuccess, showError } from '@/utils/toast';

export default function RegisterPage() {
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [invitationCode, setInvitationCode] = useState('');
  const [verificationCode, setVerificationCode] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isCodeLoading, setIsCodeLoading] = useState(false);
  const [agreeToPolicy, setAgreeToPolicy] = useState(false);
  const [showVerificationCodeField, setShowVerificationCodeField] = useState(false);
  const [codeCountdown, setCodeCountdown] = useState(0);
  const router = useRouter();

  // 获取系统配置
  const {
    canRegister,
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

  // 检查系统是否允许注册
  useEffect(() => {
    if (isSystemConfigLoaded && !canRegister) {
      showError('系统当前不允许用户注册');
      router.push('/auth/login');
    }
  }, [isSystemConfigLoaded, canRegister, router]);

  // 表单验证
  const validateForm = () => {
    if (!username.trim()) {
      showError('请输入用户名');
      return false;
    }
    if (username.length < 3) {
      showError('用户名至少需要3个字符');
      return false;
    }
    if (!email.trim()) {
      showError('请输入邮箱');
      return false;
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      showError('请输入有效的邮箱地址');
      return false;
    }
    if (!password) {
      showError('请输入密码');
      return false;
    }
    if (password.length < 8) {
      showError('密码至少需要8个字符');
      return false;
    }

    if (password.length > 40) {
      showError('密码最多40个字符');
      return false;
    }

    // 增加密码校验：必须包含大小写字母和数字
    const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).+$/;
    if (!passwordRegex.test(password)) {
      showError('密码需包含大写字母、小写字母和数字');
      return false;
    }
    if (password !== confirmPassword) {
      showError('两次输入的密码不一致');
      return false;
    }
    if (!invitationCode.trim()) {
      showError('请输入邀请码');
      return false;
    }
    if (emailEnabled && showVerificationCodeField && !verificationCode.trim()) {
      showError('请输入验证码');
      return false;
    }
    if (!agreeToPolicy) {
      showError('请先同意隐私政策和用户协议');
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
      const result = await register({
        username: username.trim(),
        email: email.trim(),
        password,
        invitation_code: invitationCode.trim(),
        verification_code: showVerificationCodeField ? verificationCode.trim() : undefined
      });

      if (result) {
        showSuccess('注册成功！请登录您的账号');
        router.push('/auth/login');
      } else {
        showError('注册失败，请重试');
      }
    } catch (error: any) {
      showError('注册失败:' + error.message || '未知错误');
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
      const result = await sendVerificationCode({ email: email.trim() });
      
      if (result) {
        showSuccess('验证码已发送');
        setShowVerificationCodeField(true);
        setCodeCountdown(60); // 60秒倒计时
      } else {
        showError('验证码发送失败');
      }
    } catch (error) {
      showError('验证码发送失败，请检查网络连接后重试' + error);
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

  // 如果系统不允许注册，显示提示
  if (!canRegister) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="text-center max-w-md">
          <h1 className="text-2xl font-bold text-foreground mb-4">注册暂不可用</h1>
          <p className="text-muted-foreground mb-6">系统当前不允许新用户注册，请联系管理员或稍后再试。</p>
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
              注册新账号
            </h1>
            <p className="mt-2 text-sm text-muted-foreground">
              创建您的个人账号
            </p>
          </div>

          <Form.Root onSubmit={handleSubmit} className="mt-8 space-y-6">
            <div className="space-y-4">
              <Form.Field name="username">
                <div className="flex items-center justify-between">
                  <Form.Label className="block text-sm font-medium text-card-foreground">用户名</Form.Label>
                  <Form.Message match="valueMissing" className="text-sm text-destructive">
                    请输入用户名
                  </Form.Message>
                </div>
                <Form.Control asChild>
                  <Input
                    type="text"
                    required
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    className="mt-1"
                    placeholder="请输入用户名"
                    disabled={isLoading}
                  />
                </Form.Control>
              </Form.Field>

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
                      placeholder="请输入邮箱"
                      disabled={isLoading}
                    />
                  </Form.Control>
                  {emailEnabled && (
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
                  )}
                </div>
              </Form.Field>

              {emailEnabled && showVerificationCodeField && (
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
                      placeholder="请输入验证码"
                      disabled={isLoading}
                    />
                  </Form.Control>
                </Form.Field>
              )}

              <Form.Field name="password">
                <div className="flex items-center justify-between">
                  <Form.Label className="block text-sm font-medium text-card-foreground">密码</Form.Label>
                  <Form.Message match="valueMissing" className="text-sm text-destructive">
                    请输入密码
                  </Form.Message>
                </div>
                <Form.Control asChild>
                  <Input
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="mt-1"
                    placeholder="请输入密码（至少8个字符，包含大小写字母和数字）"
                    disabled={isLoading}
                  />
                </Form.Control>
              </Form.Field>

              <Form.Field name="confirmPassword">
                <div className="flex items-center justify-between">
                  <Form.Label className="block text-sm font-medium text-card-foreground">确认密码</Form.Label>
                  <Form.Message match="valueMissing" className="text-sm text-destructive">
                    请再次输入密码
                  </Form.Message>
                </div>
                <Form.Control asChild>
                  <Input
                    type="password"
                    required
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    className="mt-1"
                    placeholder="请再次输入密码"
                    disabled={isLoading}
                  />
                </Form.Control>
                {password && confirmPassword && password !== confirmPassword && (
                  <div className="text-sm text-destructive mt-1">两次输入的密码不一致</div>
                )}
              </Form.Field>

              <Form.Field name="invitationCode">
                <div className="flex items-center justify-between">
                  <Form.Label className="block text-sm font-medium text-card-foreground">邀请码</Form.Label>
                  <Form.Message match="valueMissing" className="text-sm text-destructive">
                    请输入邀请码
                  </Form.Message>
                </div>
                <Form.Control asChild>
                  <Input
                    type="text"
                    required
                    value={invitationCode}
                    onChange={(e) => setInvitationCode(e.target.value)}
                    className="mt-1"
                    placeholder="请输入邀请码"
                    disabled={isLoading}
                  />
                </Form.Control>
              </Form.Field>

              <div className="flex items-start space-x-2">
                <Input
                  id="agree-policy"
                  name="agree-policy"
                  type="checkbox"
                  checked={agreeToPolicy}
                  onChange={(e) => setAgreeToPolicy(e.target.checked)}
                  className="mt-1 h-4 w-4"
                  disabled={isLoading}
                />
                <label htmlFor="agree-policy" className="text-sm text-card-foreground leading-5">
                  我已阅读并同意
                  <Link href="/privacy" className="ml-1 font-medium text-primary hover:text-primary/80">
                    隐私政策
                  </Link>
                  和
                  <Link href="/terms" className="ml-1 font-medium text-primary hover:text-primary/80">
                    用户协议
                  </Link>
                </label>
              </div>
            </div>

            <div className="flex space-x-4">
              <Form.Submit asChild>
                <Button
                  variant="default"
                  className="flex-1 w-full"
                  disabled={isLoading}
                >
                  {isLoading ? '注册中...' : '注册'}
                </Button>
              </Form.Submit>
              
              <Link href="/auth/login" className="flex-1 w-full">
                <Button
                  variant="outline"
                  className="w-full"
                  disabled={isLoading}
                >
                  已有账号？登录
                </Button>
              </Link>
            </div>
          </Form.Root>
        </div>
      </div>
    </motion.div>
  );
}
