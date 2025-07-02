'use client'

import { useState, useEffect } from 'react'
import { Card } from '@/app/components/ui/card'
import { toast } from 'react-hot-toast'
import { motion, useScroll, useTransform } from 'motion/react'
import Link from 'next/link'
import LogoSite from '@/app/components/base/logo/logo-site'
import '@ant-design/v5-patch-for-react-19'

// 简约自定义按钮组件
const CustomButton = ({ 
  children, 
  onClick, 
  variant = 'primary', 
  size = 'md', 
  className = '',
  ...props 
}: {
  children: React.ReactNode
  onClick?: () => void
  variant?: 'primary' | 'secondary' | 'outline'
  size?: 'sm' | 'md' | 'lg'
  className?: string
  [key: string]: any
}) => {
  const baseClasses = "relative inline-flex items-center justify-center font-medium rounded-lg transition-all duration-200 cursor-pointer select-none"
  
  const variants = {
    primary: "bg-gray-900 hover:bg-gray-800 text-white",
    secondary: "bg-gray-800 hover:bg-gray-700 text-white",
    outline: "border border-gray-300 text-gray-700 hover:bg-gray-100 dark:border-gray-600 dark:text-gray-300 dark:hover:bg-gray-800"
  }
  
  const sizes = {
    sm: "px-4 py-2 text-sm",
    md: "px-6 py-2.5 text-base", 
    lg: "px-8 py-3 text-lg"
  }

  return (
    <motion.button
      className={`${baseClasses} ${variants[variant]} ${sizes[size]} ${className}`}
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
      onClick={onClick}
      {...props}
    >
      {children}
    </motion.button>
  )
}


// 浮动AI图标组件
const FloatingIcons = () => {
  const icons = ['🤖', '🧠', '⚡', '🔬', '📊', '🎯', '💡', '🚀']
  
  return (
    <div className="fixed inset-0 pointer-events-none overflow-hidden">
      {icons.map((icon, index) => (
        <motion.div
          key={index}
          className="absolute text-2xl opacity-20 dark:opacity-30"
          style={{
            left: `${Math.random() * 100}%`,
            top: `${Math.random() * 100}%`,
          }}
          animate={{
            y: [0, -30, 0],
            x: [0, Math.random() * 20 - 10, 0],
            rotate: [0, 360],
            scale: [1, 1.2, 1]
          }}
          transition={{
            duration: Math.random() * 10 + 10,
            repeat: Infinity,
            ease: 'easeInOut',
            delay: index * 2
          }}
        >
          {icon}
        </motion.div>
      ))}
    </div>
  )
}

// 打字机效果组件
const TypewriterEffect = ({ text, speed = 100 }: { text: string, speed?: number }) => {
  const [displayText, setDisplayText] = useState('')
  const [currentIndex, setCurrentIndex] = useState(0)

  useEffect(() => {
    if (currentIndex < text.length) {
      const timer = setTimeout(() => {
        setDisplayText(prev => prev + text[currentIndex])
        setCurrentIndex(prev => prev + 1)
      }, speed)
      return () => clearTimeout(timer)
    }
  }, [currentIndex, text, speed])

  return (
    <span>
      {displayText}
      <motion.span
        animate={{ opacity: [1, 0] }}
        transition={{ duration: 0.8, repeat: Infinity }}
        className="inline-block w-0.5 h-6 bg-gray-400 ml-1"
      />
    </span>
  )
}

const ZhiYuanNanshiPlatform = () => {
  const [showTypewriter, setShowTypewriter] = useState(false)
  const { scrollY } = useScroll()
  const backgroundY = useTransform(scrollY, [0, 1000], [0, -100])

  useEffect(() => {
    const timer = setTimeout(() => {
      setShowTypewriter(true)
    }, 1000)
    return () => clearTimeout(timer)
  }, [])

  // 复制邮箱功能
  const copyEmail = async () => {
    const email = 'ykongco@qq.com'
    try {
      await navigator.clipboard.writeText(email)
      toast.success('邮箱地址已复制到剪贴板！')
    } catch {
      toast.error('复制失败，请手动复制：ykongco@qq.com')
    }
  }

  const features = [
    {
      title: '实时政策获取',
      description: '自动抓取南师大最新政策文件和规章制度，确保信息时效性',
      icon: '📋',
    },
    {
      title: '教育资源整合',
      description: '提供中小学、大学教育资源的统一获取接口，涵盖课程、教材、学术资料',
      icon: '📚',
    },
    {
      title: '通知推送服务',
      description: '及时推送学校重要通知、公告和新闻动态',
      icon: '📢',
    },
    {
      title: 'MCP协议支持',
      description: '基于Model Context Protocol，提供标准化的数据接口',
      icon: '🔗',
    },
  ]

  const stats = [
    { label: '政策文档数量', value: '5,000+', icon: '📄' },
    { label: '教育资源库', value: '10,00+', icon: '📚' },
    { label: 'MCP服务可用性', value: '99.9%', icon: '🔒' },
    { label: '数据同步延迟', value: '<5min', icon: '⚡' },
  ]

  // 简化动画变体
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        delayChildren: 0.2,
        staggerChildren: 0.1,
      },
    },
  }

  const itemVariants = {
    hidden: { y: 20, opacity: 0 },
    visible: {
      y: 0,
      opacity: 1,
      transition: {
        duration: 0.6,
        ease: 'easeOut',
      },
    },
  }

  return (
    <div className="min-h-screen bg-white dark:bg-gray-900 transition-colors duration-200 relative overflow-hidden" style={{
      scrollbarWidth: 'none', /* Firefox */
      msOverflowStyle: 'none', /* IE and Edge */
    }}>
      <style jsx global>{`
        /* 隐藏滚动条但保持滚动功能 */
        ::-webkit-scrollbar {
          display: none; /* Chrome, Safari, Opera */
        }
      `}</style>
      {/* AI主题交互效果 */}
      <FloatingIcons />
      
      {/* 简约背景 */}
      <motion.div 
        className="fixed inset-0 -z-10 "
        style={{ y: backgroundY }}
      >
        <div className="absolute inset-0 bg-gradient-to-b from-gray-50 to-white dark:from-gray-900 dark:to-gray-800" />
        
        {/* 简约网格背景 */}
        <div className="absolute inset-0 opacity-[0.02] dark:opacity-[0.05]">
          <div className="absolute inset-0" style={{
            backgroundImage: 'radial-gradient(circle at 1px 1px, rgba(0,0,0,0.5) 1px, transparent 0)',
            backgroundSize: '32px 32px'
          }} />
        </div>

        {/* 简化的神经网络连线效果 */}
        <svg className="absolute inset-0 w-full h-full opacity-3 dark:opacity-5">
          <defs>
            <pattern id="neural-network" x="0" y="0" width="200" height="200" patternUnits="userSpaceOnUse">
              <circle cx="50" cy="50" r="2" fill="currentColor" opacity="0.5" />
              <circle cx="150" cy="150" r="2" fill="currentColor" opacity="0.5" />
              <line x1="50" y1="50" x2="150" y2="150" stroke="currentColor" strokeWidth="0.5" opacity="0.3" />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#neural-network)" />
        </svg>
      </motion.div>

      {/* 主要内容 */}
      <div className="relative">
        {/* 现代简约导航栏 */}
        <motion.nav 
          className="fixed top-0 left-0 right-0 z-50 bg-white/90 dark:bg-gray-900/90 backdrop-blur-xl border-b border-gray-200/30 dark:border-gray-700/30"
          initial={{ y: -60, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.6, ease: "easeOut" }}
        >
          <div className="max-w-7xl mx-auto px-6 sm:px-8 lg:px-12">
            <div className="flex justify-between items-center h-16">
              {/* Logo区域 */}
              <motion.div 
                className="flex items-center space-x-3"
                whileHover={{ scale: 1.01 }}
                transition={{ duration: 0.2 }}
              >
                <LogoSite theme="light" className="h-8 w-auto dark:hidden" />
                <LogoSite theme="dark" className="h-8 w-auto hidden dark:block" />
              </motion.div>
              
              {/* 导航菜单 */}
              <div className="hidden md:flex items-center space-x-8">
                {[
                  { name: '服务特色', href: '#features' },
                  { name: '数据统计', href: '#stats' },
                  { name: '联系我们', href: '#contact' }
                ].map((item, index) => (
                  <motion.div key={item.name}
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.3 + index * 0.1, duration: 0.4 }}
                  >
                    <Link 
                      href={item.href}
                      className="text-sm font-medium text-gray-600 hover:text-gray-900 dark:text-gray-300 dark:hover:text-white transition-colors duration-200 relative group"
                    >
                      {item.name}
                      {/* 简约下划线 */}
                      <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-gray-900 dark:bg-white transition-all duration-300 group-hover:w-full"></span>
                    </Link>
                  </motion.div>
                ))}
                
                {/* CTA按钮 */}
                <motion.div
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: 0.6, duration: 0.4 }}
                  className="ml-4"
                >
                  <CustomButton
                    onClick={copyEmail}
                    size="sm"
                    className="bg-gray-900 hover:bg-gray-800 dark:bg-white dark:hover:bg-gray-100 text-white dark:text-gray-900 border-0 transition-colors duration-200"
                  >
                    获取API
                  </CustomButton>
                </motion.div>
              </div>

              {/* 移动端菜单按钮 */}
              <div className="md:hidden">
                <motion.button
                  className="p-2 text-gray-600 hover:text-gray-900 dark:text-gray-300 dark:hover:text-white transition-colors"
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                  </svg>
                </motion.button>
              </div>
            </div>
          </div>
        </motion.nav>

        {/* Hero Section */}
        <motion.section 
          className="min-h-screen flex items-center justify-center px-4 pt-16"
          variants={containerVariants}
          initial="hidden"
          animate="visible"
        >
          <div className="text-center max-w-4xl mx-auto">
            <motion.h1
              variants={itemVariants}
              className="text-5xl md:text-6xl font-bold mb-8 text-gray-900 dark:text-white leading-tight"
            >
              <span className="text-3xl md:text-4xl text-gray-600 dark:text-gray-400 font-medium block mb-4">
                智源南狮 MCP 服务开放平台
              </span>
            </motion.h1>

            <motion.div
              variants={itemVariants}
              className="text-lg md:text-xl text-gray-600 dark:text-gray-300 mb-12 max-w-2xl mx-auto leading-relaxed min-h-[3rem]"
            >
              {showTypewriter ? (
                <TypewriterEffect 
                  text="实时获取南师大相关政策和通知信息，同时支持中小学、大学教育资源的获取" 
                  speed={50}
                />
              ) : (
                <div className="opacity-0">placeholder</div>
              )}
            </motion.div>

            <motion.div 
              variants={itemVariants} 
              className="flex justify-center"
            >
              <CustomButton
                onClick={copyEmail}
                size="lg"
                className="relative overflow-hidden group"
              >
                <motion.span
                  animate={{ rotate: [0, 360] }}
                  transition={{ duration: 20, repeat: Infinity, ease: 'linear' }}
                  className="inline-block mr-2"
                >
                  🔑
                </motion.span>
                申请 API KEY
                
                {/* 按钮内部光效 */}
                <motion.div
                  className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent -translate-x-full"
                  animate={{ x: ['200%'] }}
                  transition={{ duration: 3, repeat: Infinity, repeatDelay: 2 }}
                />
              </CustomButton>
            </motion.div>
          </div>
        </motion.section>

        {/* Stats Section */}
        <motion.section 
          id="stats" 
          className="py-20 px-4 bg-gray-50 dark:bg-gray-800/50"
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.6 }}
        >
          <div className="max-w-6xl mx-auto">
            <motion.div 
              className="grid grid-cols-2 md:grid-cols-4 gap-8"
              variants={containerVariants}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
            >
              {stats.map((stat) => (
                <motion.div
                  key={stat.label}
                  variants={itemVariants}
                  className="text-center group"
                  whileHover={{ y: -2 }}
                  transition={{ duration: 0.2 }}
                >
                  <div className="text-2xl mb-2">
                    {stat.icon}
                  </div>
                  <div className="text-2xl md:text-3xl font-bold text-gray-900 dark:text-white mb-1">
                    {stat.value}
                  </div>
                  <div className="text-gray-600 dark:text-gray-400 text-sm group-hover:text-gray-800 dark:group-hover:text-gray-200 transition-colors">
                    {stat.label}
                  </div>
                </motion.div>
              ))}
            </motion.div>
          </div>
        </motion.section>

        {/* Features Section */}
        <motion.section 
          id="features" 
          className="py-20 px-4"
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.6 }}
        >
          <div className="max-w-6xl mx-auto">
            <motion.div
              className="text-center mb-16"
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
            >
              <h2 className="text-3xl md:text-4xl font-bold mb-4 text-gray-900 dark:text-white">
                MCP服务特色
              </h2>
              <p className="text-lg text-gray-600 dark:text-gray-300 max-w-2xl mx-auto">
                基于标准化协议，提供南师大校园信息与全面教育资源的实时获取服务
              </p>
            </motion.div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {features.map((feature, index) => (
                <motion.div
                  key={feature.title}
                  className="transition-all duration-200"
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ 
                    duration: 0.4, 
                    delay: index * 0.05
                  }}
                  whileHover={{ y: -2 }}
                >
                  <Card className="p-6 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg h-full hover:shadow-md transition-all duration-200">
                    <div className="w-12 h-12 bg-gray-100 dark:bg-gray-700 rounded-lg flex items-center justify-center text-xl mb-4">
                      {feature.icon}
                    </div>
                    <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-3">
                      {feature.title}
                    </h3>
                    <p className="text-gray-600 dark:text-gray-300 text-sm leading-relaxed">
                      {feature.description}
                    </p>
                  </Card>
                </motion.div>
              ))}
            </div>
          </div>
        </motion.section>

        {/* Contact Section */}
        <motion.section 
          id="contact" 
          className="py-20 px-4 bg-gray-50 dark:bg-gray-800/50"
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.6 }}
        >
          <div className="max-w-4xl mx-auto text-center">
            <motion.div
              className="bg-white dark:bg-gray-800 rounded-2xl p-12 border border-gray-200 dark:border-gray-700 shadow-lg relative overflow-hidden"
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.4 }}
              whileHover={{ y: -2 }}
            >
              {/* 简化的背景装饰 */}
              <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-blue-100 to-purple-100 dark:from-blue-900/20 dark:to-purple-900/20 rounded-full -translate-y-16 translate-x-16 opacity-30" />

              <h2 className="text-3xl md:text-4xl font-bold mb-6 text-gray-900 dark:text-white">
                开启MCP服务之旅
              </h2>
              <p className="text-lg text-gray-600 dark:text-gray-300 mb-8 max-w-2xl mx-auto leading-relaxed">
                联系我们获取API KEY，开始接入南师大校园信息与教育资源服务
                <br />
                <span className="text-gray-800 dark:text-gray-200 font-medium">实时获取政策通知与教育资源，助力教育应用开发</span>
              </p>
              
              <div className="flex flex-col sm:flex-row gap-4 justify-center items-center mb-8">
                <CustomButton
                  onClick={copyEmail}
                  variant="secondary"
                  size="lg"
                  className="group"
                >
                  <span className="mr-2">📧</span>
                  <span>复制联系邮箱</span>
                </CustomButton>
                
                <div className="text-gray-500 dark:text-gray-400 text-sm font-mono bg-gray-100 dark:bg-gray-700 px-4 py-2 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors duration-200">
                  ykongco@qq.com
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-sm text-gray-600 dark:text-gray-400">
                {[
                  { icon: '🏫', text: '南京师范大学' },
                  { icon: '🚀', text: 'DreamVoy 团队' },
                  { icon: '🤖', text: 'MCP 服务' }
                ].map((item) => (
                  <motion.div 
                    key={item.text}
                    className="flex items-center justify-center space-x-2"
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: 0.3, duration: 0.4 }}
                    whileHover={{ scale: 1.05 }}
                  >
                    <motion.span
                      animate={{ rotate: [0, 10, -10, 0] }}
                      transition={{ duration: 4, repeat: Infinity }}
                    >
                      {item.icon}
                    </motion.span>
                    <span>{item.text}</span>
                  </motion.div>
                ))}
              </div>
            </motion.div>
          </div>
        </motion.section>

        {/* Footer */}
        <motion.footer 
          className="py-12 px-4 border-t border-gray-200 dark:border-gray-700"
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
        >
          <div className="max-w-6xl mx-auto text-center">
            <motion.div className="mb-6">
              <div className="flex items-center justify-center space-x-3 mb-4">
                <LogoSite theme="light" className="h-6 w-auto dark:hidden" />
                <LogoSite theme="dark" className="h-6 w-auto hidden dark:block" />
                <span className="text-gray-900 dark:text-white font-medium text-lg">
                  智源南狮开放平台
                </span>
              </div>
            </motion.div>
            
            <p className="text-gray-600 dark:text-gray-400 text-sm leading-relaxed mb-2">
              © 2025 智源南狮开放平台 | 基于汇育SageFuse平台服务
            </p>
          </div>
        </motion.footer>
      </div>
    </div>
  )
}

export default ZhiYuanNanshiPlatform 