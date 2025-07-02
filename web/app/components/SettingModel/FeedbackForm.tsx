'use client'

import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Textarea } from '../ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '../ui/form';
import { MessageSquareIcon, Send } from 'lucide-react';
import { FeedbackFormData, FeedbackFormProps } from './types';

const FeedbackForm: React.FC<FeedbackFormProps> = ({ handleFeedbackSubmit }) => {
    const [isSubmitting, setIsSubmitting] = useState(false);
    const feedbackForm = useForm<FeedbackFormData>({
        defaultValues: {
            email: '',
            feedback_type: '',
            content: ''
        }
    });

    const onSubmit = async (data: FeedbackFormData) => {
        try {
            setIsSubmitting(true);
            await handleFeedbackSubmit(data);
            feedbackForm.reset();
        } catch {
            // Error handling
        } finally {
            setIsSubmitting(false);
        }
    };

    const contentValue = feedbackForm.watch('content');

    return (
        <div className="space-y-6">
            <div>
                <h2 className="text-2xl font-bold text-foreground mb-4">
                    用户反馈
                </h2>
                <p className="text-muted-foreground mb-8">
                    我们非常重视您的意见和建议，请告诉我们如何改进我们的产品。
                </p>

                <div className="max-w-3xl">
                    {/* 欢迎文字卡片 */}
                    <div className="mb-6 p-4 bg-blue-50 dark:bg-blue-900/20 rounded-xl border border-blue-200 dark:border-blue-800">
                        <p className="text-sm font-medium text-blue-800 dark:text-blue-300 text-center">
                            💡 智源南狮开发团队，期待您的反馈！
                        </p>
                    </div>

                    <div className="bg-card rounded-xl border p-8">
                        <div className="flex items-center gap-3 mb-6">
                            <MessageSquareIcon className="w-5 h-5 text-pink-500 dark:text-pink-400" />
                            <h3 className="text-lg font-semibold text-foreground">
                                提交反馈
                            </h3>
                        </div>
                        
                        <Form {...feedbackForm}>
                            <form onSubmit={feedbackForm.handleSubmit(onSubmit)} className="space-y-6">
                                <FormField
                                    control={feedbackForm.control}
                                    name="email"
                                    rules={{
                                        pattern: {
                                            value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                                            message: '请输入有效的电子邮箱'
                                        }
                                    }}
                                    render={({ field }: { field: any }) => (
                                        <FormItem>
                                            <FormLabel>电子邮箱（可选）</FormLabel>
                                            <FormControl>
                                                <Input 
                                                    placeholder="请输入您的电子邮箱" 
                                                    className="h-12"
                                                    {...field}
                                                />
                                            </FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />
                                
                                <FormField
                                    control={feedbackForm.control}
                                    name="feedback_type"
                                    rules={{ required: '请选择反馈类型' }}
                                    render={({ field }: { field: any }) => (
                                        <FormItem>
                                            <FormLabel>
                                                反馈类型 <span className="text-red-500">*</span>
                                            </FormLabel>
                                            <Select onValueChange={field.onChange} value={field.value}>
                                                <FormControl>
                                                    <SelectTrigger className="h-12">
                                                        <SelectValue placeholder="请选择反馈类型" />
                                                    </SelectTrigger>
                                                </FormControl>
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
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />
                                
                                <FormField
                                    control={feedbackForm.control}
                                    name="content"
                                    rules={{ required: '请输入您的反馈内容' }}
                                    render={({ field }: { field: any }) => (
                                        <FormItem>
                                            <FormLabel>
                                                反馈内容 <span className="text-red-500">*</span>
                                            </FormLabel>
                                            <FormControl>
                                                <Textarea 
                                                    rows={6} 
                                                    placeholder="请详细描述您的反馈..."
                                                    className="resize-none"
                                                    maxLength={500}
                                                    {...field}
                                                />
                                            </FormControl>
                                            <div className="text-xs text-muted-foreground text-right mt-2">
                                                {contentValue?.length || 0}/500
                                            </div>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />
                                
                                <Button 
                                    type="submit" 
                                    variant="primary"
                                    disabled={isSubmitting}
                                    className="w-full flex items-center gap-2 h-12"
                                >
                                    {isSubmitting ? (
                                        <>
                                            <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                                            提交中...
                                        </>
                                    ) : (
                                        <>
                                            <Send className="w-4 h-4" />
                                            提交反馈
                                        </>
                                    )}
                                </Button>
                            </form>
                        </Form>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default FeedbackForm; 