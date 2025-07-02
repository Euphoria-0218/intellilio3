"use client"
import ChatInput from "../components/chat-input"
import { SuggestionappGallery } from "../components/base/suggestion-app-gallery"
import {  SimpleApp } from "@/models/apps"
import { useApps } from "@/context/apps"
import { useChatInput } from "@/context/chatinput"
import { useRouter } from "next/navigation"
import { defaultAcceptedFileTypes } from "@/models/filestype"
import { useEffect, useState } from "react"
import { getRecommendedApps } from "@/service/apps/apps"
import { motion, AnimatePresence } from "framer-motion"
import { showError } from "@/utils/toast"
import { setConvIdToSession } from "@/utils/convs"

export default function Home() {
  const { loading: defaultAppLoading, defaultapp } = useApps()
  const [apps, setApps] = useState<SimpleApp[]>([])
  const [appsLoading, setAppsLoading] = useState(false)
  const [appsLoaded, setAppsLoaded] = useState(false)
  
  const { 
        setIsSend
      } =useChatInput()



    
  const router = useRouter();
  const handleSendMessage = () => {
    if (defaultapp){
      setConvIdToSession(defaultapp.id, 'local', null)
      setIsSend(true)
      router.push( `/home/${defaultapp.mode}/${defaultapp.id}?re=1`)
    } else {
      showError('默认应用未加载，请稍后重试')
    }
  }

  const handleAppClick = (app: SimpleApp) => {
    const appType = app.mode === 'userchat' ? 'user' : 'local'
    if (app.id && app.mode && appType) {
    setConvIdToSession(app.id, appType, null)
    router.push(`/home/${app.mode}/${app.id}?re=1`)
    }
  }

  // 获取推荐应用
  const fetchRecommendedApps = async () => {
    setAppsLoading(true)
    try {
      const response = await getRecommendedApps()
      if (response.data) {
        setApps(response.data)
        setAppsLoaded(true)
      } else {
        showError('获取推荐应用失败，请稍后重试')
      }
    } catch {
      showError('获取推荐应用失败，请检查网络连接')
    } finally {
      setAppsLoading(false)
    }
  }

  useEffect(() => {
    // 只在数据未加载时才请求
    if (!appsLoaded && apps.length === 0) {
      fetchRecommendedApps()
    }
  }, [appsLoaded, apps.length])

  // 简化的动画变体
  const fadeInUp = {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.5, ease: "easeOut" }
    }
  }

  return (
    <motion.div 
      className="min-h-screen bg-app-dark py-12 px-4 flex flex-col items-center justify-center"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.6 }}
    >
      {/* Logo 区域 */}
      <motion.div 
        className="mb-16 flex-col align-middle"
        variants={fadeInUp}
        initial="hidden"
        animate="visible"
      >
        <motion.h1
          className="text-7xl font-black text-transparent bg-clip-text bg-gradient-to-r from-blue-400 via-fuchsia-500 to-purple-700 select-none tracking-tight"
          style={{
            fontFamily: "'Montserrat', 'Futura', 'Segoe UI', 'Arial Rounded MT Bold', 'Arial', sans-serif",
            letterSpacing: '-0.04em',
          }}
          whileHover={{ scale: 1.06, rotate: 1 }}
          transition={{ duration: 0.18 }}
        >
          智源南狮
        </motion.h1>
      </motion.div>

      {/* 聊天输入区域 */}
      <motion.div 
        className="w-full mb-6 flex flex-col items-center"
        variants={fadeInUp}
        initial="hidden"
        animate="visible"
        transition={{ delay: 0.1 }}
      >
        {defaultAppLoading ? (
          <motion.div
            className="flex items-center justify-center py-8"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
          >
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
              className="w-6 h-6 border-2 border-primary border-t-transparent rounded-full"
            />
            <span className="ml-3 text-muted-foreground">初始化中...</span>
          </motion.div>
        ) : (
          <ChatInput 
            className="w-[50vw]" 
            appId={defaultapp?.id || 'temp'}
            appType={defaultapp?.type || ''}
            onSend={handleSendMessage}
            showDeepThinking={defaultapp?.extraInfo?.deepthinking}
            showWebSearch={defaultapp?.extraInfo?.websearch}
            acceptedFileTypes={defaultapp?.extraInfo?.upload_accepted_types || defaultAcceptedFileTypes}
            maxFileSizeMB={defaultapp?.extraInfo?.upload_max_size || 10}
            maxFiles={defaultapp?.extraInfo?.upload_max_flies || 5}
            disableFileUpload={defaultapp?.extraInfo?.upload_enabled === false}
          />
        )}
      </motion.div>

      {/* 应用画廊区域 */}
      <motion.div 
        className="flex flex-wrap justify-center gap-3 w-4/5"
        variants={fadeInUp}
        initial="hidden"
        animate="visible"
        transition={{ delay: 0.2 }}
      >
        <AnimatePresence mode="wait">
          {appsLoading ? (
            <motion.div
              key="loading"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex items-center justify-center py-12"
            >
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                className="w-6 h-6 border-2 border-primary border-t-transparent rounded-full"
              />
              <span className="ml-3 text-muted-foreground">加载中...</span>
            </motion.div>
          ) : (
            !appsLoading && apps.length > 0 && (
              <motion.div
                key="apps"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.4 }}
                className="w-full"
              >
                <SuggestionappGallery apps={apps} onappClick={handleAppClick} />
              </motion.div>
            )
          )}
        </AnimatePresence>
      </motion.div>
    </motion.div>
  )
}