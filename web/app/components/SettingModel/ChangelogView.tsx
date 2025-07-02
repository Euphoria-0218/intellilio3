'use client'

import React from 'react';
import { Button } from '../ui/button';
import { ClipboardListIcon, RefreshCcwIcon } from 'lucide-react';
import { Version } from '@/models/changelog';

interface ChangelogViewProps {
    changelogData: Version[];
    isLoadingChangelog: boolean;
    loadChangelogData: () => Promise<void>;
}

const ChangelogViewComponent: React.FC<ChangelogViewProps> = ({
    changelogData,
    isLoadingChangelog,
    loadChangelogData
}) => {

    return (
        <div className="space-y-6">
            <div>
                <div className="flex items-center justify-between mb-4">
                    <h2 className="text-2xl font-bold text-foreground">
                        更新日志
                    </h2>
                    <Button 
                        onClick={() => loadChangelogData()}
                        disabled={isLoadingChangelog}
                        variant="outline"
                        size="sm"
                        className="flex items-center gap-2"
                    >
                        <RefreshCcwIcon className="w-4 h-4" />
                        刷新
                    </Button>
                </div>
                <p className="text-muted-foreground mb-6">
                    查看系统的最新更新和功能改进。
                </p>

                {isLoadingChangelog ? (
                    <div className="text-center py-20">
                        <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
                        <p className="text-muted-foreground">加载更新日志中...</p>
                    </div>
                ) : (
                    <div className="space-y-6">
                        {changelogData.length === 0 ? (
                            <div className="text-center py-20">
                                <div className="w-24 h-24 mx-auto mb-6 bg-muted rounded-full flex items-center justify-center">
                                    <ClipboardListIcon className="text-4xl text-muted-foreground" />
                                </div>
                                <h3 className="text-lg font-medium text-foreground mb-2">
                                    暂无更新日志
                                </h3>
                                <p className="text-muted-foreground mb-6 max-w-md mx-auto">
                                    当前还没有可显示的更新日志内容。
                                </p>
                                <Button onClick={() => loadChangelogData()} variant="outline">
                                    刷新
                                </Button>
                            </div>
                        ) : (
                            <div className="space-y-6">
                                {changelogData.map((version, index) => (
                                    <div key={index} className="bg-card rounded-xl border p-6">
                                        <div className="flex items-center justify-between mb-4">
                                            <div className="flex items-center gap-3">
                                                <div className="w-3 h-3 bg-primary rounded-full"></div>
                                                <h3 className="text-lg font-semibold text-foreground">
                                                    版本 {version.version}
                                                </h3>
                                            </div>
                                            <span className="text-sm text-muted-foreground">
                                                {new Date(version.date).toLocaleDateString('zh-CN')}
                                            </span>
                                        </div>

                                        <div className="space-y-4">
                                            <ul className="space-y-2">
                                                {version.changes.map((change, idx) => (
                                                    <li key={idx} className="flex items-start gap-3">
                                                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium shrink-0 ${
                                                            change.type === 'added'
                                                                ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200'
                                                                : change.type === 'fixed'
                                                                    ? 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200'
                                                                    : change.type === 'improved'
                                                                        ? 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200'
                                                                        : 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-200'
                                                        }`}>
                                                            {change.type === 'added' ? '新增' :
                                                                change.type === 'fixed' ? '修复' :
                                                                    change.type === 'improved' ? '改进' : '移除'}
                                                        </span>
                                                        <span className="text-foreground text-sm">
                                                            {change.description}
                                                        </span>
                                                    </li>
                                                ))}
                                            </ul>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
};

const ChangelogView = React.memo(ChangelogViewComponent);

export default ChangelogView; 