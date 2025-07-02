"use client"
import React, { useState, useEffect, useCallback, useRef, memo, useMemo } from "react"
import { Plus } from 'lucide-react'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/app/components/ui/dialog"
import { Button } from "@/app/components/ui/button"
import { UserAppGallery } from "@/app/components/base/user-app-gallery"
import { UserAppResponse } from "@/models/userapp"
import { useRouter } from "next/navigation"
import { UserAppsService } from "@/service/userapps/userapps"
import { showError } from "@/utils/toast"
import { setConvIdToSession } from "@/utils/convs"

// 防抖函数
const debounce = <T extends (...args: any[]) => void>(func: T, delay: number) => {
  let timeoutId: NodeJS.Timeout
  return (...args: Parameters<T>) => {
    clearTimeout(timeoutId)
    timeoutId = setTimeout(() => func(...args), delay)
  }
}

// 转换UserAppResponse为SimpleApp格式
const convertUserAppToSimpleApp = (userApp: UserAppResponse): any => ({
  id: userApp.id || '',
  name: userApp.name || '',
  author: '用户创建',
  icon: userApp.icon || '🤖',
  description: userApp.description || '',
  tags: userApp.tags || [],
  mode: userApp.mode || 'userchat',
  index: 0
})

interface MyAppsDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onCreateClick: () => void
}

function MyAppsDialog({ open, onOpenChange, onCreateClick }: MyAppsDialogProps) {
  const [myApps, setMyApps] = useState<UserAppResponse[]>([])
  const [loading, setLoading] = useState(false)
  const [loadingMore, setLoadingMore] = useState(false)
  const [currentPage, setCurrentPage] = useState(1)
  const [hasMore, setHasMore] = useState(true)
  const router = useRouter()
  const scrollContainerRef = useRef<HTMLDivElement>(null)
  const loadingRef = useRef(false)
  // 重置状态
  const resetPagination = () => {
    setMyApps([])
    setCurrentPage(1)
    setHasMore(true)
    setLoading(false)
    setLoadingMore(false)
    loadingRef.current = false
  }

  // 加载我的应用
  const loadMyApps = async (page: number = 1, append: boolean = false) => {
    if (loadingRef.current) return
    
    try {
      loadingRef.current = true
      if (page === 1) {
        setLoading(true)
      } else {
        setLoadingMore(true)
      }
      
      const response = await UserAppsService.getMyUserApps({ 
        page, 
        per_page: 20 // 减少每页数量，便于分页
      })
      
      if (response.items) {
        if (append && page > 1) {
          setMyApps(prev => [...prev, ...response.items])
        } else {
          setMyApps(response.items)
        }
        
        // 检查是否还有更多数据
        const hasMoreData = response.items.length === 20 && 
                          page < response.total_pages
        setHasMore(hasMoreData)
        
        if (hasMoreData) {
          setCurrentPage(page)
        }
      } else {
        setHasMore(false)
      }
    } catch {
      showError('加载我的应用失败')
    } finally {
      setLoading(false)
      setLoadingMore(false)
      loadingRef.current = false
    }
  }

  // 加载更多数据
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const loadMore = useCallback(
    debounce(() => {
      if (hasMore && !loadingRef.current) {
        loadMyApps(currentPage + 1, true)
      }
    }, 300),
    [hasMore, currentPage]
  )

  // 滚动事件处理
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const handleScroll = useCallback(
    debounce((e: Event) => {
      const target = e.target as HTMLDivElement
      if (!target) return

      const { scrollTop, scrollHeight, clientHeight } = target
      const threshold = 100 // 距离底部100px时开始加载

      if (scrollHeight - scrollTop - clientHeight < threshold && hasMore && !loadingRef.current) {
        loadMore()
      }
    }, 150),
    [loadMore, hasMore]
  )

  // 监听滚动事件
  useEffect(() => {
    const scrollContainer = scrollContainerRef.current
    if (scrollContainer) {
      scrollContainer.addEventListener('scroll', handleScroll)
      return () => {
        scrollContainer.removeEventListener('scroll', handleScroll)
      }
    }
  }, [handleScroll])

  // 当Dialog打开时加载数据
  useEffect(() => {
    if (open) {
      resetPagination()
      loadMyApps(1, false)
    }
  }, [open])

  const handleMyAppClick = (app: any) => {
    const appType = app.mode === 'userchat' ? 'user' : 'local'
    setConvIdToSession(app.id, appType, '')
    router.push(`/home/${app.mode}/${app.id}?re=1`)
  }

  const handleCreateClick = () => {
    onOpenChange(false)
    onCreateClick()
  }

  // 刷新数据（用于应用更新和删除后）
  const refreshData = useCallback(() => {
    resetPagination()
    loadMyApps(1, false)
  }, [])

  // 转换后的应用数据，使用useMemo优化
  const convertedApps = useMemo(() => 
    myApps.map(convertUserAppToSimpleApp), 
    [myApps]
  )

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="w-[75vw] max-w-[95vw] sm:max-w-[80vw] lg:max-w-[70vw] xl:max-w-[60vw] h-[80vh] overflow-hidden">
        <DialogHeader>
          <DialogTitle className="text-xl font-semibold">我创建的智能体</DialogTitle>
        </DialogHeader>
        
        <div 
          ref={scrollContainerRef}
          className="h-[calc(80vh-100px)] mt-4 overflow-y-auto scrollbar-none"
        >
          {loading ? (
            <div className="flex items-center justify-center h-full text-gray-500">
              加载中...
            </div>
          ) : myApps.length > 0 ? (
            <>
              <UserAppGallery
                apps={convertedApps}
                onappClick={handleMyAppClick}
                onAppUpdated={refreshData}
                onAppDeleted={refreshData}
              />
              
              {/* 加载更多指示器 */}
              {loadingMore && (
                <div className="flex items-center justify-center py-4 text-gray-500">
                  <div className="text-sm">加载更多中...</div>
                </div>
              )}
              
            </>
          ) : ( 
            <div className="flex items-center justify-center h-full">
              <div className="text-center">
                <p className="text-gray-500 mb-4">你还没有创建任何智能体</p>
                <Button 
                  variant="primary"
                  onClick={handleCreateClick}
                >
                  <Plus className="w-4 h-4 mr-2" />
                  创建第一个智能体
                </Button>
              </div>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  )
}

export default memo(MyAppsDialog) 