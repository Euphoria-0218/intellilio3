import type { Metadata } from "next";
import "./globals.css";
import "@radix-ui/themes/styles.css";
import { AntdRegistry } from '@ant-design/nextjs-registry';
import '@ant-design/v5-patch-for-react-19';
import { AuthProvider } from "@/context/user";
import { Theme } from "@radix-ui/themes";
import { ThemeProvider } from 'next-themes'
import { SystemProvider } from "@/context/system";
import Toast from '@/app/components/ui/toast';

// 定义元数据
export const metadata: Metadata = {
  title: "智源南狮",
  description: "智源南狮",
  icons: {
    icon: "/logo/logo.ico", // 设置图标
  },
};

// 根布局组件
export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {

  return (
    <html lang="zh" suppressHydrationWarning>
      <body className="antialiased">   
        <p className="hidden">
          © 2025 智源南狮 | 基于汇育SageFuse平台服务. 由南师大 DreamVoy 团队开发 | 版权归南京师范大学 与 DreamVoy 共同所有，禁止复制源码  
        </p>
        <p className="hidden">
          智源南狮 基于南师大 DreamVoy 团队大创项目技术成果转化而来，由南师大 DreamVoy 团队主导开发
        </p>
      <AntdRegistry>
        <AuthProvider>

          <SystemProvider>
            <Theme>
                <ThemeProvider 
                  attribute="class" 
                  defaultTheme="system" 
                  enableSystem
                  disableTransitionOnChange={false}
                  storageKey="app-theme"
                >
                        {children}
                  <Toast />
                </ThemeProvider>
            </Theme>
          </SystemProvider>
        </AuthProvider>
      </AntdRegistry>
      </body>
    </html>
  );
}       