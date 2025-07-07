'use client'

import React from 'react';
import { CodeIcon, PaletteIcon } from 'lucide-react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { ThemeButton } from '../base/theme-button';
import { useAuth } from '@/context/user';

const AppearanceSettings: React.FC = () => {
    const { codeDisplayStyle, updateCodeDisplayStyle } = useAuth();

    const handleCodeStyleChange = (value: string) => {
        updateCodeDisplayStyle(value);
    };

    return (
        <div className="space-y-6">
            <div>
                <h2 className="text-2xl font-bold text-foreground mb-4">
                    外观设置
                </h2>
                <p className="text-muted-foreground mb-8">
                    个性化您的界面外观，让使用体验更加舒适。
                </p>

                <div className="max-w-3xl space-y-6">
                    {/* 主题切换卡片 */}
                    <div className="bg-card rounded-xl border p-6">
                        <div className="flex items-center justify-between">
                            <div className="flex items-center gap-3">
                                <PaletteIcon className="w-5 h-5 text-purple-500 dark:text-purple-400" />
                                <div>
                                    <h3 className="font-medium text-foreground">主题模式</h3>
                                    <p className="text-sm text-muted-foreground mt-1">快速切换明暗主题</p>
                                </div>
                            </div>
                            <div className="flex items-center gap-2">
                                <ThemeButton />
                            </div>
                        </div>
                    </div>

                    {/* 代码显示样式卡片 */}
                    <div className="bg-card rounded-xl border p-6">
                        <div className="space-y-4">
                            <div className="flex items-center gap-3">
                                <CodeIcon className="w-5 h-5 text-blue-500 dark:text-blue-400" />
                                <div>
                                    <h3 className="font-medium text-foreground">代码显示样式</h3>
                                    <p className="text-sm text-muted-foreground mt-1">调整代码块的显示样式以提高可读性</p>
                                </div>
                            </div>
                            
                            <div className="pt-2">
                                <Select value={codeDisplayStyle} onValueChange={handleCodeStyleChange}>
                                    <SelectTrigger className="w-full">
                                        <SelectValue placeholder="选择代码样式" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="light" defaultChecked>
                                            <div className="flex items-center gap-2">
                                                <div className="w-4 h-4 bg-gray-100 border border-gray-300 rounded"></div>
                                                明亮
                                            </div>
                                        </SelectItem>
                                        <SelectItem value="dark">
                                            <div className="flex items-center gap-2">
                                                <div className="w-4 h-4 bg-gray-900 border border-gray-600 rounded"></div>
                                                暗黑
                                            </div>
                                        </SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default AppearanceSettings; 