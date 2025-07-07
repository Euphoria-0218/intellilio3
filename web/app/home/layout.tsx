import type React from "react"
import type { Metadata } from "next"
import Sidebar from "../components/Sidebar"
import { AppsProvider } from "@/context/apps"
import { ChatInputProvider } from "@/context/chatinput"
import { Suspense } from "react"
import Loading from "../loading"


export const metadata: Metadata = {
  title: "智源南狮2.0 — 会思考, 能联网, 更智能, 更懂你, 连接未来, 服务南师师生!",
  description: "与智源南狮2.0进行对话",
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <Suspense fallback={<Loading/>}>
        <ChatInputProvider>
          <AppsProvider>
          <div className="bg-background flex h-screen min-h-screen w-screen overflow-hidden select-none">
            <div className="w-[6vw] h-full ml-4 flex items-center">
            <Sidebar />
            </div>
              <main className="flex-1 overflow-hidden p-2 pr-0 select-none">{children}</main>
          </div>
          </AppsProvider>
    </ChatInputProvider>
    </Suspense>
  )
}

