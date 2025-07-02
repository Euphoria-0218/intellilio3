import type React from "react"
import type { Metadata } from "next"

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
      <div className="bg-background flex h-screen w-screen overflow-hidden">
          <main className="flex-1 overflow-hidden p-2 pr-0">{children}</main>
      </div>
  )
}

