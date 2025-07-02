"use client"
import React, { useState, useCallback, useEffect } from "react"
import { Plus, Edit } from 'lucide-react'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/app/components/ui/dialog"
import { Button } from "@/app/components/ui/button"
import { Input } from "@/app/components/ui/input"
import { Textarea } from "@/app/components/ui/textarea"
import { Switch } from "@/app/components/ui/switch"
import { Label } from "@/app/components/ui/label"
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/app/components/ui/tabs"
import { AddUserAppRequest } from "@/models/userapp"
import { UserAppsService } from "@/service/userapps/userapps"
import { EmojiPickerComponent, EmojiSelectEvent } from "@/app/components/base/emoji-picker"
import IconsService from "@/service/icons/icons"
import { showError, showSuccess } from "@/utils/toast"
import Cropper, { Area } from 'react-easy-crop'
import { Slider } from "@/app/components/ui/slider"
import { Checkbox } from "@/app/components/ui/checkbox"
import { Popover, PopoverContent, PopoverTrigger } from "@/app/components/ui/popover"
import { ChevronDownIcon, TagIcon } from "lucide-react"
import { PlusIcon, XIcon } from "lucide-react"
import { SimpleApp } from '@/models/apps'
import { AppIcon } from '@/app/components/base/app-icon'

interface EditAppDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  app: SimpleApp | null
  onSuccess?: () => void
}

interface CropAreaPixels {
  x: number;
  y: number;
  width: number;
  height: number;
}

export default function EditAppDialog({ open, onOpenChange, app, onSuccess }: EditAppDialogProps) {
  const [showIconPicker, setShowIconPicker] = useState(false)
  const [selectedIcon, setSelectedIcon] = useState('🤖')
  const [activeTab, setActiveTab] = useState('emoji')
  
  // 图片裁剪相关状态
  const [imageSrc, setImageSrc] = useState<string>('')
  const [crop, setCrop] = useState({ x: 0, y: 0 })
  const [zoom, setZoom] = useState(1)
  const [rotation, setRotation] = useState(0)
  const [croppedAreaPixels, setCroppedAreaPixels] = useState<CropAreaPixels | null>(null)
  const [isUploading, setIsUploading] = useState(false)
  const [showCropper, setShowCropper] = useState(false)
  
  // 表单状态
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    prompt: '',
    tags: [] as string[],
    opening_statement: '',
    suggested_questions: [] as string[],
    deepthinking_enabled: false,
    websearch_enabled: false,
    upload_enabled: false,
    is_public: false
  })
  const [formErrors, setFormErrors] = useState<{[key: string]: string}>({})
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isTagPopoverOpen, setIsTagPopoverOpen] = useState(false)
  const [customTagInput, setCustomTagInput] = useState('')
  const [newQuestionInput, setNewQuestionInput] = useState('')

  // 预设标签选项
  const tagOptions = ['工作', '学习', '生活', '创作', '心理']

  // 标签数量限制
  const MAX_TAGS = 3
  const MAX_QUESTIONS = 5

  // 当app变化时加载数据
  useEffect(() => {
    if (app && open) {
      loadAppData()
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [app, open])

  const loadAppData = async () => {
    if (!app) return
    
    try {
      const fullAppData = await UserAppsService.getUserApp(app.id)
      
      setFormData({
        name: fullAppData.name || '',
        description: fullAppData.description || '',
        prompt: fullAppData.prompt || '',
        tags: fullAppData.tags || [],
        opening_statement: fullAppData.extraInfo?.opening_statement || '',
        suggested_questions: fullAppData.extraInfo?.suggested_questions || [],
        deepthinking_enabled: fullAppData.extraInfo?.deepthinking_enabled || false,
        websearch_enabled: fullAppData.extraInfo?.websearch_enabled || false,
        upload_enabled: fullAppData.extraInfo?.upload_enabled || false,
        is_public: fullAppData.is_public || false
      })
      
      setSelectedIcon(fullAppData.icon || '🤖')
    } catch {
      showError('获取应用信息失败')
    }
  }

  // 表单验证
  const validateForm = () => {
    const errors: {[key: string]: string} = {}
    
    if (!formData.name.trim()) {
      errors.name = '请输入智能体名称'
    }
    if (!formData.description.trim()) {
      errors.description = '请输入智能体描述'
    }
    if (!formData.prompt.trim()) {
      errors.prompt = '请输入系统提示词'
    }
    
    setFormErrors(errors)
    return Object.keys(errors).length === 0
  }

  // 重置表单
  const resetForm = () => {
    setFormData({
      name: '',
      description: '',
      prompt: '',
      tags: [],
      opening_statement: '',
      suggested_questions: [],
      deepthinking_enabled: false,
      websearch_enabled: false,
      upload_enabled: false,
      is_public: false
    })
    setFormErrors({})
    setSelectedIcon('🤖')
    setActiveTab('emoji')
    setImageSrc('')
    setShowCropper(false)
    setCrop({ x: 0, y: 0 })
    setZoom(1)
    setRotation(0)
    setCroppedAreaPixels(null)
    setIsTagPopoverOpen(false)
    setCustomTagInput('')
    setNewQuestionInput('')
  }

  // 处理表单输入变化
  const handleInputChange = (field: string) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData(prev => ({
      ...prev,
      [field]: e.target.value
    }))
    // 清除对应字段的错误
    if (formErrors[field]) {
      setFormErrors(prev => ({
        ...prev,
        [field]: ''
      }))
    }
  }

  // 处理开关变化
  const handleSwitchChange = (field: string) => (checked: boolean) => {
    setFormData(prev => ({
      ...prev,
      [field]: checked
    }))
  }

  // 处理emoji选择
  const handleEmojiSelect = (emoji: EmojiSelectEvent) => {
    setSelectedIcon(emoji.emoji)
    setShowIconPicker(false)
  }

  // 处理文件选择
  const handleFileSelect = useCallback((event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    // 检查文件大小
    if (file.size > 3 * 1024 * 1024) {
      showError('文件大小不能超过 3MB');
      return;
    }

    // 检查文件类型
    if (!file.type.startsWith('image/')) {
      showError('请选择图片文件');
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      setImageSrc(reader.result as string);
      setShowCropper(true);
      // 重置裁剪参数
      setCrop({ x: 0, y: 0 });
      setZoom(1);
      setRotation(0);
    };
    reader.readAsDataURL(file);
  }, []);

  // 裁剪区域改变时的回调
  const onCropComplete = useCallback((croppedArea: Area, croppedAreaPixels: Area) => {
    setCroppedAreaPixels(croppedAreaPixels);
  }, []);

  // 创建裁剪后的图片
  const createCroppedImage = useCallback(async (
    imageSrc: string,
    pixelCrop: CropAreaPixels,
    rotation = 0
  ): Promise<Blob> => {
    const image = new Image();
    image.src = imageSrc;
    
    return new Promise((resolve, reject) => {
      image.onload = () => {
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');
        
        if (!ctx) {
          reject(new Error('Canvas context not available'));
          return;
        }

        // 计算输出尺寸
        const { width: cropWidth, height: cropHeight } = pixelCrop;
        let outputWidth = cropWidth;
        let outputHeight = cropHeight;

        // 如果设置了最大尺寸，按比例缩放
        const maxWidth = 200;
        const maxHeight = 200;
        
        if (maxWidth && outputWidth > maxWidth) {
          outputHeight = (outputHeight * maxWidth) / outputWidth;
          outputWidth = maxWidth;
        }
        if (maxHeight && outputHeight > maxHeight) {
          outputWidth = (outputWidth * maxHeight) / outputHeight;
          outputHeight = maxHeight;
        }

        canvas.width = outputWidth;
        canvas.height = outputHeight;

        // 应用旋转
        ctx.translate(outputWidth / 2, outputHeight / 2);
        ctx.rotate((rotation * Math.PI) / 180);

        // 绘制裁剪后的图片
        ctx.drawImage(
          image,
          pixelCrop.x,
          pixelCrop.y,
          pixelCrop.width,
          pixelCrop.height,
          -outputWidth / 2,
          -outputHeight / 2,
          outputWidth,
          outputHeight
        );

        canvas.toBlob((blob) => {
          if (blob) {
            resolve(blob);
          } else {
            reject(new Error('Failed to create blob'));
          }
        }, 'image/jpeg', 0.8);
      };
      
      image.onerror = () => {
        reject(new Error('Failed to load image'));
      };
    });
  }, []);

  // 处理裁剪上传
  const handleCropUpload = useCallback(async () => {
    if (!croppedAreaPixels || !imageSrc) return;

    setIsUploading(true);
    try {
      const croppedImageBlob = await createCroppedImage(
        imageSrc,
        croppedAreaPixels,
        rotation
      );

      // 创建新的文件对象
      const croppedFile = new File([croppedImageBlob], 'cropped_icon.jpg', {
        type: 'image/jpeg',
      });

      const response = await IconsService.uploadUserIcon(croppedFile);
      setSelectedIcon(response.url);
      setShowIconPicker(false);
      setShowCropper(false);
      setImageSrc('');
      showSuccess('图标上传成功');
    } catch {
      showError('图标上传失败，请重试');
    } finally {
      setIsUploading(false);
    }
  }, [croppedAreaPixels, imageSrc, rotation, createCroppedImage]);

  // 返回图片选择界面
  const handleBackToSelect = () => {
    setShowCropper(false);
    setImageSrc('');
    setCrop({ x: 0, y: 0 });
    setZoom(1);
    setRotation(0);
    setCroppedAreaPixels(null);
  };

  // 打开图标选择器
  const handleOpenIconPicker = () => {
    setShowIconPicker(true)
  }

  // 处理标签选择
  const handleTagChange = (tag: string, checked: boolean) => {
    setFormData(prev => ({
      ...prev,
      tags: checked 
        ? prev.tags.length < MAX_TAGS ? [...prev.tags, tag] : prev.tags // 检查数量限制
        : prev.tags.filter(t => t !== tag)
    }))
  }

  // 处理自定义标签添加
  const handleAddCustomTag = () => {
    const trimmedTag = customTagInput.trim()
    if (trimmedTag && 
        !formData.tags.includes(trimmedTag) && 
        !tagOptions.includes(trimmedTag) &&
        formData.tags.length < MAX_TAGS) { // 检查数量限制
      setFormData(prev => ({
        ...prev,
        tags: [...prev.tags, trimmedTag]
      }))
      setCustomTagInput('')
    }
  }

  // 处理自定义标签输入框回车
  const handleCustomTagKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      e.preventDefault()
      handleAddCustomTag()
    }
  }

  // 移除单个标签
  const handleRemoveTag = (tagToRemove: string) => {
    setFormData(prev => ({
      ...prev,
      tags: prev.tags.filter(tag => tag !== tagToRemove)
    }))
  }

  // 获取所有自定义标签（不在预设列表中的标签）
  const getCustomTags = () => {
    return formData.tags.filter(tag => !tagOptions.includes(tag))
  }

  // 添加建议问题
  const handleAddQuestion = () => {
    const trimmedQuestion = newQuestionInput.trim()
    if (trimmedQuestion && 
        !formData.suggested_questions.includes(trimmedQuestion) &&
        formData.suggested_questions.length < MAX_QUESTIONS) {
      setFormData(prev => ({
        ...prev,
        suggested_questions: [...prev.suggested_questions, trimmedQuestion]
      }))
      setNewQuestionInput('')
    }
  }

  // 处理建议问题输入框回车
  const handleQuestionKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      e.preventDefault()
      handleAddQuestion()
    }
  }

  // 移除建议问题
  const handleRemoveQuestion = (questionToRemove: string) => {
    setFormData(prev => ({
      ...prev,
      suggested_questions: prev.suggested_questions.filter(q => q !== questionToRemove)
    }))
  }

  // 编辑建议问题
  const handleEditQuestion = (index: number, newQuestion: string) => {
    const trimmedQuestion = newQuestion.trim()
    if (trimmedQuestion) {
      setFormData(prev => ({
        ...prev,
        suggested_questions: prev.suggested_questions.map((q, i) => 
          i === index ? trimmedQuestion : q
        )
      }))
    }
  }

  // 更新应用
  const handleUpdateApp = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!app || !validateForm()) {
      return
    }
    
    try {
      setIsSubmitting(true)
      const updateData: Partial<AddUserAppRequest> = {
        name: formData.name,
        description: formData.description,
        prompt: formData.prompt,
        tags: formData.tags,
        icon: selectedIcon,
        is_public: formData.is_public || false,
        extraInfo: {
          opening_statement: formData.opening_statement || '',
          suggested_questions: formData.suggested_questions,
          deepthinking_enabled: formData.deepthinking_enabled || false,
          websearch_enabled: formData.websearch_enabled || false,
          upload_enabled: formData.upload_enabled || false
        }
      }

      await UserAppsService.updateUserApp(app.id, updateData)
      showSuccess('智能体更新成功')
      onOpenChange(false)
      resetForm()
      onSuccess?.() // 调用成功回调
    } catch {
      showError('更新失败，请重试')
    } finally {
      setIsSubmitting(false)
    }
  }

  // 处理Dialog关闭
  const handleClose = () => {
    if (!isSubmitting) {
      onOpenChange(false)
      resetForm()
    }
  }

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="max-w-xl max-h-[90vh] overflow-hidden">
        <DialogHeader>
          <DialogTitle className="text-xl font-semibold text-foreground">编辑 AI 智能体</DialogTitle>
        </DialogHeader>
        
        <div className="p-1 h-[calc(90vh-100px)] overflow-y-auto scrollbar-none">
          <form onSubmit={handleUpdateApp} className="space-y-6">
            {/* 智能体图标和名称 */}
            <div className="space-y-2">
              <Label className="text-sm font-medium text-foreground">基本信息</Label>
              <p className="text-xs text-muted-foreground mb-4">设置智能体的头像和名称</p>
              
              <div className="flex items-center space-x-4">
                {/* 图标区域 */}
                <div 
                  className="relative cursor-pointer group"
                  onClick={handleOpenIconPicker}
                >
                  <AppIcon 
                    icon={selectedIcon}
                    name={formData.name || '智能体'}
                    size="lg"
                    className="w-15 h-15 hover:ring-2 hover:ring-primary/30"
                  />
                  <div className="absolute inset-0 bg-gray-400 bg-opacity-20 rounded-xl opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                    <Edit className="text-white text-sm" />
                  </div>
                </div>
                
                {/* 名称输入 */}
                <div className="flex-1 space-y-2">
                  <Label className="text-sm font-medium text-foreground">应用名称 *</Label>
                  <Input 
                    placeholder="为你的智能体起个名字" 
                    value={formData.name}
                    onChange={handleInputChange('name')}
                    className="text-base"
                  />
                  {formErrors.name && (
                    <p className="text-sm text-destructive">{formErrors.name}</p>
                  )}
                </div>
              </div>
            </div>

            {/* 智能体描述 */}
            <div className="space-y-2">
              <Label className="text-sm font-medium text-foreground">描述 *</Label>
              <p className="text-xs text-muted-foreground">简要介绍智能体的主要功能和特点，帮助用户了解如何使用</p>
              <Textarea 
                rows={3} 
                placeholder="简要描述你的智能体功能，如：专业的代码编写助手，擅长多种编程语言..." 
                value={formData.description}
                onChange={handleInputChange('description')}
              />
              {formErrors.description && (
                <p className="text-sm text-destructive">{formErrors.description}</p>
              )}
            </div>

            {/* 系统提示词 */}
            <div className="space-y-2">
              <Label className="text-sm font-medium text-foreground">系统提示词 *</Label>
              <p className="text-xs text-muted-foreground">定义智能体的角色、性格和行为方式，这是智能体的核心指令</p>
              <Textarea 
                rows={6} 
                placeholder="例如：你是一个专业的编程助手，具有丰富的软件开发经验。你需要：1. 提供准确的代码建议 2. 解释技术概念 3. 帮助调试问题..." 
                value={formData.prompt}
                onChange={handleInputChange('prompt')}
              />
              {formErrors.prompt && (
                <p className="text-sm text-destructive">{formErrors.prompt}</p>
              )}
            </div>

            {/* 标签 */}
            <div className="space-y-2">
              <Label className="text-sm font-medium text-foreground">标签</Label>
              <p className="text-xs text-muted-foreground">选择预设标签或添加自定义标签（最多{MAX_TAGS}个）</p>
              
              {/* 已选择的标签显示 */}
              {formData.tags.length > 0 && (
                <div className="flex flex-wrap gap-2 mb-2">
                  {formData.tags.map(tag => (
                    <div
                      key={tag}
                      className="inline-flex items-center gap-1 px-2 py-1 bg-primary/10 text-primary text-xs rounded-md border border-primary/20"
                    >
                      <span>{tag}</span>
                      <button
                        type="button"
                        onClick={() => handleRemoveTag(tag)}
                        className="hover:bg-primary/20 rounded-full p-0.5"
                      >
                        <XIcon className="h-3 w-3" />
                      </button>
                    </div>
                  ))}
                  <div className="inline-flex items-center px-2 py-1 text-xs text-muted-foreground">
                    {formData.tags.length}/{MAX_TAGS}
                  </div>
                </div>
              )}
              
              <Popover open={isTagPopoverOpen} onOpenChange={setIsTagPopoverOpen}>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    role="combobox"
                    aria-expanded={isTagPopoverOpen}
                    className="w-full justify-between h-10 px-3 py-2 text-left font-normal"
                  >
                    <div className="flex items-center gap-2">
                      <TagIcon className="h-4 w-4 text-muted-foreground" />
                      <span className="text-muted-foreground">
                        {formData.tags.length === 0
                          ? "选择或添加标签..."
                          : `已选择 ${formData.tags.length}/${MAX_TAGS} 个标签`
                        }
                      </span>
                    </div>
                    <ChevronDownIcon className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-full p-0" align="start">
                  <div className="p-2 space-y-1">
                    {/* 自定义标签输入 */}
                    <div className="p-2 border-b border-border">
                      <Label className="text-xs font-medium text-muted-foreground mb-1 block">
                        添加自定义标签 {formData.tags.length >= MAX_TAGS && <span className="text-destructive">(已达上限)</span>}
                      </Label>
                      <div className="flex gap-2">
                        <Input
                          placeholder={formData.tags.length >= MAX_TAGS ? "已达标签上限" : "输入自定义标签..."}
                          value={customTagInput}
                          onChange={(e) => setCustomTagInput(e.target.value)}
                          onKeyDown={handleCustomTagKeyDown}
                          className="flex-1 h-8 text-sm"
                          disabled={formData.tags.length >= MAX_TAGS}
                        />
                        <Button
                          type="button"
                          size="sm"
                          variant="outline"
                          onClick={handleAddCustomTag}
                          disabled={
                            !customTagInput.trim() || 
                            formData.tags.includes(customTagInput.trim()) || 
                            tagOptions.includes(customTagInput.trim()) ||
                            formData.tags.length >= MAX_TAGS
                          }
                          className="h-8 px-2"
                        >
                          <PlusIcon className="h-3 w-3" />
                        </Button>
                      </div>
                    </div>
                    
                    {/* 预设标签 */}
                    <div className="p-1">
                      <Label className="text-xs font-medium text-muted-foreground mb-1 block">预设标签</Label>
                      {tagOptions.map(tag => {
                        const isSelected = formData.tags.includes(tag)
                        const isDisabled = !isSelected && formData.tags.length >= MAX_TAGS
                        return (
                          <div key={tag} className={`flex items-center space-x-2 p-2 rounded-md ${isDisabled ? 'opacity-50' : 'hover:bg-accent'}`}>
                            <Checkbox
                              id={`tag-${tag}`}
                              checked={isSelected}
                              onCheckedChange={(checked) => handleTagChange(tag, !!checked)}
                              disabled={isDisabled}
                            />
                            <Label 
                              htmlFor={`tag-${tag}`}
                              className={`text-sm font-medium cursor-pointer flex-1 ${isDisabled ? 'text-muted-foreground cursor-not-allowed' : 'text-foreground'}`}
                            >
                              {tag}
                            </Label>
                          </div>
                        )
                      })}
                    </div>
                    
                    {/* 自定义标签列表 */}
                    {getCustomTags().length > 0 && (
                      <div className="p-1 border-t border-border">
                        <Label className="text-xs font-medium text-muted-foreground mb-1 block">自定义标签</Label>
                        {getCustomTags().map(tag => (
                          <div key={tag} className="flex items-center space-x-2 p-2 hover:bg-accent rounded-md">
                            <Checkbox
                              id={`custom-tag-${tag}`}
                              checked={formData.tags.includes(tag)}
                              onCheckedChange={(checked) => handleTagChange(tag, !!checked)}
                            />
                            <Label 
                              htmlFor={`custom-tag-${tag}`}
                              className="text-sm font-medium text-foreground cursor-pointer flex-1"
                            >
                              {tag}
                            </Label>
                            <button
                              type="button"
                              onClick={() => handleRemoveTag(tag)}
                              className="text-muted-foreground hover:text-destructive"
                            >
                              <XIcon className="h-3 w-3" />
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                  
                  {formData.tags.length > 0 && (
                    <div className="border-t border-border p-2">
                      <Button
                        variant="outline"
                        size="sm"
                        className="w-full"
                        onClick={() => setFormData(prev => ({ ...prev, tags: [] }))}
                      >
                        清空所有标签
                      </Button>
                    </div>
                  )}
                </PopoverContent>
              </Popover>
            </div>

            {/* 开场白 */}
            <div className="space-y-2">
              <Label className="text-sm font-medium text-foreground">开场白</Label>
              <p className="text-xs text-muted-foreground">智能体与用户初次见面时的问候语</p>
              <Textarea 
                rows={2} 
                placeholder="如：你好！我是你的专属编程助手，随时为你解答代码问题和提供技术建议。" 
                value={formData.opening_statement}
                onChange={handleInputChange('opening_statement')}
              />
            </div>

            {/* 建议问题 */}
            <div className="space-y-2">
              <Label className="text-sm font-medium text-foreground">建议问题</Label>
              <p className="text-xs text-muted-foreground">为用户提供一些示例问题，帮助他们更好地使用智能体（最多{MAX_QUESTIONS}个）</p>
              
              {/* 已添加的问题列表 */}
              {formData.suggested_questions.length > 0 && (
                <div className="space-y-2 mb-3">
                  {formData.suggested_questions.map((question, index) => (
                    <div key={index} className="flex items-center gap-2 p-2 border border-border rounded-md bg-accent/30">
                      <span className="text-xs text-muted-foreground min-w-[20px]">{index + 1}.</span>
                      <Input
                        value={question}
                        onChange={(e) => handleEditQuestion(index, e.target.value)}
                        className="flex-1 h-8 text-sm"
                        placeholder="编辑问题..."
                      />
                      <button
                        type="button"
                        onClick={() => handleRemoveQuestion(question)}
                        className="text-muted-foreground hover:text-destructive p-1"
                      >
                        <XIcon className="h-4 w-4" />
                      </button>
                    </div>
                  ))}
                  <div className="text-xs text-muted-foreground text-right">
                    {formData.suggested_questions.length}/{MAX_QUESTIONS}
                  </div>
                </div>
              )}
              
              {/* 添加新问题 */}
              <div className="flex gap-2">
                <Input
                  placeholder={formData.suggested_questions.length >= MAX_QUESTIONS ? "已达问题上限" : "输入建议问题，如：请帮我写一个Python函数..."}
                  value={newQuestionInput}
                  onChange={(e) => setNewQuestionInput(e.target.value)}
                  onKeyDown={handleQuestionKeyDown}
                  className="flex-1 text-sm"
                  disabled={formData.suggested_questions.length >= MAX_QUESTIONS}
                />
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={handleAddQuestion}
                  disabled={
                    !newQuestionInput.trim() || 
                    formData.suggested_questions.includes(newQuestionInput.trim()) ||
                    formData.suggested_questions.length >= MAX_QUESTIONS
                  }
                  className="px-3"
                >
                  <PlusIcon className="h-4 w-4" />
                </Button>
              </div>
              
              {formData.suggested_questions.length >= MAX_QUESTIONS && (
                <p className="text-xs text-destructive">已达到建议问题数量上限</p>
              )}
            </div>

            {/* 功能开关 */}
            <div className="space-y-3">
              <Label className="text-sm font-medium text-foreground">功能设置</Label>
              <p className="text-xs text-muted-foreground">为智能体启用特殊功能以增强交互体验</p>
              
              <div className="grid grid-cols-2 gap-4">
                <div className="flex items-center space-x-2 p-3 border border-border rounded-lg">
                  <Switch 
                    checked={formData.deepthinking_enabled} 
                    onCheckedChange={handleSwitchChange('deepthinking_enabled')} 
                  />
                  <div>
                    <Label className="text-sm font-medium text-foreground">深度思考</Label>
                    <p className="text-xs text-muted-foreground">提供更深入的分析和推理</p>
                  </div>
                </div>

                <div className="flex items-center space-x-2 p-3 border border-border rounded-lg">
                  <Switch 
                    checked={formData.websearch_enabled} 
                    onCheckedChange={handleSwitchChange('websearch_enabled')} 
                  />
                  <div>
                    <Label className="text-sm font-medium text-foreground">网络搜索</Label>
                    <p className="text-xs text-muted-foreground">获取最新信息和资讯</p>
                  </div>
                </div>

                <div className="flex items-center space-x-2 p-3 border border-border rounded-lg">
                  <Switch 
                    checked={formData.upload_enabled} 
                    onCheckedChange={handleSwitchChange('upload_enabled')} 
                  />
                  <div>
                    <Label className="text-sm font-medium text-foreground">文件上传</Label>
                    <p className="text-xs text-muted-foreground">支持处理用户上传的文件</p>
                  </div>
                </div>

                <div className="flex items-center space-x-2 p-3 border border-border rounded-lg">
                  <Switch 
                    checked={formData.is_public} 
                    onCheckedChange={handleSwitchChange('is_public')} 
                  />
                  <div>
                    <Label className="text-sm font-medium text-foreground">公开分享</Label>
                    <p className="text-xs text-muted-foreground">让其他用户也能使用</p>
                  </div>
                </div>
              </div>
            </div>

            {/* 操作按钮 */}
            <div className="flex justify-end space-x-4 pt-6 border-t border-border">
              <Button 
                type="button"
                variant="outline"
                size="lg"
                onClick={handleClose}
                disabled={isSubmitting}
              >
                取消
              </Button>
              <Button 
                type="submit" 
                variant="primary" 
                size="lg"
                disabled={isSubmitting}
              >
                {isSubmitting ? '更新中...' : '更新智能体'}
              </Button>
            </div>
          </form>
        </div>

        {/* 图标选择Dialog */}
        <Dialog open={showIconPicker} onOpenChange={setShowIconPicker}>
          <DialogContent className="w-[391px] h-[500px] overflow-hidden">
            <div className="flex flex-col justify-between items-stretch h-full overflow-hidden pt-2">
              <Tabs value={activeTab} onValueChange={setActiveTab}>
                <TabsList className="grid w-full grid-cols-2">
                  <TabsTrigger value="emoji">🤔表情符号</TabsTrigger>
                  <TabsTrigger value="image">🖼️上传图片</TabsTrigger>
                </TabsList>
                
                <TabsContent value="emoji">
                    <EmojiPickerComponent
                      onEmojiSelect={handleEmojiSelect}
                      autoClose={false}
                      onClose={() => {}}
                    />
                </TabsContent>
                
                <TabsContent value="image" className="mt-4">
                  {!showCropper ? (
                    <div className="space-y-4">
                      <div className="border-2 h-[380px] flex items-center justify-center border-dashed border-border rounded-lg p-8 text-center hover:border-primary/40 hover:bg-accent transition-colors">
                        <input
                          type="file"
                          accept="image/*"
                          onChange={handleFileSelect}
                          className="hidden"
                          id="icon-upload"
                        />
                        <label htmlFor="icon-upload" className="cursor-pointer flex flex-col items-center justify-center">
                          <Plus className="text-4xl text-muted-foreground mb-4" />
                          <p className="text-muted-foreground">点击选择图片文件</p>
                          <p className="text-xs text-muted-foreground mt-2">支持 JPG、PNG 格式, 最大 3MB</p>
                        </label>
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {/* 裁剪区域 */}
                      <div className="relative h-68 bg-black rounded-lg overflow-hidden">
                        {imageSrc && (
                          <Cropper
                            image={imageSrc}
                            crop={crop}
                            zoom={zoom}
                            rotation={rotation}
                            aspect={1}
                            cropShape="rect"
                            onCropChange={setCrop}
                            onZoomChange={setZoom}
                            onCropComplete={onCropComplete}
                            showGrid={true}
                            minZoom={0.5}
                            maxZoom={3}
                          />
                        )}
                      </div>

                      {/* 控制面板 */}
                      <div className="space-y-4">
                        <div className="space-y-2">
                          <Label className="text-sm text-foreground">缩放: {Math.round(zoom * 100)}%</Label>
                          <Slider
                            value={[zoom]}
                            onValueChange={(value) => setZoom(value[0])}
                            min={0.5}
                            max={3}
                            step={0.1}
                            className="w-full"
                          />
                        </div>
                      </div>
                      <div className="flex justify-between">
                        <Button
                          variant="outline"
                          onClick={handleBackToSelect}
                          disabled={isUploading}
                        >
                          重新选择
                        </Button>
                        <Button
                          onClick={handleCropUpload}
                          disabled={!croppedAreaPixels || isUploading}
                        >
                          {isUploading ? '上传中...' : '确认上传'}
                        </Button>
                      </div>
                    </div>
                  )}
                </TabsContent>
              </Tabs>
            </div>
          </DialogContent>
        </Dialog>
      </DialogContent>
    </Dialog>
  )
} 