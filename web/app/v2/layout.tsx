import type React from "react"
import type { Metadata } from "next"
import { AppsProvider } from "@/context/apps"
import { ChatInputProvider } from "@/context/chatinput"
import { Suspense } from "react"
import Loading from "../loading"
import '@ant-design/v5-patch-for-react-19';


export const metadata: Metadata = {
  title: "智源南狮2.0 — 会思考, 能联网, 更智能, 更懂你, 连接未来, 服务南师师生!",
  description: "与智源南狮2.0进行对话 - 手机端",
}

export default function MobileRootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="zh-CN">
      <head>
        <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no" />
        <meta name="format-detection" content="telephone=no" />
        <meta name="theme-color" content="#1677ff" />
      </head>
      <body className="overflow-hidden min-h-screen">
        <Suspense fallback={<Loading/>}>
            <AppsProvider>
              <ChatInputProvider>
                <div className="bg-background h-screen w-full overflow-hidden select-none">
                  <main className="w-full h-full">{children}</main>
                </div>
              </ChatInputProvider>
            </AppsProvider>
        </Suspense>
      </body>
    </html>
  )
}

