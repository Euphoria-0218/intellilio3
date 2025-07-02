export interface SettingModalProps {
    visible: boolean;
    onCancel: () => void;
}

// ProfileSettings 组件的 Props
export interface ProfileSettingsProps {
    userDetailInfo: UserDetailInfo;
    isLoadingUserInfo: boolean;
    isUpdatingUserInfo: boolean;
    loadUserDetailInfo: () => Promise<void>;
    handleUpdateUserInfo: () => Promise<void>;
    handleUserFieldChange: (field: keyof UserDetailInfo, value: string) => void;
}

// ChangelogView 组件的 Props
export interface ChangelogViewProps {
    changelogData: any[];
    isLoadingChangelog: boolean;
    loadChangelogData: () => Promise<void>;
}

// PasswordSettings 组件的 Props
export interface PasswordSettingsProps {
    isResetingPassword: boolean;
    handlePasswordReset: (data: PasswordResetFormData) => Promise<void>;
}

// FeedbackForm 组件的 Props
export interface FeedbackFormProps {
    handleFeedbackSubmit: (data: FeedbackFormData) => Promise<void>;
}

// AccountSettings 组件的 Props
export interface AccountSettingsProps {
    isUploading: boolean;
    isEditingName: boolean;
    setEditedName: (name: string) => void;
    setIsEditingName: (editing: boolean) => void;
    handleNameUpdate: () => Promise<void>;
    handleAvatarUpload: (file: File) => Promise<void>;
}

export interface UserDetailInfo {
    description: string;
    grade: string;
    major: string;
    college: string;
}

export interface FeedbackFormData {
    email: string;
    feedback_type: string;
    content: string;
}

export interface PasswordResetFormData {
    old_password: string;
    new_password: string;
    confirm_password: string;
}

export interface MenuCategory {
    category: string;
    items: MenuItem[];
}

export interface MenuItem {
    key: string;
    label: string;
    icon: any;
} 