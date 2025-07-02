'use client'

import React, { useMemo } from 'react';
import { Button } from '../ui/button';
import { Textarea } from '../ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { SaveIcon, RefreshCcwIcon } from 'lucide-react';
import { UserInfo, GradeOptions, majorsOptions, collegeOptions } from '@/models/user';

interface ProfileSettingsProps {
    userDetailInfo: UserInfo;
    isLoadingUserInfo: boolean;
    isUpdatingUserInfo: boolean;
    loadUserDetailInfo: () => Promise<void>;
    handleUpdateUserInfo: () => Promise<void>;
    handleUserFieldChange: (field: keyof UserInfo, value: string) => void;
}

const ProfileSettingsComponent: React.FC<ProfileSettingsProps> = ({
    userDetailInfo,
    isLoadingUserInfo,
    isUpdatingUserInfo,
    loadUserDetailInfo,
    handleUpdateUserInfo,
    handleUserFieldChange
}) => {
    // 缓存选项列表，避免重复渲染
    const gradeOptionsElements = useMemo(() => 
        GradeOptions.map((grade) => (
            <SelectItem key={grade} value={grade}>
                {grade}
            </SelectItem>
        )), []);
    
    const majorOptionsElements = useMemo(() => 
        majorsOptions.map((major) => (
            <SelectItem key={major} value={major}>
                {major}
            </SelectItem>
        )), []);
    
    const collegeOptionsElements = useMemo(() => 
        collegeOptions.map((college) => (
            <SelectItem key={college} value={college}>
                {college}
            </SelectItem>
        )), []);

    return (
        <div className="space-y-8">
            <div>
                <h2 className="text-2xl font-bold text-foreground mb-8">
                    个人简介
                </h2>
                <p className="text-muted-foreground mb-8">
                    管理您的个人简介信息，让其他用户更好地了解您。
                </p>

                {isLoadingUserInfo ? (
                    <div className="text-center py-20">
                        <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
                        <p className="text-muted-foreground">加载用户信息中...</p>
                    </div>
                ) : (
                    <div className="space-y-6">
                        {/* 个人介绍 */}
                        <div>
                            <label className="block text-sm font-medium text-foreground mb-2">
                                个人介绍
                            </label>
                            <Textarea
                                value={userDetailInfo.description}
                                onChange={(e) => handleUserFieldChange('description', e.target.value)}
                                placeholder="请简单介绍一下您自己..."
                                className="min-h-[120px] resize-none"
                                maxLength={500}
                            />
                            <p className="text-sm text-muted-foreground mt-1">
                                {(userDetailInfo.description || '').length}/500 字符
                            </p>
                        </div>

                        {/* 年级选择 */}
                        <div>
                            <label className="block text-sm font-medium text-foreground mb-2">
                                年级
                            </label>
                            <Select
                                value={userDetailInfo.grade}
                                onValueChange={(value) => handleUserFieldChange('grade', value)}
                            >
                                <SelectTrigger className="w-full max-w-md">
                                    <SelectValue placeholder="请选择您的年级" />
                                </SelectTrigger>
                                <SelectContent>
                                    {gradeOptionsElements}
                                </SelectContent>
                            </Select>
                        </div>

                        {/* 专业选择 */}
                        <div>
                            <label className="block text-sm font-medium text-foreground mb-2">
                                专业
                            </label>
                            <Select
                                value={userDetailInfo.major}
                                onValueChange={(value) => handleUserFieldChange('major', value)}
                            >
                                <SelectTrigger className="w-full max-w-md">
                                    <SelectValue placeholder="请选择您的专业" />
                                </SelectTrigger>
                                <SelectContent>
                                    {majorOptionsElements}
                                </SelectContent>
                            </Select>
                        </div>

                        {/* 学院选择 */}
                        <div>
                            <label className="block text-sm font-medium text-foreground mb-2">
                                学院
                            </label>
                            <Select
                                value={userDetailInfo.college}
                                onValueChange={(value) => handleUserFieldChange('college', value)}
                            >
                                <SelectTrigger className="w-full max-w-md">
                                    <SelectValue placeholder="请选择您的学院" />
                                </SelectTrigger>
                                <SelectContent>
                                    {collegeOptionsElements}
                                </SelectContent>
                            </Select>
                        </div>

                        {/* 操作按钮 */}
                        <div className="flex items-center gap-4 pt-2">
                            <Button 
                                onClick={handleUpdateUserInfo}
                                disabled={isUpdatingUserInfo}
                                className="flex items-center gap-2"
                            >
                                <SaveIcon className="w-4 h-4" />
                                {isUpdatingUserInfo ? '保存中...' : '保存更改'}
                            </Button>
                            <Button 
                                onClick={() => loadUserDetailInfo()}
                                disabled={isLoadingUserInfo}
                                variant="outline"
                                className="flex items-center gap-2"
                            >
                                <RefreshCcwIcon className="w-4 h-4" />
                                重新加载
                            </Button>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

// 使用细粒度的 memo 比较函数
const ProfileSettings = React.memo(ProfileSettingsComponent, (prevProps, nextProps) => {
    // 只有当真正需要的 props 发生变化时才重新渲染
    return (
        prevProps.isLoadingUserInfo === nextProps.isLoadingUserInfo &&
        prevProps.isUpdatingUserInfo === nextProps.isUpdatingUserInfo &&
        prevProps.userDetailInfo.description === nextProps.userDetailInfo.description &&
        prevProps.userDetailInfo.grade === nextProps.userDetailInfo.grade &&
        prevProps.userDetailInfo.major === nextProps.userDetailInfo.major &&
        prevProps.userDetailInfo.college === nextProps.userDetailInfo.college
    );
});

export default ProfileSettings; 