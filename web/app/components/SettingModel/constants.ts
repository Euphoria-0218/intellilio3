import {
    LockIcon,
    PaletteIcon,
    ClipboardListIcon,
    ShieldIcon,
    MessageSquareIcon,
    IdCardIcon,
    UserCircleIcon,
} from 'lucide-react';
import { MenuCategory } from './types';

export const menuItems: MenuCategory[] = [
    {
        category: '用户',
        items: [
            { key: 'account', label: '账户', icon: IdCardIcon },
            { key: 'profile', label: '简介', icon: UserCircleIcon },
            { key: 'password', label: '密码', icon: LockIcon },
        ]
    },
    {
        category: '设置',
        items: [
            { key: 'appearance', label: '外观', icon: PaletteIcon },
            { key: 'feedback', label: '反馈', icon: MessageSquareIcon },
            { key: 'changelog', label: '更新日志', icon: ClipboardListIcon },
            { key: 'privacy-agreement', label: '隐私与协议', icon: ShieldIcon },
        ]
    }
];

export const codeStyleOptions = [
    { value: 'light', label: '明亮' },
    { value: 'dark', label: '暗黑' }
]; 