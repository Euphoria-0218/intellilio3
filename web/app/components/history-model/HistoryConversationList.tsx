import { useState, useMemo, useCallback, useRef, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Search, History } from 'lucide-react';
import { ConversationCard } from './ConversationCard';
import { Conversation } from '@/models/conversations';
import { Input } from '@/app/components/ui/input';
import { Button } from '@/app/components/ui/button';
import { pinConversation } from '@/service/conversations/conversations';
import dayjs from 'dayjs';

export interface HistoryConversationListProps {
  conversations: Conversation[];
  onRenameConversation: (id: string, newName: string) => void;
  onDeleteConversation: (id: string) => void;
  onPinConversation: (id: string, result: { pinned: boolean }) => void;
  onConvClick: (conv: Conversation) => void;
  onLoadMore?: () => void;
  hasMore?: boolean;
  loading?: boolean;
  currentConversationId?: string;
  onHistoryClick?: () => void;
}

type TimeGroup = {
  id: string;
  label: string;
  filter: (date: Date) => boolean;
};

export const HistoryConversationList = ({
  conversations,
  onRenameConversation,
  onDeleteConversation,
  onPinConversation,
  onConvClick,
  onLoadMore,
  hasMore = false,
  loading = false,
  currentConversationId ,
  onHistoryClick,
}: HistoryConversationListProps) => {
  const [searchQuery, setSearchQuery] = useState('');
  const scrollRef = useRef<HTMLDivElement>(null);
  const loadingRef = useRef<HTMLDivElement>(null);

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

  const totalConversations = useMemo(() => {
    return Object.values(groupedConversations).reduce(
      (sum, group) => sum + group.length,
      0
    );
  }, [groupedConversations]);

  // 滚动加载处理
  useEffect(() => {
    if (!hasMore || loading || !onLoadMore) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) {
          onLoadMore();
        }
      },
      { threshold: 0.1 }
    );

    const currentLoadingRef = loadingRef.current;
    if (currentLoadingRef) {
      observer.observe(currentLoadingRef);
    }

    return () => {
      if (currentLoadingRef) {
        observer.unobserve(currentLoadingRef);
      }
    };
  }, [hasMore, loading, onLoadMore]);

  const handlePin = useCallback(async (id: string) => {
    try {
      const result = await pinConversation(id);
      // 传递完整的更新信息给父组件
      onPinConversation(id, {pinned: result});
    } catch {
      // Error handling
    }
  }, [onPinConversation]);

  return (
    <div className="flex flex-col h-full">
      {/* Search bar */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, delay: 0.1 }}
        className="w-full h-10 px-4 py-2 flex items-center gap-2"
      >
        <div className="relative flex-1">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <Search className="h-4 w-4 text-muted-foreground" />
          </div>
          <Input
            type="text"
            className="pl-10 h-8"
            placeholder="搜索会话..."
            value={searchQuery}
            onChange={(e: React.ChangeEvent<HTMLInputElement>) => setSearchQuery(e.target.value)}
          />
        </div>
        {onHistoryClick && (
          <Button
            variant="ghost"
            size="icon"
            className="h-8 w-8 flex-shrink-0"
            onClick={onHistoryClick}
            title="历史会话"
          >
            <History className="h-4 w-4" />
          </Button>
        )}
      </motion.div>

      {/* Conversation list with fixed height and proper scrolling */}
      <div className="flex-1 overflow-hidden h-full">
        <div ref={scrollRef} className="h-full overflow-y-auto scrollbar-none p-2">
          {totalConversations === 0 ? (
            <div className="text-center text-muted-foreground py-8">
              {searchQuery ? '没有找到匹配的会话' : '暂无会话历史'}
            </div>
          ) : (
            <div className="space-y-4">
              {timeGroups.map((group, groupIndex) => {
                const conversationsInGroup = groupedConversations[group.id];
                if (conversationsInGroup.length === 0) return null;

                return (
                  <motion.div
                    key={group.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.3, delay: groupIndex * 0.1 }}
                    className="space-y-1"
                  >
                    <motion.div
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ duration: 0.3, delay: groupIndex * 0.1 + 0.1 }}
                      className="text-xs font-medium text-muted-foreground px-2 py-1"
                    >
                      {group.label}
                    </motion.div>
                    {conversationsInGroup.map((conversation, conversationIndex) => (
                      <motion.div
                        key={conversation.id}
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ 
                          duration: 0.3, 
                          delay: groupIndex * 0.1 + conversationIndex * 0.05 + 0.15 
                        }}
                      >
                        <ConversationCard
                          className={currentConversationId === conversation.id ? 'bg-primary/10 hover:cursor-pointer' : 'hover:cursor-pointer'}
                          conversation={conversation}
                          onRename={onRenameConversation}
                          onDelete={onDeleteConversation}
                          onPin={handlePin}
                          onClick={onConvClick}
                        />
                      </motion.div>
                    ))}
                  </motion.div>
                );
              })}
              
              {/* 加载更多指示器 */}
              {hasMore && (
                <div ref={loadingRef} className="flex justify-center py-4">
                  {loading ? (
                    <div className="flex items-center gap-2 text-muted-foreground">
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-muted-foreground"></div>
                      <span className="text-sm">加载中...</span>
                    </div>
                  ) : (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={onLoadMore}
                    >
                      加载更多
                    </Button>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};