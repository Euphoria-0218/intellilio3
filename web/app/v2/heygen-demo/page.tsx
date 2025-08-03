'use client';
import React from 'react';
import dynamic from 'next/dynamic';

// 动态导入数字人组件，禁用SSR以确保客户端正常运行
const HeyGenWidget = dynamic(
    () => import('@/app/components/digital-man/widget'),
    { ssr: false, loading: () => <div className="text-center py-10 text-gray-400">加载组件中...</div> }
);

export default function DigitalHumanPage() {
    return (
        <div className="min-h-screen bg-gradient-to-br from-gray-800 via-gray-900 to-black flex items-center justify-center p-4 sm:p-8">
            <div className="bg-gray-900 rounded-2xl shadow-xl p-6 sm:p-8 max-w-3xl w-full border border-gray-800">
                <h1 className="text-3xl font-bold mb-6 text-center text-white">数字人演示</h1>
                {/* 数字人组件容器 */}
                <div className="w-full">
                    <HeyGenWidget />
                </div>
            </div>
        </div>
    );
}

