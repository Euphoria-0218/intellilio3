'use client'

import React from 'react';
import { useForm } from 'react-hook-form';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '../ui/form';
import { LockIcon } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '@/context/user';
import { PasswordResetFormData } from './types';

interface PasswordSettingsProps {
    isResetingPassword: boolean;
    handlePasswordReset: (data: PasswordResetFormData) => Promise<void>;
}

const PasswordSettings: React.FC<PasswordSettingsProps> = ({
    isResetingPassword,
    handlePasswordReset: parentHandlePasswordReset
}) => {
    const { user } = useAuth();

    const passwordResetForm = useForm<PasswordResetFormData>({
        defaultValues: {
            old_password: '',
            new_password: '',
            confirm_password: ''
        }
    });

    const handlePasswordReset = async (data: PasswordResetFormData) => {
        if (data.new_password !== data.confirm_password) {
            toast.error('新密码和确认密码不一致');
            return;
        }

        if (data.new_password.length < 6) {
            toast.error('新密码长度至少6位');
            return;
        }

        try {
            await parentHandlePasswordReset(data);
            passwordResetForm.reset();
        } catch {
            // 错误处理已在父组件中完成
        }
    };

    return (
        <div className="space-y-8">
            <div>
                <h2 className="text-2xl font-bold text-foreground mb-8">
                    密码管理
                </h2>
                <p className="text-muted-foreground mb-8">
                    修改您的登录密码以保护账户安全。
                </p>

                {user.auth_type === 'local' ? (
                    <div className="max-w-md">
                        <Form {...passwordResetForm}>
                            <form onSubmit={passwordResetForm.handleSubmit(handlePasswordReset)} className="space-y-6">
                                <FormField
                                    control={passwordResetForm.control}
                                    name="old_password"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>当前密码</FormLabel>
                                            <FormControl>
                                                <Input
                                                    type="password"
                                                    placeholder="请输入当前密码"
                                                    {...field}
                                                />
                                            </FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />

                                <FormField
                                    control={passwordResetForm.control}
                                    name="new_password"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>新密码</FormLabel>
                                            <FormControl>
                                                <Input
                                                    type="password"
                                                    placeholder="请输入新密码（至少8位）"
                                                    {...field}
                                                />
                                            </FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />

                                <FormField
                                    control={passwordResetForm.control}
                                    name="confirm_password"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>确认新密码</FormLabel>
                                            <FormControl>
                                                <Input
                                                    type="password"
                                                    placeholder="请再次输入新密码"
                                                    {...field}
                                                />
                                            </FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />

                                <Button 
                                    type="submit" 
                                    disabled={isResetingPassword}
                                    className="w-full"
                                >
                                    {isResetingPassword ? '重置中...' : '重置密码'}
                                </Button>
                            </form>
                        </Form>
                    </div>
                ) : (
                    /* CAS用户提示 */
                    <div className="text-center py-20">
                        <div className="w-24 h-24 mx-auto mb-6 bg-muted rounded-full flex items-center justify-center">
                            <LockIcon className="text-4xl text-muted-foreground" />
                        </div>
                        <h3 className="text-lg font-medium text-foreground mb-2">
                            CAS 统一认证用户
                        </h3>
                        <p className="text-muted-foreground mb-6 max-w-md mx-auto">
                            您使用的是CAS统一认证登录，密码管理请前往统一认证平台进行操作。
                        </p>
                        <div className="inline-flex items-center px-4 py-2 bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400 rounded-lg text-sm">
                            <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                            统一认证用户
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default PasswordSettings; 