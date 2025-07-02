"use client"
import Link from 'next/link';
import LogoSite from './components/base/logo/logo-site';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';

export default function NotFound() {
    const router = useRouter();
    useEffect(() => {
        // 禁用右键菜单
        const handleContextMenu = (e: { preventDefault: () => void; }) => {
            e.preventDefault();
            return false;
        };

        // 禁用特定按键和组合键
        const handleKeyDown = (e: { keyCode: number; preventDefault: () => void; ctrlKey: any; shiftKey: any; }) => {
            if (e.keyCode === 123) {
                // F12
                e.preventDefault();
                router.push('/not_found');
                return false;
            } else if (e.ctrlKey && e.keyCode === 85) {
                // Ctrl + U
                e.preventDefault();
                router.push('/not_found');
                return false;
            } else if (e.ctrlKey && e.shiftKey && e.keyCode === 73) {
                // Ctrl + Shift + I
                e.preventDefault();
                router.push('/not_found');
                return false;
            } else if (e.ctrlKey && e.keyCode === 83) {
                // Ctrl + S
                e.preventDefault();
                router.push('/not_found');
                return false;
            }
        };

        // 添加事件监听器
        document.addEventListener('contextmenu', handleContextMenu);
        document.addEventListener('keydown', handleKeyDown);

        // 清理函数，在组件卸载时移除事件监听器
        return () => {
            document.removeEventListener('contextmenu', handleContextMenu);
            document.removeEventListener('keydown', handleKeyDown);
        };
    }, [router]);



  return (
    // 整体容器，使用 flex 布局，垂直居中且内容垂直排列，添加垂直间距
    <div className="flex flex-col items-center justify-center bg-white h-screen space-y-8">
      {/* Logo 区域 */}
      <div className="flex items-center">
        {/* 使用 LogoSite 组件 */}
        <LogoSite className='w-auto h-[90px]' />
      </div>
      {/* 文字内容区域 */}
      <div className="text-center">
        {/* 404 标题 */}
        <h2 className="text-4xl font-bold mb-2">404 页面没有找到</h2>
        {/* 提示信息 */}
        <p className="text-2xl font-bold mb-4">您访问的页面不存在.</p>
        {/* 返回首页链接 */}
        <Link href="/" className="text-2xl text-blue-500 hover:underline">
          返回首页
        </Link>
      </div>
    </div>
  );
}