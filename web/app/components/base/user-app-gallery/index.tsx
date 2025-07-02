'use client'
import React, { useState } from 'react';
import { SimpleApp } from '@/models/apps';
import { Box } from '@radix-ui/themes';
import { Button } from '@/app/components/ui/button';
import { 
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger
} from '@/app/components/ui/dropdown-menu';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter
} from '@/app/components/ui/dialog';
import { Edit, Trash2, MoreHorizontal } from 'lucide-react';
import { UserAppsService } from '@/service/userapps/userapps';
import { showError, showSuccess } from '@/utils/toast';
import EditAppDialog from './edit-app-dialog';
import { AppCard } from '@/app/components/base/app-card';

interface SuggestionappGalleryProps {
  apps: SimpleApp[];
  onappClick?: (app: SimpleApp) => void;
  className?: string;
  onAppUpdated?: () => void;
  onAppDeleted?: () => void;
}

export const UserAppGallery: React.FC<SuggestionappGalleryProps> = ({ 
  apps, 
  onappClick, 
  className,
  onAppUpdated,
  onAppDeleted
}) => {
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [selectedApp, setSelectedApp] = useState<SimpleApp | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const handleDeleteClick = (app: SimpleApp, e: React.MouseEvent) => {
    e.stopPropagation();
    setSelectedApp(app);
    setDeleteDialogOpen(true);
  };

  const handleEditClick = async (app: SimpleApp, e: React.MouseEvent) => {
    e.stopPropagation();
    setSelectedApp(app);
    setEditDialogOpen(true);
  };

  const handleDeleteConfirm = async () => {
    if (!selectedApp) return;
    
    setIsDeleting(true);
    try {
      await UserAppsService.deleteUserApp(selectedApp.id);
      showSuccess('应用删除成功');
      setDeleteDialogOpen(false);
      setSelectedApp(null);
      onAppDeleted?.();
    } catch {
      showError('删除失败，请重试');
    } finally {
      setIsDeleting(false);
    }
  };

  const handleCardClick = (app: SimpleApp) => {
    onappClick?.(app);
  };

  const renderActions = (app: SimpleApp) => (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="iconOnly"
          className="size-8 p-0 flex items-center justify-center rounded-md flex-shrink-0"
          onClick={(e) => e.stopPropagation()}
        >
          <MoreHorizontal className="size-5" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-40">
        <DropdownMenuItem
          onClick={(e) => handleEditClick(app, e)}
          className="flex items-center gap-2"
        >
          <Edit className="size-4" />
          更新信息
        </DropdownMenuItem>
        <DropdownMenuItem
          onClick={(e) => handleDeleteClick(app, e)}
          variant="destructive"
          className="flex items-center gap-2"
        >
          <Trash2 className="size-4" />
          删除
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );

  return (
    <>
      <Box className={`relative flex-1 ${className}`}>
        <Box pb="6"> 
          <Box 
            p="4"
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
              gap: '18px'
            }}
          >
            {apps.map((app) => (
              <AppCard
                key={app.id}
                app={app}
                onClick={handleCardClick}
                actions={renderActions(app)}
              />
            ))}
          </Box>
        </Box>
        <Box position="relative" height="64px" width="100%" style={{ textAlign: 'center' }}></Box>
      </Box>

      <Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>确认删除</DialogTitle>
            <DialogDescription>
              你确定要删除应用 &quot;{selectedApp?.name}&quot; 吗？此操作无法撤销。
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setDeleteDialogOpen(false)}
              disabled={isDeleting}
            >
              取消
            </Button>
            <Button
              variant="destructive"
              onClick={handleDeleteConfirm}
              disabled={isDeleting}
            >
              {isDeleting ? '删除中...' : '确认删除'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <EditAppDialog
        open={editDialogOpen}
        onOpenChange={setEditDialogOpen}
        app={selectedApp}
        onSuccess={onAppUpdated}
      />
    </>
  );
};