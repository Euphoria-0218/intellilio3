'use client'

import React, { useState, useEffect, useCallback } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '../ui/dialog';
import { SettingModalProps, UserDetailInfo, PasswordResetFormData, FeedbackFormData } from './types';
import { getUserInfo, updateUserInfo, updateUserName } from '@/service/userprofile/userprofile';
import { getChangeLog } from '@/service/changelog/changelog';
import { quickResetPassword } from '@/service/auth/reset-password';
import { addFeedback } from '@/service/feedbacks/feedbacks';
import IconsService from '@/service/icons/icons';
import toast from 'react-hot-toast';
import Sidebar from './Sidebar';
import AccountSettings from './AccountSettings';
import ProfileSettings from './ProfileSettings';
import PasswordSettings from './PasswordSettings';
import AppearanceSettings from './AppearanceSettings';
import FeedbackForm from './FeedbackForm';
import ChangelogView from './ChangelogView';
import PrivacyAgreement from './PrivacyAgreement';
import { useAuth } from '@/context/user';


const SettingModal: React.FC<SettingModalProps> = ({ visible, onCancel }) => {
    const [activeItem, setActiveItem] = useState('account');
    // 用户详细信息状态
    const [userDetailInfo, setUserDetailInfo] = useState<UserDetailInfo>({
        description: '',
        grade: '',
        major: '',
        college: ''
    });
    const [isLoadingUserInfo, setIsLoadingUserInfo] = useState(false);
    const [isUpdatingUserInfo, setIsUpdatingUserInfo] = useState(false);
    
    // 更新日志状态
    const [changelogData, setChangelogData] = useState<any[]>([]);
    const [isLoadingChangelog, setIsLoadingChangelog] = useState(false);
    
    // 密码重置状态
    const [isResetingPassword, setIsResetingPassword] = useState(false);
    
    // 账户设置状态
    const [isUploading, setIsUploading] = useState(false);
    const [editedName, setEditedName] = useState('');
    const [isEditingName, setIsEditingName] = useState(false);

    // 初始化数据标志
    const [isInitialized, setIsInitialized] = useState(false);
    const { userInfo } = useAuth();

    // 加载用户详细信息
    const loadUserDetailInfo = useCallback(async () => {
        setIsLoadingUserInfo(true);
        try {
            const response = await getUserInfo();
            if (response) {
                setUserDetailInfo({
                    description: response.description || '',
                    grade: response.grade || '',
                    major: response.major || '',
                    college: response.college || ''
                });
            }
        } catch {
            toast.error('获取用户信息失败');
        } finally {
            setIsLoadingUserInfo(false);
        }
    }, []);

    // 更新用户详细信息
    const handleUpdateUserInfo = useCallback(async () => {
        setIsUpdatingUserInfo(true);
        try {
            const response = await updateUserInfo(userDetailInfo);
            if (response) {
                toast.success('个人信息更新成功');
            } else {
                toast.error('更新失败，请重试');
            }
        } catch {
            toast.error('更新失败，请重试');
        } finally {
            setIsUpdatingUserInfo(false);
        }
    }, [userDetailInfo]);

    // 处理用户信息字段变更
    const handleUserFieldChange = useCallback((field: keyof UserDetailInfo, value: string) => {
        setUserDetailInfo(prev => ({
            ...prev,
            [field]: value
        }));
    }, []);

    // 加载更新日志
    const loadChangelogData = useCallback(async () => {
        setIsLoadingChangelog(true);
        try {
            const response = await getChangeLog();
            if (response.status === 'success' && response.data) {
                setChangelogData(response.data);
            } else {
                toast.error('获取更新日志失败');
            }
        } catch {
            toast.error('获取更新日志失败');
        } finally {
            setIsLoadingChangelog(false);
        }
    }, []);

    // 密码重置处理
    const handlePasswordReset = useCallback(async (data: PasswordResetFormData) => {
        setIsResetingPassword(true);
        try {
            const response = await quickResetPassword({
                old_password: data.old_password,
                new_password: data.new_password
            });
            if (response) {
                toast.success('密码修改成功');
                return Promise.resolve();
            } else {
                toast.error('密码修改失败');
                return Promise.reject(new Error('密码修改失败'));
            }
        } catch (error: any) {
            const errorMessage = error.message || '密码修改失败，请重试';
            toast.error(errorMessage);
            return Promise.reject(error);
        } finally {
            setIsResetingPassword(false);
        }
    }, []);

    // 反馈提交处理
    const handleFeedbackSubmit = useCallback(async (data: FeedbackFormData) => {
        try {
            const response = await addFeedback(data);
            if (response) {
                toast.success('反馈提交成功，感谢您的建议！');
                return Promise.resolve();
            } else {
                toast.error('提交失败，请重试');
                return Promise.reject(new Error('提交失败'));
            }
        } catch (error) {
            toast.error('提交失败，请重试');
            return Promise.reject(error);
        }
    }, []);

    // 用户名更新处理
    const handleNameUpdate = useCallback(async () => {
        if (!editedName.trim()) {
            toast.error('姓名不能为空');
            return;
        }
        
        try {
            setIsUploading(true);
            const response = await updateUserName(editedName);
            if (response) {
                toast.success('用户名更新成功');
                await userInfo()
                setIsEditingName(false);
            } else {
                toast.error('更新失败，请重试');
            }
        } catch {
            toast.error('更新失败，请重试');
        } finally {
            setIsUploading(false);
        }
    }, [editedName, userInfo]);

    // 头像上传处理
    const handleAvatarUpload = useCallback(async (file: File) => {
        setIsUploading(true);
        try {
            const response = await IconsService.uploadUserIcon(file);
            if (response) {
                await userInfo()
                toast.success('头像上传成功');
            } else {
                toast.error('上传失败，请重试');
            }
        } catch  {
            toast.error('上传失败，请重试');
        } finally {
            setIsUploading(false);
        }
    }, [userInfo]);

    // 智能初始化数据
    useEffect(() => {
        if (visible && !isInitialized) {
            loadUserDetailInfo();
            loadChangelogData();
            setIsInitialized(true);
        }
    }, [visible, isInitialized, loadUserDetailInfo, loadChangelogData]);

    const handlePrivacyClick = () => {
        window.open('/privacy', '_blank');
    };

    const handleTermsClick = () => {
        window.open('/privacy', '_blank');
    };

    const renderContent = () => {
        switch (activeItem) {
            case 'account':
                return (
                    <AccountSettings 
                        isUploading={isUploading}
                        isEditingName={isEditingName}
                        setEditedName={setEditedName}
                        setIsEditingName={setIsEditingName}
                        handleNameUpdate={handleNameUpdate}
                        handleAvatarUpload={handleAvatarUpload}
                    />
                );
            case 'profile':
                return (
                    <ProfileSettings 
                        userDetailInfo={userDetailInfo}
                        isLoadingUserInfo={isLoadingUserInfo}
                        isUpdatingUserInfo={isUpdatingUserInfo}
                        loadUserDetailInfo={loadUserDetailInfo}
                        handleUpdateUserInfo={handleUpdateUserInfo}
                        handleUserFieldChange={handleUserFieldChange}
                    />
                );
            case 'password':
                return (
                    <PasswordSettings 
                        isResetingPassword={isResetingPassword}
                        handlePasswordReset={handlePasswordReset}
                    />
                );
            case 'appearance':
                return <AppearanceSettings />;
            case 'feedback':
                return (
                    <FeedbackForm 
                        handleFeedbackSubmit={handleFeedbackSubmit}
                    />
                );
            case 'changelog':
                return (
                    <ChangelogView 
                        changelogData={changelogData}
                        isLoadingChangelog={isLoadingChangelog}
                        loadChangelogData={loadChangelogData}
                    />
                );
            case 'privacy-agreement':
                return <PrivacyAgreement onPrivacyClick={handlePrivacyClick} onTermsClick={handleTermsClick} />;
            default:
                return (
                    <AccountSettings 
                        isUploading={isUploading}
                        isEditingName={isEditingName}
                        setEditedName={setEditedName}
                        setIsEditingName={setIsEditingName}
                        handleNameUpdate={handleNameUpdate}
                        handleAvatarUpload={handleAvatarUpload}
                    />
                );
        }
    };

    return (
        <Dialog open={visible} onOpenChange={(open) => !open && onCancel()}>
            <DialogContent className="w-[80vw] max-w-[95vw] sm:max-w-[80vw] lg:max-w-[70vw] xl:max-w-[60vw] h-[80vh] max-h-[80vh] p-0 gap-0 overflow-hidden">
                <DialogHeader className="sr-only">
                    <DialogTitle>设置</DialogTitle>
                </DialogHeader>
                <div className="flex h-full w-full min-h-0">
                    <Sidebar
                        activeItem={activeItem}
                        setActiveItem={setActiveItem}
                        onPrivacyClick={handlePrivacyClick}
                        onTermsClick={handleTermsClick}
                    />
                    <div className="flex-1 p-6 sm:p-8 lg:p-10 overflow-y-auto scrollbar-none min-h-0 bg-background">
                        {renderContent()}
                    </div>
                </div>
            </DialogContent>
        </Dialog>
    );
};

export default SettingModal; 