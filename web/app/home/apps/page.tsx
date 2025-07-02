"use client"
import React, { useState, useEffect, useCallback, useRef } from "react"
import { Search, Plus, Filter } from 'lucide-react'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/app/components/ui/dialog"
import { Badge } from "@/app/components/ui/badge"
import { Button } from "@/app/components/ui/button"
import { Input } from "@/app/components/ui/input"
import { AppGallery } from "@/app/components/base/app-gallery"
import { SimpleApp } from "@/models/apps"
import { UserAppResponse } from "@/models/userapp"
import { useRouter } from "next/navigation"
import Loading from "@/app/components/base/loading-square"
import { getAllApps, searchApps, getAllTags } from "@/service/apps/apps"
import { UserAppsService } from "@/service/userapps/userapps"
import { debounce } from "lodash-es"
import { showError } from "@/utils/toast"
import MyAppsDialog from "@/app/home/apps/components/my-apps-dialog"
import CreateAppDialog from "@/app/home/apps/components/create-app-dialog"
import { setConvIdToSession } from "@/utils/convs"

// 转换UserAppResponse为SimpleApp格式
const convertUserAppToSimpleApp = (userApp: UserAppResponse): any => ({
  id: userApp.id || '',
  name: userApp.name || '',
  author: userApp.author || '',
  icon: userApp.icon || '🤖',
  description: userApp.description || '',
  tags: userApp.tags || [],
  mode: userApp.mode || 'userchat',
  index: 0
})

export default function AppsPage() {
  const [activeSource, setActiveSource] = useState<'official' | 'community'>('official') // 官方/社区切换
  const [searchTerm, setSearchTerm] = useState("")
  const [selectedTags, setSelectedTags] = useState<string[]>([]) // 选中的标签
  const [tempSelectedTags, setTempSelectedTags] = useState<string[]>([]) // 临时选中的标签（Dialog中使用）
  const [officialApps, setOfficialApps] = useState<SimpleApp[]>([])
  const [communityApps, setCommunityApps] = useState<UserAppResponse[]>([])
  const [officialTags, setOfficialTags] = useState<string[]>([])
  const [communityTags, setCommunityTags] = useState<string[]>([])
  
  // 缓存相关状态
  const [officialTagsLoaded, setOfficialTagsLoaded] = useState(false)
  const [communityTagsLoaded, setCommunityTagsLoaded] = useState(false)
  const [officialAppsCache, setOfficialAppsCache] = useState<Map<string, { apps: SimpleApp[], hasMore: boolean }>>(new Map())
  const [communityAppsCache, setCommunityAppsCache] = useState<Map<string, { apps: UserAppResponse[], hasMore: boolean }>>(new Map())
  
  const [loading, setLoading] = useState(true)
  const [loadingMore, setLoadingMore] = useState(false)
  const [currentPage, setCurrentPage] = useState(1)
  const [hasMore, setHasMore] = useState(true)
  
  // Dialog状态
  const [showMyAppsDialog, setShowMyAppsDialog] = useState(false)
  const [showCreateDialog, setShowCreateDialog] = useState(false)
  const [showFilterDialog, setShowFilterDialog] = useState(false)
  
  const router = useRouter()
  const scrollRef = useRef<HTMLDivElement>(null)

  const PER_PAGE = 20


  // 生成缓存key
  const generateCacheKey = (search: string, tags: string[], page: number) => {
    const searchQuery = [search.trim(), ...tags].filter(Boolean).join(' ')
    return `${searchQuery || 'default'}_page_${page}`
  }

  // 初始化加载数据
  useEffect(() => {
    loadInitialData()
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeSource])

  // 搜索词变化时重新加载（但不包括标签变化）
  useEffect(() => {
    if (!searchTerm && selectedTags.length === 0) {
      loadInitialData()
    } else {
      performSearch(searchTerm, 1, false)
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeSource]) // 移除selectedTags依赖

  // 加载初始数据
  const loadInitialData = async () => {
    try {
      setLoading(true)
      setCurrentPage(1)
      
      if (activeSource === 'official') {
        // 检查缓存
        const cacheKey = generateCacheKey('', [], 1)
        const cachedData = officialAppsCache.get(cacheKey)
        
        if (cachedData) {
          // 使用缓存数据
          setOfficialApps(cachedData.apps)
          setHasMore(cachedData.hasMore)
          setCurrentPage(1)
        } else {
          // 请求新数据
          const appsResponse = await getAllApps(1, PER_PAGE)
          
          if (appsResponse.code === 200 && appsResponse.data) {
            const apps = appsResponse.data.items || []
            const hasMoreData = appsResponse.data.page < appsResponse.data.total_pages
            
            setOfficialApps(apps)
            setHasMore(hasMoreData)
            setCurrentPage(1)
            
            // 缓存数据
            setOfficialAppsCache(prev => new Map(prev).set(cacheKey, { apps, hasMore: hasMoreData }))
          }
        }
        
        // 只在未加载时请求标签
        if (!officialTagsLoaded) {
          const tagsResponse = await getAllTags()
          if (tagsResponse.code === 200 && tagsResponse.data) {
            setOfficialTags(tagsResponse.data)
            setOfficialTagsLoaded(true)
          }
        }
      } else {
        // 检查缓存
        const cacheKey = generateCacheKey('', [], 1)
        const cachedData = communityAppsCache.get(cacheKey)
        
        if (cachedData) {
          // 使用缓存数据
          setCommunityApps(cachedData.apps)
          setHasMore(cachedData.hasMore)
          setCurrentPage(1)
        } else {
          // 请求新数据
          const appsResponse = await UserAppsService.getPublicApps({ page: 1, per_page: PER_PAGE })
          
          if (appsResponse.items) {
            const apps = appsResponse.items
            const hasMoreData = appsResponse.page < appsResponse.total_pages
            
            setCommunityApps(apps)
            setHasMore(hasMoreData)
            setCurrentPage(1)
            
            // 缓存数据
            setCommunityAppsCache(prev => new Map(prev).set(cacheKey, { apps, hasMore: hasMoreData }))
          }
        }
        
        // 只在未加载时请求标签
        if (!communityTagsLoaded) {
          const tagsResponse = await UserAppsService.getAllTags()
          if (tagsResponse.tags) {
            setCommunityTags(tagsResponse.tags)
            setCommunityTagsLoaded(true)
          }
        }
      }
    } catch  {
      showError('加载数据失败，请刷新重试')
    } finally {
      setLoading(false)
    }
  }

  // 搜索应用
  const performSearch = async (search: string, page: number = 1, isLoadMore: boolean = false) => {
    try {
      if (!isLoadMore) {
        setLoading(true)
      } else {
        setLoadingMore(true)
      }

      const cacheKey = generateCacheKey(search, selectedTags, page)
      let response: any

      if (activeSource === 'official') {
        // 检查缓存
        const cachedData = officialAppsCache.get(cacheKey)
        
        if (cachedData && !isLoadMore) {
          // 使用缓存数据（非加载更多时）
          setOfficialApps(cachedData.apps)
          setHasMore(cachedData.hasMore)
          setCurrentPage(page)
        } else if (!cachedData) {
          // 请求新数据
          if (search.trim() || selectedTags.length > 0) {
            // 构建搜索查询：搜索词 + 选中的标签
            const searchQuery = [search.trim(), ...selectedTags].filter(Boolean).join(' ')
            response = await searchApps(searchQuery, page, PER_PAGE)
          } else {
            response = await getAllApps(page, PER_PAGE)
          }
          
          if (response.code === 200 && response.data) {
            const newApps = response.data.items || []
            const hasMoreData = page < (response.data.total_pages || 1)
            
            if (isLoadMore) {
              const updatedApps = [...officialApps, ...newApps]
              setOfficialApps(updatedApps)
              // 缓存合并后的数据
              setOfficialAppsCache(prev => new Map(prev).set(cacheKey, { apps: updatedApps, hasMore: hasMoreData }))
            } else {
              setOfficialApps(newApps)
              // 缓存新数据
              setOfficialAppsCache(prev => new Map(prev).set(cacheKey, { apps: newApps, hasMore: hasMoreData }))
            }
            
            setHasMore(hasMoreData)
            setCurrentPage(page)
          }
        }
      } else {
        // 检查缓存
        const cachedData = communityAppsCache.get(cacheKey)
        
        if (cachedData && !isLoadMore) {
          // 使用缓存数据（非加载更多时）
          setCommunityApps(cachedData.apps)
          setHasMore(cachedData.hasMore)
          setCurrentPage(page)
        } else if (!cachedData) {
          // 请求新数据
          if (search.trim() || selectedTags.length > 0) {
            // 构建搜索查询：搜索词 + 选中的标签
            const searchQuery = [search.trim(), ...selectedTags].filter(Boolean).join(' ')
            response = await UserAppsService.searchUserApps({
              query: searchQuery,
              page,
              per_page: PER_PAGE
            })
          } else {
            response = await UserAppsService.getPublicApps({ page, per_page: PER_PAGE })
          }
          
          if (response.items) {
            const newApps = response.items
            const hasMoreData = page < response.total_pages
            
            if (isLoadMore) {
              const updatedApps = [...communityApps, ...newApps]
              setCommunityApps(updatedApps)
              // 缓存合并后的数据
              setCommunityAppsCache(prev => new Map(prev).set(cacheKey, { apps: updatedApps, hasMore: hasMoreData }))
            } else {
              setCommunityApps(newApps)
              // 缓存新数据
              setCommunityAppsCache(prev => new Map(prev).set(cacheKey, { apps: newApps, hasMore: hasMoreData }))
            }
            
            setHasMore(hasMoreData)
            setCurrentPage(page)
          }
        }
      }
    } catch {
      showError('搜索失败，请重试')
    } finally {
      setLoading(false)
      setLoadingMore(false)
    }
  }

  // 防抖搜索
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const debouncedSearch = useCallback(
    debounce((searchTerm: string) => {
      performSearch(searchTerm, 1, false)
    }, 800),
    [selectedTags, activeSource]
  )

  // 搜索词变化时触发搜索
  useEffect(() => {
    debouncedSearch(searchTerm)
    return () => {
      debouncedSearch.cancel()
    }
  }, [searchTerm, debouncedSearch])

  // 滚动加载更多
  const loadMore = useCallback(async () => {
    if (!hasMore || loadingMore || loading) return
    
    const nextPage = currentPage + 1
    await performSearch(searchTerm, nextPage, true)
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hasMore, loadingMore, loading, currentPage, searchTerm])

  // 监听滚动事件
  useEffect(() => {
    const handleScroll = () => {
      if (!scrollRef.current) return
      
      const { scrollTop, scrollHeight, clientHeight } = scrollRef.current
      
      // 当滚动到底部附近时加载更多
      if (scrollHeight - scrollTop - clientHeight < 200) {
        loadMore()
      }
    }

    const scrollElement = scrollRef.current
    if (scrollElement) {
      scrollElement.addEventListener('scroll', handleScroll)
      return () => scrollElement.removeEventListener('scroll', handleScroll)
    }
  }, [loadMore])

  const handleAppClick = (app: SimpleApp) => {
    const appType = app.mode === 'userchat' ? 'user' : 'local'
    setConvIdToSession(app.id, appType, '') 
    router.push(`/home/${app.mode}/${app.id}?re=1`)
  }

  // 处理我的智能体按钮点击
  const handleMyAppsClick = () => {
    setShowMyAppsDialog(true)
  }

  // 切换临时标签选择（在Dialog中使用）
  const toggleTempTag = (tag: string) => {
    setTempSelectedTags(prev => 
      prev.includes(tag) 
        ? prev.filter(t => t !== tag)
        : [...prev, tag]
    )
  }

  // 打开筛选Dialog时，将当前选中的标签复制到临时状态
  const handleOpenFilterDialog = () => {
    setTempSelectedTags([...selectedTags])
    setShowFilterDialog(true)
  }

  // 确认筛选（关闭Dialog并应用筛选）
  const handleConfirmFilter = () => {
    setSelectedTags([...tempSelectedTags])
    setShowFilterDialog(false)
    
    // 立即执行搜索
    if (!searchTerm && tempSelectedTags.length === 0) {
      loadInitialData()
    } else {
      performSearch(searchTerm, 1, false)
    }
  }

  // 取消筛选（关闭Dialog但不应用更改）
  const handleCancelFilter = () => {
    setTempSelectedTags([...selectedTags]) // 恢复到原来的选择
    setShowFilterDialog(false)
  }

  // 清除所有临时标签选择
  const handleClearTempTags = () => {
    setTempSelectedTags([])
  }

  // 获取当前显示的应用列表
  const getCurrentApps = () => {
    if (activeSource === 'official') {
      return officialApps
    } else {
      return communityApps.map(convertUserAppToSimpleApp)
    }
  }

  // 获取当前的标签列表
  const getCurrentTags = () => {
    return activeSource === 'official' ? officialTags : communityTags
  }

  if (loading && getCurrentApps().length === 0) {
    return (
      <div className="w-full h-full flex flex-col items-center justify-center">
        <Loading/>
      </div>
    )
  }

  return (
    <div className="container mx-auto h-full pt-8 pl-2 pr-6 max-w-6xl">
      {/* 顶部标题和操作区 */}
      <div className="flex justify-between items-center mb-8 px-4">
        <h1 className="text-3xl font-bold text-foreground">📢应用中心 - 发现 AI 智能体</h1>
        
        <div className="flex items-center space-x-4">
          <Button
            size="default"
            variant="outline"
            onClick={handleMyAppsClick}
          >
            我的智能体
          </Button>
          <Button
            size="default"
            variant="primary"
            onClick={() => setShowCreateDialog(true)}
          >
            <Plus className="w-4 h-4 mr-0.5" />
            创建智能体
          </Button>
        </div>
      </div>

      {/* 官方/社区切换和搜索 */}
      <div className="flex justify-between items-center mb-6">
        <div className="flex space-x-4 px-4">
          <Button
            size="default"
            variant={activeSource === 'official' ? 'default' : 'outline'}
            onClick={() => {
              setActiveSource('official')
              setSearchTerm('')
              setSelectedTags([])
            }}
          >
            官方
          </Button>
          <Button
            size="default"
            variant={activeSource === 'community' ? 'default' : 'outline'}
            onClick={() => {
              setActiveSource('community')
              setSearchTerm('')
              setSelectedTags([])
            }}
          >
            社区
          </Button>
        </div>

        <div className="flex items-center space-x-4">
          {/* 筛选按钮 */}
          <Button
            size="default"
            variant="outline"
            onClick={handleOpenFilterDialog}
            className={ "flex items-center justify-center" + (selectedTags.length > 0 ? "text-primary border-primary" : "") }
          >
            <Filter className="size-4" />
            {selectedTags.length > 0 && (
              <Badge className="bg-primary text-primary-foreground">
                {selectedTags.length}
              </Badge>
            )}
          </Button>

          {/* 搜索框 */}
          <div className="w-72 relative pr-4">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
            <Input
              placeholder={`搜索${activeSource === 'official' ? '官方' : '社区'}智能体`}
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 "
            />
          </div>
        </div>
      </div>

      {/* 已选择的标签显示 */}
      {selectedTags.length > 0 && (
        <div className="mb-6 ml-4">
          <div className="flex items-center flex-wrap gap-2">
            <span className="text-sm text-muted-foreground mr-2">已选择:</span>
            {selectedTags.map(tag => (
              <Badge
                key={tag}
                className="bg-primary/10 text-primary hover:bg-primary/20 cursor-pointer"
                onClick={() => {
                  // 直接从已选择标签中移除，并立即执行搜索
                  const newTags = selectedTags.filter(t => t !== tag)
                  setSelectedTags(newTags)
                  if (!searchTerm && newTags.length === 0) {
                    loadInitialData()
                  } else {
                    performSearch(searchTerm, 1, false)
                  }
                }}
              >
                {tag} ×
              </Badge>
            ))}
            <Button
              variant="link"
              size="sm"
              onClick={() => {
                setSelectedTags([])
                if (!searchTerm) {
                  loadInitialData()
                } else {
                  performSearch(searchTerm, 1, false)
                }
              }}
              className="text-muted-foreground hover:text-foreground p-0 h-auto"
            >
              清除全部
            </Button>
          </div>
        </div>
      )}

      {/* Apps Gallery */}
      <div className="flex-1 h-[calc(100vh-180px)]">
        {getCurrentApps().length > 0 ? (
          <div 
            ref={scrollRef}
            className="w-full h-full overflow-y-auto scrollbar-none"
          >
            <AppGallery
              apps={getCurrentApps()}
              onappClick={handleAppClick}
            />
            {loadingMore && (
              <div className="flex justify-center py-4">
                <Loading />
              </div>
            )}
          </div>
        ) : (
          <div className="flex items-center justify-center h-full">
            <div className="text-center">
              <p className="text-muted-foreground mb-4">没有找到匹配的智能体</p>
              {(searchTerm || selectedTags.length > 0) && (
                <Button 
                  variant="link"
                  onClick={() => {
                    setSearchTerm('')
                    setSelectedTags([])
                  }}
                >
                  清除所有筛选条件
                </Button>
              )}
            </div>
          </div>
        )}
      </div>

      {/* 筛选Dialog */}
      <Dialog open={showFilterDialog} onOpenChange={handleCancelFilter}>
        <DialogContent className="w-xl">
          <DialogHeader>
            <DialogTitle className="text-xl font-semibold">筛选标签</DialogTitle>
            <DialogDescription>
              选择标签来筛选{activeSource === 'official' ? '官方' : '社区'}智能体
            </DialogDescription>
          </DialogHeader>
          
          <div className="mt-1">
            <div className="space-y-4">
              {/* 所有标签 */}
              <div>
                <h3 className="text-sm font-medium text-foreground mb-3">
                  {activeSource === 'official' ? '官方应用标签' : '社区应用标签'}
                </h3>
                <div className="flex flex-wrap gap-2 max-h-60 overflow-y-auto">
                  {getCurrentTags().map(tag => (
                    <Button
                      key={tag}
                      size="sm"
                      variant={tempSelectedTags.includes(tag) ? 'primary' : 'outline'}
                      onClick={() => toggleTempTag(tag)}
                      className="transition-all"
                    >
                      {tag}
                    </Button>
                  ))}
                </div>
              </div>
            </div>

            {/* 操作按钮 */}
            <div className="flex justify-between items-center pt-6 border-t mt-6">
              <Button variant="outline" onClick={handleClearTempTags}>
                清除所有
              </Button>
              <div className="space-x-2">
                <Button variant="outline" onClick={handleCancelFilter}>
                  取消
                </Button>
                <Button 
                  variant="primary" 
                  onClick={handleConfirmFilter}
                >
                  确定（已选择 {tempSelectedTags.length} 个）
                </Button>
              </div>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* 我的智能体Dialog */}
      <MyAppsDialog
        open={showMyAppsDialog}
        onOpenChange={setShowMyAppsDialog}
        onCreateClick={() => setShowCreateDialog(true)}
      />

      {/* 创建智能体Dialog */}
      <CreateAppDialog
        open={showCreateDialog}
        onOpenChange={setShowCreateDialog}
      />
    </div>
  )
}