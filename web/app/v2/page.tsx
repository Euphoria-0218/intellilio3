'use client'
import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { App, SimpleApp } from '@/models/apps';
import { getDefaultApp, getRecommendedApps, getAllApps } from '@/service/apps/apps';
import { setConvIdToSession } from '@/utils/convs';
import { Button } from '@/app/components/ui/button';
import { 
  Grid3X3, 
  MessageSquare, 
  History,
  Settings,
  Loader2,
  Sparkles
} from 'lucide-react';

import toast from 'react-hot-toast';
import { AppIcon } from '@/app/components/base/app-icon';
import { motion, AnimatePresence } from 'framer-motion';

// 移动端应用卡片组件
const MobileAppCard: React.FC<{
  app: SimpleApp;
  onClick: (app: SimpleApp) => void;
  className?: string;
}> = ({ app, onClick, className = '' }) => {
  return (
    <div 
      onClick={() => onClick?.(app)}
      className={`group relative rounded-lg bg-card p-3 cursor-pointer transition-all duration-200
                border border-border hover:border-primary/30
                shadow-xs hover:shadow-sm h-full flex flex-col ${className}`}
    >
      <div className="flex items-start gap-3">
        <AppIcon 
          icon={app.icon} 
          name={app.name} 
          size="md"
          className="group-hover:ring-2 group-hover:ring-primary/20"
        />
        <div className="flex-1 min-w-0">
          <h3 className="text-sm font-medium text-foreground truncate">{app.name}</h3>
          <p className="text-xs text-muted-foreground mt-0.5 line-clamp-2">
            {app.description}
          </p>
          {app.tags && app.tags.length > 0 && (
            <div className="mt-2 flex flex-wrap gap-1">
              {app.tags.slice(0, 2).map((tag) => (
                <span 
                  key={tag} 
                  className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-primary/10 text-primary"
                >
                  {tag}
                </span>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default function MobileHomePage() {
    const router = useRouter();
    const [defaultapp, setDefaultApp] = useState<App | null>(null);
    const [apps, setApps] = useState<SimpleApp[]>([]);
    const [appsLoading, setAppsLoading] = useState(false);
    const [defaultAppLoading, setDefaultAppLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    // 获取默认应用
    const fetchDefaultApp = async () => {
        try {
            setDefaultAppLoading(true);
            setError(null);
            const response = await getDefaultApp();
            if (response.status === 'success' && response.data) {
                setDefaultApp(response.data);
            }
        } catch {
            setError('获取默认应用失败');
        } finally {
            setDefaultAppLoading(false);
        }
    }

    // 获取推荐应用
    const fetchRecommendedApps = useCallback(async () => {
        try {
            setAppsLoading(true);
            setError(null);
            // 先尝试获取推荐应用
            try {
                const response = await getRecommendedApps();
                if (response.status === 'success' && response.data && response.data.length > 0) {
                    setApps(response.data);
                    return;
                }
            } catch {
                // 静默处理推荐应用获取失败
            }

            // 如果推荐应用获取失败或为空，获取所有应用
            const allAppsResponse = await getAllApps(1, 10);
            if (allAppsResponse.code === 200 && allAppsResponse.data?.items) {
                setApps(allAppsResponse.data.items);
            } else {
                throw new Error('获取应用列表失败');
            }
        } catch {
            setError('获取应用失败');
        } finally {
            setAppsLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchDefaultApp();
        fetchRecommendedApps();
    }, [fetchRecommendedApps]);

    // 开始对话 - 与电脑端逻辑保持一致
    const startConversation = () => {
        if (defaultapp) {
            // 清除会话ID，开始新对话
            setConvIdToSession(defaultapp.id, 'local', '');
            router.push(`/v2/${defaultapp.mode}/${defaultapp.id}?re=1`);
        } else {
            toast.error('默认应用未加载，请稍后重试');
        }
    };

    // 点击应用 - 与电脑端逻辑保持一致
    const handleAppClick = (app: SimpleApp) => {
        try {
            // 确定应用类型
            const appType = app.mode === 'userchat' ? 'user' : 'local';
            // 清除会话ID，开始新对话
            setConvIdToSession(app.id, appType, '');
            router.push(`/v2/${app.mode}/${app.id}?re=1`);
        } catch {
            toast.error('跳转失败，请重试');
        }
    };

    const navigateToApps = () => {
        router.push('/v2/apps');
    };

    const navigateToHistory = () => {
        router.push('/v2/history');
    };

    const navigateToSettings = () => {
        router.push('/v2/setting');
    };

    // 动画变体
    const containerVariants = {
        hidden: { opacity: 0 },
        visible: {
            opacity: 1,
            transition: {
                staggerChildren: 0.1
            }
        }
    };

    const itemVariants = {
        hidden: { opacity: 0, y: 20 },
        visible: { 
            opacity: 1, 
            y: 0,
            transition: {
                duration: 0.3
            }
        }
    };

    return (
        <div className="h-screen flex flex-col bg-gradient-to-br from-background via-background/95 to-accent/20 overflow-hidden">
            {/* Header - 固定在顶部 */}
            <motion.header 
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4 }}
                className="flex-shrink-0 bg-card/80 backdrop-blur-md shadow-sm border-b border-border/50"
            >
                <div className="flex items-center justify-between h-12 px-4">
                    <motion.img 
                        initial={{ scale: 0.8, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        transition={{ duration: 0.4, delay: 0.1 }}
                        src="/logo/logo-site-dark.png" 
                        alt="logo" 
                        className="w-auto h-6" 
                    />
                    <div className="flex items-center space-x-2">
                        <Button 
                            variant="iconOnly" 
                            size="sm"
                            onClick={navigateToHistory}
                            className="text-muted-foreground hover:text-foreground p-2 transition-colors"
                        >
                            <History className="size-4" />
                        </Button>
                        <Button 
                            variant="iconOnly" 
                            size="sm"
                            onClick={navigateToSettings}
                            className="text-muted-foreground hover:text-foreground p-2 transition-colors"
                        >
                            <Settings className="size-4" />
                        </Button>
                    </div>
                </div>
            </motion.header>

            {/* Main Content - 使用 flex 布局管理剩余空间 */}
            <main className="flex-1 flex flex-col min-h-0">
                {/* Welcome Section - 固定区域 */}
                <motion.section 
                    initial={{ opacity: 0, y: 30 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5, delay: 0.2 }}
                    className="flex-shrink-0 py-6 px-4"
                >
                    <div className="text-center">
                        <div className="mb-4">
                            {/* 渐变文字标题 */}
                            <h1 className="text-3xl font-bold mb-3 bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 dark:from-blue-400 dark:via-purple-400 dark:to-pink-400 bg-clip-text text-transparent leading-tight">
                                智源南狮
                            </h1>
                            <p className="text-sm text-muted-foreground max-w-xs mx-auto leading-relaxed">
                                会思考，能联网，更智能，更懂你<br />连接未来，服务南师师生
                            </p>
                        </div>

                        {/* Quick Action Buttons */}
                        <motion.div 
                            variants={containerVariants}
                            initial="hidden"
                            animate="visible"
                            className="space-y-3 max-w-xs mx-auto"
                        >
                            {defaultAppLoading ? (
                                <motion.div 
                                    variants={itemVariants}
                                    className="text-center py-4"
                                >
                                    <Loader2 className="size-4 animate-spin inline mr-2" />
                                    <span className="text-muted-foreground">初始化中...</span>
                                </motion.div>
                            ) : (
                                <>
                                    <motion.div variants={itemVariants}>
                                        <Button
                                            size="lg"
                                            onClick={startConversation}
                                            className="h-10 rounded-lg font-medium w-full bg-gradient-to-r from-primary to-primary/80 hover:from-primary/90 hover:to-primary/70 transition-all duration-200 shadow-sm hover:shadow-md"
                                        >
                                            <MessageSquare className="size-4 mr-2" />
                                            开启对话
                                        </Button>
                                    </motion.div>
                                    <motion.div variants={itemVariants}>
                                        <Button
                                            variant="outline"
                                            size="lg"
                                            onClick={navigateToApps}
                                            className="h-10 rounded-lg font-medium w-full hover:bg-secondary/80 transition-colors duration-200"
                                        >
                                            <Grid3X3 className="size-4 mr-2" />
                                            应用广场
                                        </Button>
                                    </motion.div>
                                </>
                            )}
                        </motion.div>
                    </div>
                </motion.section>

                {/* Recommended Apps Section - 使用剩余空间，内部滚动 */}
                <motion.section 
                    initial={{ opacity: 0, y: 30 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5, delay: 0.4 }}
                    className="flex-1 flex flex-col px-4 pb-4 min-h-0"
                >
                    {/* 标题栏 - 固定 */}
                    <div className="flex items-center justify-between mb-4 flex-shrink-0">
                        <div className="flex items-center gap-2">
                            <Sparkles className="size-5 text-primary" />
                            <h3 className="text-lg font-semibold text-foreground">推荐应用</h3>
                        </div>
                        <Button 
                            variant="ghost" 
                            size="sm"
                            onClick={navigateToApps}
                            className="text-primary hover:text-primary/80 hover:bg-primary/10 transition-colors duration-200"
                        >
                            查看更多
                        </Button>
                    </div>

                    {/* 应用内容区域 - 可滚动 */}
                    <div className="flex-1 min-h-0 overflow-y-auto scrollbar-none">
                        <AnimatePresence mode="wait">
                            {appsLoading ? (
                                <motion.div 
                                    key="loading"
                                    initial={{ opacity: 0 }}
                                    animate={{ opacity: 1 }}
                                    exit={{ opacity: 0 }}
                                    className="flex items-center justify-center h-full"
                                >
                                    <div className="text-center">
                                        <Loader2 className="size-6 animate-spin inline mr-3 text-primary" />
                                        <span className="text-muted-foreground">加载中...</span>
                                    </div>
                                </motion.div>
                            ) : error ? (
                                <motion.div 
                                    key="error"
                                    initial={{ opacity: 0 }}
                                    animate={{ opacity: 1 }}
                                    exit={{ opacity: 0 }}
                                    className="flex items-center justify-center h-full"
                                >
                                    <div className="text-center">
                                        <div className="w-16 h-16 rounded-full bg-destructive/10 mx-auto mb-4 flex items-center justify-center">
                                            <Grid3X3 className="size-8 text-destructive" />
                                        </div>
                                        <p className="text-muted-foreground">{error}</p>
                                    </div>
                                </motion.div>
                            ) : apps.length > 0 ? (
                                <motion.div
                                    key="apps"
                                    variants={containerVariants}
                                    initial="hidden"
                                    animate="visible"
                                    className="pb-4"
                                >
                                    <div className="space-y-3">
                                        {apps.slice(0, 5).map((app, index) => (
                                            <motion.div
                                                key={app.id}
                                                variants={itemVariants}
                                                custom={index}
                                            >
                                                <MobileAppCard
                                                    app={app}
                                                    onClick={handleAppClick}
                                                    className="hover:scale-[1.02] transition-transform duration-200"
                                                />
                                            </motion.div>
                                        ))}
                                        <div className="flex items-center justify-center">
                                            <Button         
                                                variant="link" 
                                                size="sm"
                                                onClick={navigateToApps}
                                                className="text-primary"
                                            >
                                                去应用广场看看
                                            </Button>
                                        </div>
                                    </div>
                                </motion.div>
                            ) : (
                                <div className="flex items-center justify-center h-full">
                                    <div className="text-center">
                                        <div className="w-16 h-16 rounded-full bg-muted/50 mx-auto mb-4 flex items-center justify-center">
                                            <Grid3X3 className="size-8 text-muted-foreground" />
                                        </div>
                                        <p className="text-muted-foreground mb-2">暂无推荐应用</p>
                                        <Button 
                                            variant="link" 
                                            onClick={navigateToApps}
                                            className="text-primary"
                                        >
                                            去应用广场看看
                                        </Button>
                                    </div>
                                </div>
                            )}
                        </AnimatePresence>
                    </div>
                </motion.section>
            </main>
        </div>
    );
}