"use client"
import React, { useState, useEffect, useMemo, useRef } from "react"
import { 
  Search,
  ArrowLeft,
  Filter,
  X
} from 'lucide-react'
import { App } from "@/models/apps"
import { UserAppResponse } from "@/models/userapp"
import { useRouter } from "next/navigation"
import { MobileAppGallery } from "@/app/components/base/app-gallery/mobile"
import { getAllApps, searchApps, getAllTags } from "@/service/apps/apps"
import { UserAppsService } from "@/service/userapps/userapps"
import { setConvIdToSession } from "@/utils/convs"
import { debounce } from "lodash-es"
import { showError } from "@/utils/toast"

// UI Components
import { Button } from "@/app/components/ui/button"
import { Input } from "@/app/components/ui/input"
import { Badge } from "@/app/components/ui/badge"
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/app/components/ui/sheet"

// 转换UserAppResponse为App格式
const convertUserAppToApp = (userApp: UserAppResponse): App => ({
  id: userApp.id || '',
  name: userApp.name || '',
  author: userApp.author || '',
  icon: userApp.icon || '🤖',
  description: userApp.description || null,
  tags: userApp.tags || [],
  mode: userApp.mode || 'userchat',
  index: 0
})

export default function AgentsPage() {
  const [activeSource, setActiveSource] = useState<'official' | 'community'>('official')
  const [searchTerm, setSearchTerm] = useState("")
  const [selectedTags, setSelectedTags] = useState<string[]>([])
  const [tempSelectedTags, setTempSelectedTags] = useState<string[]>([])
  const [filterDrawerVisible, setFilterDrawerVisible] = useState(false)
  
  const [officialApps, setOfficialApps] = useState<App[]>([])
  const [communityApps, setCommunityApps] = useState<App[]>([])
  const [officialTags, setOfficialTags] = useState<string[]>([])
  const [communityTags, setCommunityTags] = useState<string[]>([])
  
  const [loading, setLoading] = useState(true)
  const [loadingMore, setLoadingMore] = useState(false)
  
  const router = useRouter()
  const scrollRef = useRef<HTMLDivElement>(null)

  const PER_PAGE = 20

  // 搜索防抖
  const debouncedSearch = useMemo(
    () => debounce((searchValue: string) => {
      performSearch(searchValue, 1, false)
    }, 300),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [activeSource, selectedTags]
  )

  // 初始化加载数据
  useEffect(() => {
    loadInitialData()
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeSource])

  // 搜索词变化时防抖搜索
  useEffect(() => {
    if (!searchTerm && selectedTags.length === 0) {
      loadInitialData()
    } else {
      debouncedSearch(searchTerm)
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchTerm, debouncedSearch])

  // 加载初始数据
  const loadInitialData = async () => {
    try {
      setLoading(true)
      
      if (activeSource === 'official') {
        // 加载官方应用
        const appsResponse = await getAllApps(1, PER_PAGE)
        if (appsResponse.code === 200 && appsResponse.data) {
          const apps = appsResponse.data.items || []
          setOfficialApps(apps)
        }
        
        // 加载官方标签
        const tagsResponse = await getAllTags()
        if (tagsResponse.code === 200 && tagsResponse.data) {
          setOfficialTags(tagsResponse.data)
        }
      } else {
        // 加载社区应用
        const appsResponse = await UserAppsService.getPublicApps({ page: 1, per_page: PER_PAGE })
        if (appsResponse.items) {
          setCommunityApps(appsResponse.items.map(convertUserAppToApp))
        }
        
        // 加载社区标签
        const tagsResponse = await UserAppsService.getAllTags()
        if (tagsResponse.tags) {
          setCommunityTags(tagsResponse.tags)
        }
      }
    } catch {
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

      let response: any

      if (activeSource === 'official') {
        if (search.trim() || selectedTags.length > 0) {
          const searchQuery = [search.trim(), ...selectedTags].filter(Boolean).join(' ')
          response = await searchApps(searchQuery, page, PER_PAGE)
        } else {
          response = await getAllApps(page, PER_PAGE)
        }
        
        if (response.code === 200 && response.data) {
          const apps = response.data.items || []
          
          if (isLoadMore) {
            setOfficialApps(prev => [...prev, ...apps])
          } else {
            setOfficialApps(apps)
          }
        }
      } else {
        // 社区应用搜索
        if (search.trim() || selectedTags.length > 0) {
          const searchQuery = search.trim() || selectedTags.join(' ')
          response = await UserAppsService.searchUserApps({ 
            query: searchQuery,
            page, 
            per_page: PER_PAGE
          })
        } else {
          response = await UserAppsService.getPublicApps({ 
            page, 
            per_page: PER_PAGE
          })
        }
        
        if (response.items) {
          const apps = response.items.map(convertUserAppToApp)
          
          if (isLoadMore) {
            setCommunityApps(prev => [...prev, ...apps])
          } else {
            setCommunityApps(apps)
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

  // 点击应用 - 与电脑端逻辑保持一致
  const handleAppClick = (app: App) => {
    // 确定应用类型
    const appType = app.mode === 'userchat' ? 'user' : 'local'
    // 清除会话ID，开始新对话
    setConvIdToSession(app.id, appType, '')
    router.push(`/v2/${app.mode}/${app.id}?re=1`)
  }

  const toggleTempTag = (tag: string) => {
    setTempSelectedTags(prev =>
      prev.includes(tag) 
        ? prev.filter(t => t !== tag) 
        : [...prev, tag]
    )
  }

  const handleOpenFilterDrawer = () => {
    setTempSelectedTags([...selectedTags])
    setFilterDrawerVisible(true)
  }

  const handleConfirmFilter = () => {
    setSelectedTags([...tempSelectedTags])
    setFilterDrawerVisible(false)
    
    if (!searchTerm && tempSelectedTags.length === 0) {
      loadInitialData()
    } else {
      performSearch(searchTerm, 1, false)
    }
  }

  const handleCancelFilter = () => {
    setTempSelectedTags([...selectedTags])
    setFilterDrawerVisible(false)
  }

  const getCurrentApps = () => {
    if (activeSource === 'official') {
      return officialApps
    } else {
      return communityApps
    }
  }

  const getCurrentTags = () => {
    return activeSource === 'official' ? officialTags : communityTags
  }

  if (loading && getCurrentApps().length === 0) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">加载中...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="flex flex-col h-screen bg-background">
      {/* Mobile Header */}
      <div className="sticky top-0 z-10 bg-background p-2 flex items-center">
        <Button 
          variant="iconOnly" 
          size="sm"
          onClick={() => router.back()}
          className="mr-3 p-2"
        >
          <ArrowLeft className="h-4 w-4" />
        </Button>
        <h1 className="text-lg font-semibold text-foreground flex-1 text-center mr-11">
          📢应用中心
        </h1>
      </div>

      {/* Source Toggle */}
      <div className="sticky top-0 z-10 bg-background p-2 px-4 w-full">
        <div className="flex items-center gap-2">
          {/* 来源切换按钮 */}
          <div className="flex space-x-1 flex-shrink-0">
            <Button size="sm" variant={activeSource === 'official' ? 'default' : 'outline'} onClick={() => { setActiveSource('official'); setSearchTerm(''); setSelectedTags([]) }} className="px-2 text-xs">官方</Button>
            <Button size="sm" variant={activeSource === 'community' ? 'default' : 'outline'} onClick={() => { setActiveSource('community'); setSearchTerm(''); setSelectedTags([]) }} className="px-2 text-xs">社区</Button>
          </div>
          {/* 搜索和筛选区域 */}
          <div className="flex gap-1 flex-1 min-w-0">
            <div className="relative flex-1 min-w-0">
              <Search className="absolute left-2 top-1/2 transform -translate-y-1/2 text-muted-foreground h-3 w-3" />
              <Input placeholder={`搜索${activeSource === 'official' ? '官方' : '社区'}智能体...`} value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} className="pl-7 h-8 text-xs" />
            </div>
            <Button variant={selectedTags.length > 0 ? 'default' : 'outline'} size="sm" onClick={handleOpenFilterDrawer} className="px-2 flex-shrink-0 h-8"><Filter className="h-3 w-3" /></Button>
          </div>
        </div>
      </div>

      {/* Filter Tags Display */}
      {selectedTags.length > 0 && (
        <div className="sticky z-10 px-4 py-3 bg-background border-b">
          <div className="flex flex-wrap gap-2 items-center">
            <span className="text-sm text-muted-foreground">已选择:</span>
            {selectedTags.map(tag => (
              <Badge
                key={tag}
                variant="secondary"
                className="cursor-pointer"
                onClick={() => {
                  const newTags = selectedTags.filter(t => t !== tag)
                  setSelectedTags(newTags)
                  if (!searchTerm && newTags.length === 0) {
                    loadInitialData()
                  } else {
                    performSearch(searchTerm, 1, false)
                  }
                }}
              >
                {tag}
                <X className="h-3 w-3 ml-1" />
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
              className="text-muted-foreground h-auto p-0"
            >
              清除全部
            </Button>
          </div>
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 overflow-y-auto scrollbar-none">
        <div className="px-3 py-2 h-full">
          {getCurrentApps().length > 0 ? (
            <div ref={scrollRef}>
              <MobileAppGallery
                apps={getCurrentApps()}
                onappClick={handleAppClick}
              />
              {loadingMore && (
                <div className="flex justify-center py-4">
                  <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-primary"></div>
                </div>
              )}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center h-full min-h-[300px]">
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
      </div>

      {/* Filter Sheet */}
      <Sheet 
        open={filterDrawerVisible} 
        onOpenChange={handleCancelFilter}
      >
        <SheetContent side="right" className="w-[85vw] p-0">
          <SheetHeader className="p-4 border-b">
            <SheetTitle>筛选{activeSource === 'official' ? '官方' : '社区'}智能体</SheetTitle>
          </SheetHeader>
          
          <div className="p-4 pb-20">
            <div className="mb-4">
              <div className="text-sm text-muted-foreground mb-3">选择标签</div>
              <div className="flex flex-wrap gap-2">
                {getCurrentTags().map(tag => (
                  <Button
                    key={tag}
                    size="sm"
                    variant={tempSelectedTags.includes(tag) ? 'default' : 'outline'}
                    onClick={() => toggleTempTag(tag)}
                    className="transition-all"
                  >
                    {tag}
                  </Button>
                ))}
              </div>
            </div>
          </div>
          
          <div className="absolute bottom-0 left-0 right-0 p-4 border-t bg-background">
            <div className="flex gap-2 mb-2">
              <Button 
                className="flex-1"
                onClick={handleConfirmFilter}
              >
                确定 ({tempSelectedTags.length})
              </Button>
            </div>
            <div className="flex gap-2">
              <Button 
                variant="outline"
                className="flex-1"
                onClick={() => setTempSelectedTags([])}
              >
                清除所有
              </Button>
              <Button 
                variant="outline"
                className="flex-1"
                onClick={handleCancelFilter}
              >
                取消
              </Button>
            </div>
          </div>
        </SheetContent>
      </Sheet>
    </div>
  )
}