'use client'

import React from 'react';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { UserIcon, SaveIcon, UploadIcon, LogOutIcon } from 'lucide-react';
import ImageCropUpload from '../base/image-crop-upload';
import { useAuth } from '@/context/user';
import { AccountSettingsProps } from './types';

const AccountSettings: React.FC<AccountSettingsProps> = ({
    isUploading,
    isEditingName,
    setEditedName,
    setIsEditingName,
    handleNameUpdate,
    handleAvatarUpload
}) => {
    const { user, logout } = useAuth();

    const handleSaveName = async () => {
        await handleNameUpdate();
    };

    const handleEditName = () => {
        setEditedName(user.name);
        setIsEditingName(true);
    };

    const handleCancelEditName = () => {
        setEditedName(user.name);
        setIsEditingName(false);
    };

    return (
        <div className="space-y-8">
            <div>
                <h2 className="text-2xl font-bold text-foreground mb-8">
                    账户管理
                </h2>
                
                {/* 头像上传 */}
                <div className="space-y-8">
                    <div>
                        <label className="block text-sm font-medium text-foreground mb-4">
                            头像
                        </label>
                        <div className="flex items-center gap-6">
                            <div className="relative">
                                <div className="w-20 h-20 rounded-full bg-primary flex items-center justify-center text-primary-foreground text-2xl font-bold overflow-hidden">
                                    {user.icon ? (
                                        <img
                                            src={user.icon}
                                            alt={user.name}
                                            className="w-full h-full object-cover"
                                        />
                                    ) : (
                                        user.name?.charAt(0)?.toUpperCase() || 'U'
                                    )}
                                </div>
                            </div>
                            <div className="space-y-3">
                                <ImageCropUpload
                                    onUpload={handleAvatarUpload}
                                    maxFileSize={2}
                                    quality={0.8}
                                    outputFormat="jpeg"
                                    cropAspectRatio={1}
                                    cropShape="round"
                                    maxWidth={300}
                                    maxHeight={300}
                                >
                                    <Button
                                        disabled={isUploading}
                                        className="flex items-center gap-2"
                                        variant="outline"
                                    >
                                        <UploadIcon className="w-4 h-4" />
                                        {isUploading ? '上传中...' : '上传新的头像'}
                                    </Button>
                                </ImageCropUpload>
                                <p className="text-sm text-muted-foreground">
                                    最大可接受的大小为2MB。支持JPG、PNG格式，上传后可进行裁剪调整。
                                </p>
                            </div>
                        </div>
                    </div>

                    {/* 用户名编辑 */}
                    <div>
                        <label className="block text-sm font-medium text-foreground mb-3">
                            用户名
                        </label>
                        <div className="flex items-center gap-3">
                            <div className="relative flex-1">
                                <UserIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
                                <Input
                                    defaultValue={user.name}
                                    onChange={(e) => setEditedName(e.target.value)}
                                    placeholder="输入您的用户名"
                                    className="pl-10"
                                    disabled={!isEditingName || user.auth_type !== 'local'}
                                />
                            </div>
                            {user.auth_type === 'local' && (
                                <div className="flex items-center gap-2">
                                    {!isEditingName ? (
                                        <Button
                                            variant="outline"
                                            onClick={handleEditName}
                                            className="flex items-center gap-2"
                                        >
                                            修改
                                        </Button>
                                    ) : (
                                        <>
                                            <Button
                                                variant="outline"
                                                onClick={handleCancelEditName}
                                                className="flex items-center gap-2"
                                            >
                                                取消
                                            </Button>
                                            <Button
                                                variant="primary"
                                                onClick={handleSaveName}
                                                className="flex items-center gap-2"
                                            >
                                                <SaveIcon className="w-4 h-4" />
                                                保存
                                            </Button>
                                        </>
                                    )}
                                </div>
                            )}
                        </div>
                        {user.auth_type !== 'local' && (
                            <p className="text-sm text-muted-foreground mt-1">
                                CAS认证用户的用户名由统一身份认证系统管理，无法在此修改
                            </p>
                        )}
                    </div>

                    {/* 邮箱显示 */}
                    <div>
                        <label className="block text-sm font-medium text-foreground mb-3">
                            邮箱地址
                        </label>
                        <div className="flex items-center gap-3">
                            <Input
                                value={user.email || '未设置邮箱'}
                                disabled
                                className="bg-card flex-1"
                            />
                        </div>
                        <p className="text-sm text-muted-foreground mt-1">
                            邮箱用于账户安全验证和重要通知，暂不支持修改
                        </p>
                    </div>

                    {/* 角色显示 */}
                    <div>
                        <label className="block text-sm font-medium text-foreground mb-3">
                            用户角色
                        </label>
                        <div className="p-4 border rounded-lg bg-card">
                            <div className="flex items-center justify-between">
                                <div className="flex items-center gap-3">
                                    <span className="px-3 py-1 bg-primary/10 text-primary rounded-full text-sm font-medium">
                                        {user.role === 'admin' ? '管理员' : user.role === 'staff' ? '教职工' : '学生'}
                                    </span>
                                    <span className="text-muted-foreground text-sm">
                                        {user.role === 'admin' ? '拥有系统管理权限' : 
                                        user.role === 'staff' ? '拥有教学相关权限' : '基础用户权限'}
                                    </span>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* 认证方式 */}
                    <div>
                        <label className="block text-sm font-medium text-foreground mb-3">
                            认证方式
                        </label>
                        <div className="p-4 border rounded-lg bg-card">
                            <div className="flex items-center gap-3">
                                <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                                <span className="text-foreground">
                                    {user.auth_type === 'local' ? '本地账户认证' : user.auth_type}
                                </span>
                            </div>
                            <p className="text-sm text-muted-foreground mt-2">
                                {user.auth_type === 'local' 
                                    ? '当前账户通过本地认证系统验证身份' 
                                    : '当前账户通过CAS统一身份认证系统验证身份'
                                }
                            </p>
                        </div>
                    </div>

                    {/* 账户状态 */}
                    <div>
                        <label className="block text-sm font-medium text-foreground mb-3">
                            账户状态
                        </label>
                        <div className="p-4 border rounded-lg bg-green-50 dark:bg-green-900/20 border-green-200 dark:border-green-800">
                            <div className="flex items-center gap-3">
                                <div className="w-3 h-3 bg-green-500 rounded-full animate-pulse"></div>
                                <span className="text-green-700 dark:text-green-300 font-medium">
                                    活跃状态
                                </span>
                            </div>
                            <p className="text-sm text-green-600 dark:text-green-400 mt-2">
                                您的账户处于正常活跃状态，可以正常使用所有功能
                            </p>
                        </div>
                    </div>

                    {/* 退出登录 */}
                    <div className="pt-8 border-t border-border">
                        <label className="block text-sm font-medium text-foreground mb-3">
                            账户操作
                        </label>
                        <div 
                            className="p-4 border rounded-lg bg-red-50 dark:bg-red-900/20 border-red-200 dark:border-red-800 cursor-pointer hover:bg-red-100 dark:hover:bg-red-900/30 transition-colors"
                            onClick={logout}
                        >
                            <div className="flex items-center gap-3">
                                <LogOutIcon className="w-4 h-4 text-red-500" />
                                <span className="text-red-700 dark:text-red-300 font-medium">
                                    退出登录
                                </span>
                            </div>
                            <p className="text-sm text-red-600 dark:text-red-400 mt-2">
                                退出当前账户并返回登录页面
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default AccountSettings; 