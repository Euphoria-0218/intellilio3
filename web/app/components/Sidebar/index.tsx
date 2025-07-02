"use client"
import React, { useState, useEffect, useCallback } from "react"
import Link from "next/link"
import { useParams, usePathname, useRouter } from "next/navigation"
import { 
  Settings, 
  Grid3X3, 
  User, 
  Share2, 
  MessageCircle,
  Home,
  History
  // Users
} from "lucide-react"
import { Button } from "@/app/components/ui/button"
import { 
  Tooltip, 
  TooltipContent, 
  TooltipProvider, 
  TooltipTrigger 
} from "@/app/components/ui/tooltip"
import { 
  Popover, 
  PopoverContent, 
  PopoverTrigger 
} from "@/app/components/ui/popover"
import { Separator } from "@/app/components/ui/separator"
import copy from 'copy-to-clipboard'
import { showSuccess, showError } from '@/utils/toast'
import { HistoryConversationList } from "../history-model/HistoryConversationList"
import SettingModal from "../SettingModel"
import FeedbackModal from "../base/feedback"
import { 
  deleteConversation, 
  getAllConversation, 
  renameConversation,
  getUserRecentApps 
} from "@/service/conversations/conversations"
import { Conversation } from "@/models/conversations"
import { useApps } from "@/context/apps"
import cn from "@/utils/classnames"
import { AppIcon } from "../base/app-icon"
import { setConvIdToSession } from "@/utils/convs"

interface RecentApp {
  id: string
  type: string
  name: string
  icon: string
  mode: string
  last_used: string
}

export default function Sidebar() {
  const pathname = usePathname()
  const params = useParams();
  const [conversations, setConversations] = useState<Conversation[]>([])
  const [settingModalVisible, setSettingModalVisible] = useState(false)
  const [feedbackModalVisible, setFeedbackModalVisible] = useState(false)
  const [recentApps, setRecentApps] = useState<RecentApp[]>([])
  const [isHistoryOpen, setIsHistoryOpen] = useState(false)
  const { defaultapp } = useApps()
  const router = useRouter()
  const [currentConversationId, setCurrentConversationId] = useState<string>('')




  
  // 处理重命名会话
  const handleRename = useCallback(async (id: string, newName: string) => {
    await renameConversation(id, newName)
    showSuccess(`会话已重命名为: ${newName}`)
    setConversations(prev => 
      prev.map(conv => 
        conv.id === id ? { ...conv, name: newName } : conv
      )
    )
  }, [])





  // 处理删除会话
  const handleDelete = useCallback(async (id: string) => {
    const res = await deleteConversation(id)
    if (res === true) {
      setConversations(prev => prev.filter(conv => conv.id !== id))
      showSuccess('会话已删除')
    } else {
      showError('会话删除失败')
    }
  }, [])





  // 处理历史会话点击
  const handleConvClick = async (conv: Conversation) => {
    try {
      setConvIdToSession(conv.app_id, conv.app_type, conv.id)
      setCurrentConversationId(conv.id)
      router.push(`/home/${conv.app_mode}/${conv.app_id}?re=1`)
    } catch {
      showError('切换会话失败')
    }
  }





  // 获取会话列表
  const fetchConversation = useCallback(async () => {
    const res = await getAllConversation()
    setConversations(res)
    return res
  }, [])





  // 获取最近应用
  const fetchRecentApps = useCallback(async () => {
    try {
      const res = await getUserRecentApps(3, 3)
      setRecentApps(res.apps)
    } catch {
      // 忽略错误
    }
  }, [])






  useEffect(() => {
    fetchConversation()
    fetchRecentApps()
  }, [fetchConversation, fetchRecentApps])






  // 处理创建新会话
  const handleCreateNewConv = async () => {
    const currentAppId = params?.appid as string || '';
    const currentAppType = pathname.includes('/home/userchat/') ? 'user' : 'local'
    const currentAppMode = pathname.includes('/home/chat/') ? 'chat' : pathname.includes('/home/userchat/') ? 'userchat' : 'agent'

    if (currentAppId && currentAppType && currentAppMode) {
      // 在聊天页面时，直接开始新对话
      setConvIdToSession(currentAppId, currentAppType, '')
      router.push(`/home/${currentAppMode}/${currentAppId}?re=1`)
    } else {
      // 在其他页面时，跳转到默认应用
      if (defaultapp) {
        setConvIdToSession(defaultapp.id , 'local', '')
        router.push(`/home/${defaultapp.mode}/${defaultapp.id}?re=1`)
      }
    }
  }





  const handleUserMenuClick = (key: string) => {
    switch (key) {
      case 'settings':
        setSettingModalVisible(true)
        break
      case 'share':
        copy("🦁 南京师范大学智源南狮平台 DeepSeek遇上南师，AI+高校教学教务，效率翻倍，更懂南师：aigc.nnu.deu.cn")
        showSuccess('复制分享链接成功')
        break
      default:
        break
    }
  }


  
  
  const handleRecentAppClick = (appId: string, appMode: string, appType: string) => {
    if (appId && appMode && appType) {
      setConvIdToSession(appId, appType, '')
      router.push(`/home/${appMode}/${appId}?re=1`)
    }
  }





  return (
    <TooltipProvider>
      <div className="w-16 h-auto bg-sidebar border border-sidebar-border rounded-2xl flex flex-col items-center py-2 z-50">
        {/* Logo */}
        <div className="py-2">
          <Link href="/home" className="border-none">
            <img
              alt="Logo"
              src="/logo/logo.png"
              className="w-8 h-8 border-none rounded-md"
            />
          </Link>
        </div>

        {/* Navigation */}
        <div className="flex-auto flex flex-col items-center gap-0.5">
          {/* 1. 主页 */}
          <NavItem
            href="/home"
            icon={<Home className="w-5 h-5" />}
            active={pathname === '/home'}
            title="主页"
          />

          {/* 2. 新的对话 */}
          <NavButton
            icon={<MessageCircle className="w-5 h-5" />}
            title="开启新对话"
            onClick={handleCreateNewConv}
          />

          {/* 3. 历史记录 */}
          <Popover open={isHistoryOpen} onOpenChange={setIsHistoryOpen}>
            <PopoverTrigger asChild>
              <Button
                variant="iconOnly"
                size="icon"
                className={cn(
                  "w-10 h-10 rounded-full border-0 shadow-none",
                  pathname === '/home/history' 
                    ? 'bg-sidebar-accent/60 text-sidebar-accent-foreground' 
                    : 'text-sidebar-foreground hover:bg-sidebar-accent/40 hover:text-sidebar-accent-foreground'
                )}
              >
                <History className="w-5 h-5" />
              </Button>
            </PopoverTrigger>
            <PopoverContent 
              side="right" 
              className="w-56 h-[75vh] p-1 bg-popover border-border"
              sideOffset={16}
              onOpenAutoFocus={(e) => e.preventDefault()}
            >
              <HistoryConversationList
                currentConversationId={currentConversationId}
                conversations={conversations}
                onRenameConversation={handleRename}
                onDeleteConversation={handleDelete}
                onPinConversation={(id: string, result: { pinned: boolean }) => {
                  setConversations(prev => 
                    prev.map(conv => 
                      conv.id === id ? { ...conv, pinned: result.pinned } : conv
                    )
                  )
                }}
                onHistoryClick={() => router.push('/home/history')}
                onConvClick={handleConvClick}
              />
            </PopoverContent>
          </Popover>

          {/* 4. 应用广场 */}
          <NavItem
            href="/home/apps"
            icon={<Grid3X3 className="w-5 h-5" />}
            active={pathname === '/home/apps'}
            title="应用广场"
          />

          {/* 分隔线 */}
          <Separator className="w-8 bg-sidebar-border my-1" />

          {/* 6. 最近对话 */}
          {recentApps.length > 0 && (
            <div className="flex flex-col items-center gap-0.5">
              <div className="text-xs text-muted-foreground px-1 text-center">
                最近
              </div>
              {recentApps.map((app) => (
                <NavButton
                  key={app.id}
                  icon={
                    <AppIcon 
                      icon={app.icon}
                      name={app.name}
                      size="sm"
                      rounded="full"
                    />
                  }
                  title={`${app.name}`}
                  onClick={() => handleRecentAppClick(app.id,app.mode,app.type)}
                />
              ))}
            </div>
          )}
        </div>

        {/* User profile */}
        <div className="mt-auto">
          <Popover onOpenChange={(open) => {
            if (open) {
              fetchConversation()
            }
          }}>
            <PopoverTrigger asChild>
            <Button
              variant="iconOnly"
              size="icon"
              className="w-10 h-10 rounded-full border-0 shadow-none text-sidebar-accent-foreground hover:bg-sidebar-primary/60 hover:text-sidebar-primary-foreground"
            >
                <User className="w-5 h-5" />
              </Button>
            </PopoverTrigger>
            <PopoverContent 
              side="right" 
              className="w-auto p-2 bg-popover border-border" 
              sideOffset={16}
            >
              <div className="flex flex-col gap-1 min-w-[100px]">
                <Button
                  variant="iconOnly"
                  size="sm"
                  onClick={() => handleUserMenuClick('settings')}
                  className="justify-start gap-2 h-8"
                >
                  <Settings className="w-4 h-4" />
                  <span>设置</span>
                </Button>
                <Separator />
                <Button
                  variant="iconOnly"
                  size="sm"
                  onClick={() => handleUserMenuClick('share')}
                  className="justify-start gap-2 h-8"
                >
                  <Share2 className="w-4 h-4" />
                  <span>分享</span>
                </Button>
              </div>
            </PopoverContent>
          </Popover>
        </div>
      </div>

      {/* Modals */}
      <SettingModal
        key="setting-model"
        visible={settingModalVisible}
        onCancel={() => setSettingModalVisible(false)}
      />

      <FeedbackModal
        key="feedback-modal"
        visible={feedbackModalVisible}
        onCancel={() => setFeedbackModalVisible(false)}
      />
    </TooltipProvider>
  )
}

interface NavItemProps {
  href: string
  icon: React.ReactNode
  active: boolean
  title: string
}

function NavItem({ href, icon, active, title }: NavItemProps) {
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <Link href={href} className="my-0.5">
          <Button
            variant="iconOnly"
            size="icon"
            className={cn(
              "w-10 h-10 rounded-full border-0 shadow-none",
              active 
                ? 'bg-sidebar-primary/80 text-sidebar-primary-foreground' 
                : 'text-sidebar-foreground hover:bg-sidebar-accent/40 hover:text-sidebar-accent-foreground'
            )}
          >
            {icon}
          </Button>
        </Link>
      </TooltipTrigger>
      <TooltipContent side="right" sideOffset={8}>
        <p>{title}</p>
      </TooltipContent>
    </Tooltip>
  )
}

interface NavButtonProps {
  icon: React.ReactNode
  title: string
  onClick?: () => void
  disabled?: boolean
  badge?: React.ReactNode
}

function NavButton({ icon, title, onClick, disabled = false, badge }: NavButtonProps) {
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <div className="relative my-0.5">
          <Button
            variant="iconOnly"
            size="icon"
            onClick={onClick}
            disabled={disabled}
            className={cn(
              "w-10 h-10 rounded-full border-0 shadow-none",
              disabled 
                ? 'text-muted-foreground cursor-not-allowed opacity-50' 
                : 'text-sidebar-foreground hover:bg-sidebar-accent/40 hover:text-sidebar-accent-foreground'
            )}
          >
            {icon}
          </Button>
          {badge}
        </div>
      </TooltipTrigger>
      <TooltipContent side="right" sideOffset={8}>
        <p>{title}</p>
      </TooltipContent>
    </Tooltip>
  )
}

