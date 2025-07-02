"use client"
import React, { useState, useEffect, useCallback } from "react"
import { 
  Settings,
  LogOut,
  User,
  Share2,
  Palette,
  Crown,
  Building2,
  ArrowRight,
  ChevronRight,
  Lock,
  MessageSquare,
  Shield,
  Mail,
  Save,
  BookOpen,
  RefreshCw,
  Eye,
  EyeOff,
  Loader2
} from "lucide-react"
import { Button } from "@/app/components/ui/button"
import { Input } from "@/app/components/ui/input"
import { Textarea } from "@/app/components/ui/textarea"

import { ThemeButton } from "@/app/components/base/theme-button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/app/components/ui/select"
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/app/components/ui/sheet"
import { Skeleton } from "@/app/components/ui/skeleton"
import { useAuth } from "@/context/user"
import { clearAllTokens } from "@/utils/token"
import copy from 'copy-to-clipboard'
import FeedbackModal from "@/app/components/base/feedback"
import { useRouter } from "next/navigation"
import toast from 'react-hot-toast'
import { getUserInfo, updateUserInfo } from '@/service/userprofile/userprofile'
import { quickResetPassword } from '@/service/auth/reset-password'
import { GradeOptions, majorsOptions, collegeOptions } from '@/models/user'

// 创建自定义Avatar组件
const Avatar = ({ src, size = 56, children, className = "" }: { 
  src?: string, 
  size?: number, 
  children?: React.ReactNode,
  className?: string 
}) => (
  <div 
    className={`rounded-full bg-primary flex items-center justify-center text-primary-foreground font-bold overflow-hidden ${className}`}
    style={{ width: size, height: size, fontSize: size * 0.4 }}
  >
    {src ? (
      <img src={src} alt="Avatar" className="w-full h-full object-cover" />
    ) : (
      children
    )}
  </div>
)



// 创建自定义密码输入组件
const PasswordInput = ({ value, onChange, placeholder, disabled }: {
  value?: string,
  onChange?: (e: React.ChangeEvent<HTMLInputElement>) => void,
  placeholder?: string,
  disabled?: boolean
}) => {
  const [showPassword, setShowPassword] = useState(false)

  return (
    <div className="relative">
      <Input
        type={showPassword ? "text" : "password"}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        disabled={disabled}
        className="pr-10 h-12"
      />
      <button
        type="button"
        className="absolute inset-y-0 right-0 flex items-center pr-3"
        onClick={() => setShowPassword(!showPassword)}
      >
        {showPassword ? (
          <EyeOff className="h-4 w-4 text-muted-foreground hover:text-foreground" />
        ) : (
          <Eye className="h-4 w-4 text-muted-foreground hover:text-foreground" />
        )}
      </button>
    </div>
  )
}

interface UserDetailInfo {
  description: string
  grade: string
  major: string
  college: string
}

interface PasswordForm {
  oldPassword: string
  newPassword: string
  confirmPassword: string
}

export default function MobileSettingsPage() {
  const { user, logout, codeDisplayStyle, updateCodeDisplayStyle } = useAuth()
  const [isFeedbackModalVisible, setIsFeedbackModalVisible] = useState(false)
  const [activeDrawer, setActiveDrawer] = useState('')
  const [userDetailInfo, setUserDetailInfo] = useState<UserDetailInfo>({
    description: '',
    grade: '',
    major: '',
    college: ''
  })
  const [passwordForm, setPasswordForm] = useState<PasswordForm>({
    oldPassword: '',
    newPassword: '',
    confirmPassword: ''
  })

  const [isLoading, setIsLoading] = useState(false)
  const router = useRouter()

  // 加载用户详细信息
  const loadUserDetailInfo = useCallback(async () => {
    try {
      setIsLoading(true)
      const response = await getUserInfo()
      if (response) {
        setUserDetailInfo({
          description: response.description || '',
          grade: response.grade || '',
          major: response.major || '',
          college: response.college || ''
        })
      }
    } catch {
      toast.error('获取用户信息失败')
    } finally {
      setIsLoading(false)
    }
  }, [])

  // 更新用户信息
  const handleUpdateUserInfo = async () => {
    try {
      setIsLoading(true)
      const response = await updateUserInfo(userDetailInfo)
      if (response) {
        toast.success('个人信息更新成功')
        setActiveDrawer('')
      } else {
        toast.error('更新失败，请重试')
      }
    } catch {
      toast.error('更新失败，请重试')
    } finally {
      setIsLoading(false)
    }
  }

  // 修改密码
  const handlePasswordReset = async () => {
    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      toast.error('两次输入的密码不一致')
      return
    }
    if (passwordForm.newPassword.length < 6) {
      toast.error('密码长度至少6位')
      return
    }
    
    try {
      setIsLoading(true)
      const response = await quickResetPassword({
        old_password: passwordForm.oldPassword,
        new_password: passwordForm.newPassword
      })
      if (response) {
        toast.success('密码修改成功')
        setPasswordForm({ oldPassword: '', newPassword: '', confirmPassword: '' })
        setActiveDrawer('')
      } else {
        toast.error('密码修改失败')
      }
    } catch {
      toast.error('密码修改失败，请重试')
    } finally {
      setIsLoading(false)
    }
  }





  useEffect(() => {
    if (activeDrawer === 'profile') {
      loadUserDetailInfo()
    }
  }, [activeDrawer, loadUserDetailInfo])



  const handleShare = () => {
    copy("🦁 南京师范大学智源南狮平台 DeepSeek遇上南师，AI+高校教学教务，效率翻倍，更懂南师：aigc.nnu.deu.cn")
    toast.success('复制分享链接成功')
  }

  const onLogOut = () => {
    logout()
    clearAllTokens()
    window.location.href = process.env.NEXT_PUBLIC_CAS_SERVER + "/logout?service=" + process.env.NEXT_PUBLIC_CAS_SERVICE_URL;
  }

  // 设置项配置
  const settingsItems = [
    {
      category: '账户',
      items: [
        {
          key: 'account',
          title: '账户管理',
          description: '修改头像等账户信息',
          icon: <User className="w-5 h-5 text-blue-500 dark:text-blue-400" />,
          onClick: () => setActiveDrawer('account')
        },
        {
          key: 'profile',
          title: '个人简介',
          description: '完善您的个人资料和学习信息',
          icon: <BookOpen className="w-5 h-5 text-emerald-500 dark:text-emerald-400" />,
          onClick: () => setActiveDrawer('profile')
        },
        {
          key: 'password',
          title: '修改密码',
          description: '更改您的登录密码',
          icon: <Lock className="w-5 h-5 text-amber-500 dark:text-amber-400" />,
          onClick: () => setActiveDrawer('password'),
          show: user?.auth_type === 'local'
        }
      ]
    },
    {
      category: '设置',
      items: [
        {
          key: 'appearance',
          title: '外观设置',  
          description: '主题色彩、代码样式等外观配置',
          icon: <Palette className="w-5 h-5 text-purple-500 dark:text-purple-400" />,
          onClick: () => setActiveDrawer('appearance')
        },
        {
          key: 'feedback',
          title: '意见反馈',
          description: '向我们提出建议或报告问题',
          icon: <MessageSquare className="w-5 h-5 text-pink-500 dark:text-pink-400" />,
          onClick: () => setIsFeedbackModalVisible(true)
        }
      ]
    },
    {
      category: '其他',
      items: [
        {
          key: 'share',
          title: '分享应用',
          description: '推荐给更多朋友使用',
          icon: <Share2 className="w-5 h-5 text-cyan-500 dark:text-cyan-400" />,
          onClick: handleShare
        },
        {
          key: 'privacy',
          title: '隐私政策',
          description: '了解我们如何保护您的隐私',
          icon: <Shield className="w-5 h-5 text-indigo-500 dark:text-indigo-400" />,
          onClick: () => window.open('/privacy', '_blank')
        }
      ]
    }
  ]

  return (
    <div className="relative min-h-screen bg-background">
      <div className="px-4 pt-4 pb-24" style={{ paddingBottom: 'calc(6rem + env(safe-area-inset-bottom))' }}>
        {/* Header */}
        <div className="flex items-center mb-4">
          <div className="flex-1 flex items-center">
            <Settings className="text-xl text-slate-600 dark:text-slate-300 mr-2" />
            <h1 className="text-lg font-bold text-foreground">设置中心</h1>
          </div>
          <button 
            onClick={() => router.back()}
            className="p-2 hover:bg-accent rounded-full transition-colors"
          >
            <ArrowRight className="w-5 h-5 text-gray-600 dark:text-gray-300" />
          </button>
        </div>

        {/* User Profile Card */}
        <div className="bg-card rounded-xl shadow-sm p-3 mb-3 border border-border">
          <div className="flex items-center">
            <div className="relative mr-3">
              <Avatar 
                size={48}
                src={user?.icon || undefined}
                className="border-2 border-primary/20"
              >
                {user?.name?.charAt(0)?.toUpperCase()}
              </Avatar>
              <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-green-500 rounded-full border-2 border-card"></div>
            </div>
            
            <div className="flex-1">
              <h3 className="text-sm font-semibold text-foreground">{user?.name}</h3>
              <p className="text-xs text-muted-foreground flex items-center">
                <Crown className="w-3 h-3 mr-1 text-yellow-500 dark:text-yellow-400" />
                {user?.role === 'student' ? '学生' : '教职工'}
              </p>
              <p className="text-xs text-muted-foreground flex items-center mt-0.5">
                <Building2 className="w-3 h-3 mr-1 text-gray-500 dark:text-gray-400" />
                南师大一站式
              </p>
            </div>
          </div>
        </div>

        {/* Settings List */}
        {settingsItems.map((category) => (
          <div key={category.category} className="mb-3">
            <h2 className="text-xs font-medium text-muted-foreground mb-1.5 px-2">{category.category}</h2>
            <div className="bg-card rounded-xl shadow-sm border border-border">
              {category.items.filter(item => item.show !== false).map((item, index) => (
                <div key={item.key}>
                  <button
                    onClick={item.onClick}
                    className="w-full flex items-center p-3 hover:bg-accent transition-colors active:bg-accent/70"
                  >
                    <div className="mr-3">{item.icon}</div>
                    <div className="flex-1 text-left">
                      <h3 className="font-medium text-foreground text-sm">{item.title}</h3>
                      <p className="text-xs text-muted-foreground mt-0.5">{item.description}</p>
                    </div>
                    <ChevronRight className="w-4 h-4 text-gray-400 dark:text-gray-500" />
                  </button>
                  {index < category.items.filter(item => item.show !== false).length - 1 && (
                    <div className="border-b border-border ml-10"></div>
                  )}
                </div>
              ))}
            </div>
          </div>
        ))}

        {/* Logout Button */}
        <div className="bg-card rounded-xl shadow-sm mb-3 border border-border">
          <button 
            className="w-full flex items-center justify-center p-3 text-destructive hover:bg-destructive/10 transition-colors rounded-xl active:bg-destructive/20"
            onClick={onLogOut}
          >
            <LogOut className="w-4 h-4 mr-2 text-red-500 dark:text-red-400" />
            <span className="font-medium text-sm">退出登录</span>
          </button>
        </div>

        {/* Footer */}
        <div className="flex flex-col items-center text-center mt-4">
          <img src="/logo/logo-site-dark.png" alt="智源南狮" className="w-auto h-[32px] mb-1" />
          <div className="text-xs text-muted-foreground">@南京师范大学智源南狮团队</div>
        </div>

        {/* Account Settings Sheet */}
        <Sheet open={activeDrawer === 'account'} onOpenChange={(open) => !open && setActiveDrawer('')}>
          <SheetContent side="bottom" className="h-[68vh] rounded-t-2xl">
            <SheetHeader className="pb-2">
              <SheetTitle className="text-lg font-semibold">账户管理</SheetTitle>
            </SheetHeader>
            <div className="flex-1 overflow-y-auto px-4 pb-safe">
              <div className="space-y-4">
                {/* Avatar Display */}
                <div className="bg-accent rounded-xl p-3">
                  <label className="block text-sm font-medium text-foreground mb-2">头像</label>
                  <div className="flex items-center justify-center">
                    <Avatar size={64} src={user?.icon || undefined}>
                      {user?.name?.charAt(0)?.toUpperCase()}
                    </Avatar>
                  </div>
                </div>

                {/* Username */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">用户名</label>
                  <div className="relative">
                    <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-blue-500 dark:text-blue-400" />
                    <Input 
                      value={user?.name || '未设置用户名'} 
                      disabled 
                      className="pl-10 bg-gray-50 dark:bg-gray-800"
                    />
                  </div>
                </div>

                {/* Email */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">邮箱</label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-blue-500 dark:text-blue-400" />
                    <Input 
                      value={user?.email || '未设置邮箱'} 
                      disabled 
                      className="pl-10 bg-gray-50 dark:bg-gray-800"
                    />
                  </div>
                </div>

                {/* Role */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">角色</label>
                  <div className="p-3 bg-gray-50 dark:bg-gray-800 rounded-xl">
                    <span className="inline-flex items-center px-3 py-2 rounded-full text-sm font-medium bg-blue-100 text-blue-800 dark:bg-blue-900/20 dark:text-blue-300">
                      <Crown className="w-4 h-4 mr-2 text-yellow-500 dark:text-yellow-400" />
                      {user?.role === 'admin' ? '管理员' : user?.role === 'staff' ? '教职工' : '学生'}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </SheetContent>
        </Sheet>

        {/* Profile Settings Sheet */}
        <Sheet open={activeDrawer === 'profile'} onOpenChange={(open) => !open && setActiveDrawer('')}>
          <SheetContent side="bottom" className="h-[78vh] rounded-t-2xl">
            <SheetHeader className="pb-2">
              <SheetTitle className="text-lg font-semibold">个人简介</SheetTitle>
            </SheetHeader>
            <div className="flex-1 overflow-y-auto px-4 pb-safe">
              {isLoading ? (
                <div className="space-y-4">
                  <Skeleton className="w-full h-24 rounded-xl" />
                  <Skeleton className="w-full h-12 rounded-xl" />
                  <Skeleton className="w-full h-12 rounded-xl" />
                  <Skeleton className="w-full h-12 rounded-xl" />
                </div>
              ) : (
                <div className="space-y-5">
                  {/* Description */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">个人介绍</label>
                    <Textarea
                      value={userDetailInfo.description}
                      onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) => setUserDetailInfo(prev => ({ ...prev, description: e.target.value }))}
                      placeholder="请简单介绍一下您自己..."
                      rows={4}
                      maxLength={500}
                      className="resize-none"
                    />
                    <div className="text-xs text-gray-500 dark:text-gray-400 mt-2 text-right">
                      {userDetailInfo.description.length}/500
                    </div>
                  </div>

                  {/* Personal Info Grid */}
                  <div className="grid grid-cols-1 gap-4">
                    {/* Grade */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">年级</label>
                      <Select
                        value={userDetailInfo.grade}
                        onValueChange={(value) => setUserDetailInfo(prev => ({ ...prev, grade: value }))}
                      >
                        <SelectTrigger className="w-full h-12">
                          <SelectValue placeholder="请选择您的年级" />
                        </SelectTrigger>
                        <SelectContent>
                          {GradeOptions.map(grade => (
                            <SelectItem key={grade} value={grade}>{grade}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    {/* Major */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">专业</label>
                      <Select
                        value={userDetailInfo.major}
                        onValueChange={(value) => setUserDetailInfo(prev => ({ ...prev, major: value }))}
                      >
                        <SelectTrigger className="w-full h-12">
                          <SelectValue placeholder="请选择您的专业" />
                        </SelectTrigger>
                        <SelectContent>
                          {majorsOptions.map(major => (
                            <SelectItem key={major} value={major}>{major}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    {/* College */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">学院</label>
                      <Select
                        value={userDetailInfo.college}
                        onValueChange={(value) => setUserDetailInfo(prev => ({ ...prev, college: value }))}
                      >
                        <SelectTrigger className="w-full h-12">
                          <SelectValue placeholder="请选择您的学院" />
                        </SelectTrigger>
                        <SelectContent>
                          {collegeOptions.map(college => (
                            <SelectItem key={college} value={college}>{college}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  {/* Action Buttons */}
                  <div className="flex space-x-3 pt-4">
                    <Button 
                      variant="primary"
                      disabled={isLoading}
                      onClick={handleUpdateUserInfo}
                      className="flex-1 flex items-center justify-center gap-2 h-11"
                    >
                      {isLoading ? <Loader2 className="w-4 h-4 animate-spin text-blue-500 dark:text-blue-400" /> : <Save className="w-4 h-4 text-green-500 dark:text-green-400" />}
                      保存更改
                    </Button>
                    <Button 
                      variant="outline"
                      onClick={loadUserDetailInfo}
                      disabled={isLoading}
                      className="flex items-center gap-2 px-4 h-11"
                    >
                      <RefreshCw className="w-4 h-4 text-blue-500 dark:text-blue-400" />
                      重新加载
                    </Button>
                  </div>
                </div>
              )}
            </div>
          </SheetContent>
        </Sheet>

        {/* Password Settings Sheet */}
        <Sheet open={activeDrawer === 'password'} onOpenChange={(open) => !open && setActiveDrawer('')}>
          <SheetContent side="bottom" className="h-[58vh] rounded-t-2xl">
            <SheetHeader className="pb-2">
              <SheetTitle className="text-lg font-semibold">修改密码</SheetTitle>
            </SheetHeader>
            <div className="flex-1 overflow-y-auto px-4 pb-safe">
              <div className="space-y-5">
                <div>
                  <label className="block text-sm font-medium text-foreground mb-3">当前密码</label>
                  <PasswordInput
                    value={passwordForm.oldPassword}
                    onChange={(e) => setPasswordForm(prev => ({ ...prev, oldPassword: e.target.value }))}
                    placeholder="请输入当前密码"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-foreground mb-3">新密码</label>
                  <PasswordInput
                    value={passwordForm.newPassword}
                    onChange={(e) => setPasswordForm(prev => ({ ...prev, newPassword: e.target.value }))}
                    placeholder="请输入新密码（至少6位）"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-foreground mb-3">确认新密码</label>
                  <PasswordInput
                    value={passwordForm.confirmPassword}
                    onChange={(e) => setPasswordForm(prev => ({ ...prev, confirmPassword: e.target.value }))}
                    placeholder="请再次输入新密码"
                  />
                </div>

                <div className="pt-4">
                  <Button 
                    variant="primary"
                    disabled={isLoading}
                    onClick={handlePasswordReset}
                    className="w-full flex items-center justify-center gap-2 h-12"
                  >
                    {isLoading ? <Loader2 className="w-4 h-4 animate-spin text-blue-500 dark:text-blue-400" /> : <Save className="w-4 h-4 text-green-500 dark:text-green-400" />}
                    修改密码
                  </Button>
                </div>
              </div>
            </div>
          </SheetContent>
        </Sheet>

        {/* Appearance Settings Sheet */}
        <Sheet open={activeDrawer === 'appearance'} onOpenChange={(open) => !open && setActiveDrawer('')}>
          <SheetContent side="bottom" className="h-[50vh] rounded-t-2xl">
            <SheetHeader className="pb-2">
              <SheetTitle className="text-lg font-semibold">外观设置</SheetTitle>
            </SheetHeader>
            <div className="flex-1 overflow-y-auto px-4 pb-safe">
              <div className="space-y-6">
                {/* Theme Toggle */}
                <div className="flex items-center justify-between p-4 bg-accent rounded-xl">
                  <div>
                    <h3 className="font-medium text-foreground">主题模式</h3>
                    <p className="text-sm text-muted-foreground mt-1">快速切换明暗主题</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <ThemeButton />
                  </div>
                </div>


                {/* Code Style */}
                <div>
                  <label className="block text-sm font-medium text-foreground mb-3">代码显示样式</label>
                  <Select
                    value={codeDisplayStyle}
                    onValueChange={updateCodeDisplayStyle}
                  >
                    <SelectTrigger className="w-full h-12">
                      <SelectValue placeholder="选择代码样式" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="light">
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
          </SheetContent>
        </Sheet>

        {/* Feedback Modal */}
        <FeedbackModal 
          visible={isFeedbackModalVisible}
          onCancel={() => setIsFeedbackModalVisible(false)}
        />
      </div>
    </div>
  )
}