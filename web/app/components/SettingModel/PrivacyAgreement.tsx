'use client'

import React from 'react';
import { Button } from '../ui/button';
import { ShieldIcon, FileTextIcon } from 'lucide-react';

interface PrivacyAgreementProps {
    onPrivacyClick: () => void;
    onTermsClick: () => void;
}

const PrivacyAgreement: React.FC<PrivacyAgreementProps> = ({ 
    onPrivacyClick, 
    onTermsClick 
}) => {
    return (
        <div className="space-y-8">
            <div>
                <h2 className="text-2xl font-bold text-foreground mb-8">
                    隐私与协议
                </h2>
                <p className="text-muted-foreground mb-8">
                    查看我们的隐私政策和用户协议，了解您的权利和我们的服务条款。
                </p>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-6xl">
                    {/* 隐私政策按钮 */}
                    <Button
                        variant="ghost"
                        onClick={onPrivacyClick}
                        className="group relative overflow-hidden bg-gradient-to-br from-blue-50 to-blue-100 dark:from-blue-900/20 dark:to-blue-800/20 border border-blue-200 dark:border-blue-700 rounded-xl p-8 text-left transition-all duration-300 hover:shadow-lg hover:scale-105 hover:border-blue-300 dark:hover:border-blue-600 h-auto justify-start"
                    >
                        <div className="relative z-10">
                            <div className="flex items-center gap-4 mb-4">
                                <div className="p-3 bg-blue-500 rounded-lg text-white group-hover:bg-blue-600 transition-colors">
                                    <ShieldIcon className="text-2xl" />
                                </div>
                                <div>
                                    <h3 className="text-xl font-semibold text-foreground group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                                        隐私政策
                                    </h3>
                                    <p className="text-sm text-muted-foreground">
                                        Privacy Policy
                                    </p>
                                </div>
                            </div>

                            <div className="flex items-center text-blue-600 dark:text-blue-400 text-sm font-medium">
                                <span>查看详情</span>
                                <svg className="w-4 h-4 ml-2 group-hover:translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                                </svg>
                            </div>
                        </div>
                        <div className="absolute inset-0 bg-gradient-to-r from-blue-500/0 to-blue-500/5 opacity-0 group-hover:opacity-100 transition-opacity"></div>
                    </Button>

                    {/* 用户协议按钮 */}
                    <Button
                        variant="ghost"
                        onClick={onTermsClick}
                        className="group relative overflow-hidden bg-gradient-to-br from-green-50 to-green-100 dark:from-green-900/20 dark:to-green-800/20 border border-green-200 dark:border-green-700 rounded-xl p-8 text-left transition-all duration-300 hover:shadow-lg hover:scale-105 hover:border-green-300 dark:hover:border-green-600 h-auto justify-start"
                    >
                        <div className="relative z-10">
                            <div className="flex items-center gap-4 mb-4">
                                <div className="p-3 bg-green-500 rounded-lg text-white group-hover:bg-green-600 transition-colors">
                                    <FileTextIcon className="text-2xl" />
                                </div>
                                <div>
                                    <h3 className="text-xl font-semibold text-foreground group-hover:text-green-600 dark:group-hover:text-green-400 transition-colors">
                                        用户协议
                                    </h3>
                                    <p className="text-sm text-muted-foreground">
                                        Terms of Service
                                    </p>
                                </div>
                            </div>

                            <div className="flex items-center text-green-600 dark:text-green-400 text-sm font-medium">
                                <span>查看详情</span>
                                <svg className="w-4 h-4 ml-2 group-hover:translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                                </svg>
                            </div>
                        </div>
                        <div className="absolute inset-0 bg-gradient-to-r from-green-500/0 to-green-500/5 opacity-0 group-hover:opacity-100 transition-opacity"></div>
                    </Button>
                </div>

                {/* 底部说明 */}
                <div className="mt-8 p-4 bg-muted rounded-lg border max-w-6xl">
                    <p className="text-sm text-muted-foreground flex items-start gap-2">
                        <svg className="w-4 h-4 mt-0.5 text-muted-foreground shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                        点击上方按钮将在新标签页中打开相应的政策文档。我们建议您定期查看这些文档，以了解最新的条款和政策变更。
                    </p>
                </div>
            </div>
        </div>
    );
};

export default PrivacyAgreement; 