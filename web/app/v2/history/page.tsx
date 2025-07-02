'use client';

import { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { ConversationCard } from '@/app/components/history-model/ConversationCard';
import { Conversation } from '@/models/conversations';
import { 
  getAllConversation, 
  deleteConversation, 
  renameConversation
} from '@/service/conversations/conversations';
import { setConvIdToSession } from '@/utils/convs';
import { 
  Search, 
  ArrowLeft,
  Loader2,
  RefreshCw,
  AlertCircle
} from 'lucide-react';
import { Button } from '@/app/components/ui/button';
import { Card } from '@/app/components/ui/card';
import { Input } from '@/app/components/ui/input';
import { pinConversation as pinConversationService } from '@/service/conversations/conversations';
import toast from 'react-hot-toast';
import dayjs from 'dayjs';
import { throttle } from 'lodash';

type TimeGroup = {
  id: string;
  label: string;
  filter: (date: Date) => boolean;
};

export default function MobileHistoryPage() {
  const router = useRouter();
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const scrollRef = useRef<HTMLDivElement>(null);

  // 时间分组定义
  const timeGroups = useMemo<TimeGroup[]>(() => [
    {
      id: 'pinned',
      label: '置顶',
      filter: () => true,
    },
    {
      id: 'today',
      label: '今天',
      filter: (date) => dayjs(date).isSame(dayjs(), 'day'),
    },
    {
      id: 'last3Days',
      label: '最近3天',
      filter: (date) =>
        dayjs(date).isAfter(dayjs().subtract(3, 'day'), 'day') &&
        !dayjs(date).isSame(dayjs(), 'day'),
    },
    {
      id: 'last7Days',
      label: '最近7天',
      filter: (date) =>
        dayjs(date).isAfter(dayjs().subtract(7, 'day'), 'day') &&
        !dayjs(date).isAfter(dayjs().subtract(3, 'day'), 'day'),
    },
    {
      id: 'last30Days',
      label: '最近30天',
      filter: (date) =>
        dayjs(date).isAfter(dayjs().subtract(30, 'day'), 'day') &&
        !dayjs(date).isAfter(dayjs().subtract(7, 'day'), 'day'),
    },
    {
      id: 'older',
      label: '更早',
      filter: (date) => dayjs(date).isBefore(dayjs().subtract(30, 'day'), 'day'),
    },
  ], []);

  // 分组会话数据
  const groupedConversations = useMemo(() => {
    const sorted = [...conversations].sort((a, b) => {
      if (a.pinned && !b.pinned) return -1;
      if (!a.pinned && b.pinned) return 1;
      
      const dateA = new Date(dayjs(a.updated_at).toDate());
      const dateB = new Date(dayjs(b.updated_at).toDate());
      return dateB.getTime() - dateA.getTime();
    });

    const filtered = searchQuery
      ? sorted.filter((conv) =>
          conv.name.toLowerCase().includes(searchQuery.toLowerCase())
        )
      : sorted;

    const grouped: Record<string, Conversation[]> = {};
    const pinnedConversations = filtered.filter(conv => conv.pinned);
    const unpinnedConversations = filtered.filter(conv => !conv.pinned);

    grouped['pinned'] = pinnedConversations;

    timeGroups.slice(1).forEach((group) => {
      grouped[group.id] = unpinnedConversations.filter((conv) =>
        group.filter(new Date(dayjs(conv.updated_at).toDate()))
      );
    });

    return grouped;
  }, [conversations, searchQuery, timeGroups]);

  // 总会话数
  const totalConversations = useMemo(() => {
    return Object.values(groupedConversations).reduce(
      (sum, group) => sum + group.length,
      0
    );
  }, [groupedConversations]);

  // 加载所有会话
  const loadConversations = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await getAllConversation();
      setConversations(data);
    } catch {
      setError('加载会话失败，请重试');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadConversations();
  }, [loadConversations]);

  // 重命名会话
  const handleRenameConversation = useCallback(async (id: string, newName: string) => {
    try {
      await renameConversation(id, newName);
      setConversations(prev => 
        prev.map(conv => 
          conv.id === id ? { ...conv, name: newName } : conv
        )
      );
      toast.success('重命名成功');
    } catch {
      toast.error('重命名失败');
    }
  }, []);

  // 删除会话
  const handleDeleteConversation = useCallback(async (id: string) => {
    try {
      await deleteConversation(id);
      setConversations(prev => prev.filter(conv => conv.id !== id));
      toast.success('删除成功');
    } catch {
      toast.error('删除失败');
    }
  }, []);

  // 置顶/取消置顶会话
  const handlePinConversation = useCallback(async (id: string) => {
    try {
      const result = await pinConversationService(id);
      setConversations(prev => 
        prev.map(conv => 
          conv.id === id ? { ...conv, pinned: result } : conv
        )
      );
      toast.success(result ? '置顶成功' : '取消置顶成功');
    } catch {
      toast.error('操作失败');
    }
  }, []);

  // 点击会话跳转 - 与电脑端逻辑保持一致
  const handleConversationClick = throttle(async (conv: Conversation) => {
    try {
      // 设置会话ID到sessionStorage
      setConvIdToSession(conv.app_id, conv.app_type, conv.id);
      
      // 跳转到对应页面，使用?re=1参数
      router.push(`/v2/${conv.app_mode}/${conv.app_id}?re=1`);
    } catch {
      toast.error('切换会话失败');
    }
  }, 1000);

  // 刷新数据
  const handleRefresh = useCallback(() => {
    loadConversations();
  }, [loadConversations]);

  // 错误重试
  const handleRetry = useCallback(() => {
    loadConversations();
  }, [loadConversations]);

  // 加载状态
  if (loading && conversations.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-background">
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
          <p className="text-muted-foreground">加载历史会话中...</p>
        </div>
      </div>
    );
  }

  // 错误状态
  if (error) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-background p-4">
        <Card className="max-w-md w-full p-8 text-center">
          <div className="flex flex-col items-center gap-4">
            <AlertCircle className="h-12 w-12 text-destructive" />
            <div className="space-y-2">
              <h2 className="text-lg font-semibold">加载失败</h2>
              <p className="text-muted-foreground text-sm">{error}</p>
            </div>
            <div className="flex gap-2">
              <Button onClick={handleRetry} variant="outline">
                重试
              </Button>
              <Button onClick={() => router.back()} variant="ghost">
                返回
              </Button>
            </div>
          </div>
        </Card>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-screen bg-background">
      {/* Header */}
      <div className="sticky top-0 z-10 bg-background border-b border-border">
        <div className="flex items-center justify-between px-4 py-3">
          <div className="flex items-center gap-3">
            <Button 
              variant="ghost" 
              size="sm"
              onClick={() => router.back()}
              className="p-2"
            >
              <ArrowLeft className="h-4 w-4" />
            </Button>
            <h1 className="text-lg font-semibold text-foreground">聊天记录</h1>
          </div>
          
          <Button
            variant="outline"
            size="sm"
            onClick={handleRefresh}
            disabled={loading}
            className="flex items-center gap-2"
          >
            <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
            刷新
          </Button>
        </div>
        
        {/* Search Bar */}
        <div className="px-4 pb-3">
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <Search className="h-4 w-4 text-muted-foreground" />
            </div>
            <Input
              type="text"
              className="pl-10"
              placeholder="搜索会话..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-hidden">
        {conversations.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full px-4">
            <div className="text-center space-y-3">
              <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center mx-auto">
                <AlertCircle className="h-8 w-8 text-muted-foreground" />
              </div>
              <div className="space-y-1">
                <h3 className="text-lg font-medium">暂无历史会话</h3>
                <p className="text-muted-foreground text-sm">
                  开始与AI助手对话，会话记录将在这里显示
                </p>
              </div>
              <Button
                onClick={() => router.push('/v2')}
                variant="outline"
                className="mt-4"
              >
                开始新对话
              </Button>
            </div>
          </div>
        ) : (
          <div ref={scrollRef} className="h-full overflow-y-auto p-4 scrollbar-none">
            {totalConversations === 0 ? (
              <div className="text-center text-muted-foreground py-8">
                {searchQuery ? '没有找到匹配的会话' : '暂无会话历史'}
              </div>
            ) : (
              <div className="space-y-4">
                {timeGroups.map((group) => {
                  const conversationsInGroup = groupedConversations[group.id];
                  if (conversationsInGroup.length === 0) return null;

                  return (
                    <div key={group.id} className="space-y-2">
                      <div className="text-xs font-medium text-muted-foreground px-2 py-1">
                        {group.label}
                      </div>
                      <div className="space-y-2">
                        {conversationsInGroup.map((conversation) => (
                          <ConversationCard
                            key={conversation.id}
                            className="hover:cursor-pointer"
                            conversation={conversation}
                            onRename={handleRenameConversation}
                            onDelete={handleDeleteConversation}
                            onPin={handlePinConversation}
                            onClick={handleConversationClick}
                          />
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
} 