import React, { useState } from 'react';
import { addFeedback } from '@/service/feedbacks/feedbacks';
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '@/app/components/ui/sheet';
import { Button } from '@/app/components/ui/button';
import { Input } from '@/app/components/ui/input';
import { Textarea } from '@/app/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/app/components/ui/select';
import { showSuccess, showError } from '@/utils/toast';
import { MessageSquare, Send, Loader2 } from 'lucide-react';

// 定义 Props 接口
interface FeedbackModalProps {
  visible: boolean; // 控制抽屉显示/隐藏
  onCancel: () => void; 
}

const FeedbackModal: React.FC<FeedbackModalProps> = ({ visible, onCancel }) => {
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    email: '',
    feedback_type: '',
    content: ''
  });

  const handleSubmit = async () => {
    // 验证必填字段
    if (!formData.feedback_type) {
      showError('请选择反馈类型');
      return;
    }
    if (!formData.content.trim()) {
      showError('请输入反馈内容');
      return;
    }
    if (formData.email && !/^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i.test(formData.email)) {
      showError('请输入有效的电子邮箱');
      return;
    }

    try {
      setLoading(true);
      
      // 发送反馈到后端
      const response = await addFeedback(formData);
      
      if (response.status === 'success') {
        showSuccess('反馈提交成功！');
        setFormData({ email: '', feedback_type: '', content: '' });
        onCancel();
      } else {
        showError('提交失败，请重试');
      }
    } catch {
      showError('提交过程中出错');
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  return (
    <Sheet open={visible} onOpenChange={(open) => !open && onCancel()}>
      <SheetContent side="bottom" className="h-[70vh] rounded-t-2xl">
        <SheetHeader className="pb-2">
          <SheetTitle className="text-lg font-semibold flex items-center gap-2">
            <MessageSquare className="w-5 h-5" />
            意见反馈
          </SheetTitle>
        </SheetHeader>
        
        <div className="flex-1 overflow-y-auto px-4 pb-safe">
          <div className="space-y-5">
            {/* 欢迎文字 */}
            <div className="text-center p-4 bg-blue-50 dark:bg-blue-900/20 rounded-xl">
              <p className="text-sm font-medium text-blue-800 dark:text-blue-300">
                智源南狮开发团队，期待您的反馈！
              </p>
            </div>

            {/* 电子邮箱 */}
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
                电子邮箱（可选）
              </label>
              <Input
                type="email"
                value={formData.email}
                onChange={(e) => handleInputChange('email', e.target.value)}
                placeholder="请输入您的电子邮箱"
                className="h-12"
              />
            </div>

            {/* 反馈类型 */}
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
                反馈类型 <span className="text-red-500">*</span>
              </label>
              <Select
                value={formData.feedback_type}
                onValueChange={(value) => handleInputChange('feedback_type', value)}
              >
                <SelectTrigger className="w-full h-12">
                  <SelectValue placeholder="请选择反馈类型" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="功能建议">
                    <div className="flex items-center gap-2">
                      <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                      功能建议
                    </div>
                  </SelectItem>
                  <SelectItem value="错误报告">
                    <div className="flex items-center gap-2">
                      <div className="w-2 h-2 bg-red-500 rounded-full"></div>
                      错误报告
                    </div>
                  </SelectItem>
                  <SelectItem value="使用体验">
                    <div className="flex items-center gap-2">
                      <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                      使用体验
                    </div>
                  </SelectItem>
                  <SelectItem value="其他建议">
                    <div className="flex items-center gap-2">
                      <div className="w-2 h-2 bg-purple-500 rounded-full"></div>
                      其他建议
                    </div>
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* 反馈内容 */}
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
                反馈内容 <span className="text-red-500">*</span>
              </label>
              <Textarea
                value={formData.content}
                onChange={(e) => handleInputChange('content', e.target.value)}
                rows={4}
                maxLength={500}
                placeholder="请详细描述您的反馈..."
                className="resize-none"
              />
              <div className="text-xs text-gray-500 dark:text-gray-400 mt-2 text-right">
                {formData.content.length}/500
              </div>
            </div>

            {/* 操作按钮 */}
            <div className="flex space-x-3 pt-4">
              <Button 
                variant="outline"
                onClick={onCancel}
                disabled={loading}
                className="flex-1 h-12"
              >
                取消
              </Button>
              <Button 
                variant="primary"
                disabled={loading}
                onClick={handleSubmit}
                className="flex-1 flex items-center justify-center gap-2 h-12"
              >
                {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
                {loading ? '提交中...' : '提交反馈'}
              </Button>
            </div>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
};

export default FeedbackModal;