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
import { Loader2, RefreshCw, AlertCircle, Search } from 'lucide-react';
import { Button } from '@/app/components/ui/button';
import { Card } from '@/app/components/ui/card';
import { Input } from '@/app/components/ui/input';
import { pinConversation as pinConversationService } from '@/service/conversations/conversations';
import toast from 'react-hot-toast';
import dayjs from 'dayjs';
import { setConvIdToSession } from '@/utils/convs';
import { throttle } from 'lodash-es';


type TimeGroup = {
  id: string;
  label: string;
  filter: (date: Date) => boolean;
};

export default function HistoryPage() {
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
      filter: () => true, // 置顶会话单独处理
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
      // 置顶的会话优先
      if (a.pinned && !b.pinned) return -1;
      if (!a.pinned && b.pinned) return 1;
      
      // 按更新时间排序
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

    // 分离置顶会话
    const pinnedConversations = filtered.filter(conv => conv.pinned);
    const unpinnedConversations = filtered.filter(conv => !conv.pinned);

    // 添加置顶组
    grouped['pinned'] = pinnedConversations;

    // 为非置顶会话分组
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

  // 初始加载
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


  const handleConversationClick = throttle(async (conv: Conversation) => {
    setConvIdToSession(conv.app_id, conv.app_type, conv.id)
    router.push(`/home/${conv.app_mode}/${conv.app_id}?re=1`)
  }, 100)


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
    <div className="flex flex-col h-screen max-w-3xl mx-auto">
      {/* 页面头部 */}
      <div>
        <div className="flex items-center justify-between px-4 py-3">
          <div className="flex items-center gap-3">
            <h1 className="text-xl font-semibold text-foreground">历史会话</h1>
          </div>
          
          <div className="flex items-center gap-2">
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
        </div>
      </div>

      {/* 搜索栏 */}
      <div className="w-full h-12 p-2 border-b border-border flex items-center px-4">
        <div className="relative w-full">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <Search className="h-4 w-4 text-muted-foreground" />
          </div>
          <Input
            type="text"
            className={`pl-10`}
            placeholder="搜索会话..."
            value={searchQuery}
            onChange={(e: React.ChangeEvent<HTMLInputElement>) => setSearchQuery(e.target.value)}
          />
        </div>
      </div>

      {/* 会话列表 */}
      <div className="flex-1 overflow-hidden">
        {conversations.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full">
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
                onClick={() => router.push('/home')}
                variant="outline"
                className="mt-4"
              >
                开始新对话
              </Button>
            </div>
          </div>
        ) : (
          <div ref={scrollRef} className="h-full overflow-y-auto scrollbar-none p-2">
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
                    <div key={group.id} className="space-y-1">
                      <div className="text-xs font-medium text-muted-foreground px-2 py-1">
                        {group.label}
                      </div>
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
