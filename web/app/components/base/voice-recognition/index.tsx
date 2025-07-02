'use client'

import React, { Component } from 'react'
import { Button } from '@/app/components/ui/button'
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/app/components/ui/tooltip'
import AudioService from '@/service/audio/audio'
import { Loader2, Mic } from 'lucide-react'

interface VoiceRecognitionProps {
  onTextRecognized?: (text: string) => void
  onError?: (error: string) => void
  onStatusChange?: (status: { isRecording: boolean; isProcessing: boolean; duration: number }) => void
  className?: string
  maxDuration?: number
  size?: 'sm' | 'lg' | 'default'
}

interface VoiceRecognitionState {
  isRecording: boolean
  isProcessing: boolean
  audioLevels: number[]
  duration: number
}

class VoiceRecognition extends Component<VoiceRecognitionProps, VoiceRecognitionState> {
  private mediaRecorderRef: MediaRecorder | null = null
  private audioChunksRef: Blob[] = []
  private timerRef: NodeJS.Timeout | null = null
  private streamRef: MediaStream | null = null
  private audioContextRef: AudioContext | null = null
  private analyserRef: AnalyserNode | null = null
  private animationRef: number | null = null
  private preferredFormat: string = ''

  constructor(props: VoiceRecognitionProps) {
    super(props)
    this.state = {
      isRecording: false,
      isProcessing: false,
      audioLevels: new Array(5).fill(0),
      duration: 0
    }
    
    this.detectAudioFormat()
  }

  componentWillUnmount() {
    this.cleanup()
  }

  // 检测浏览器支持的音频格式
  private detectAudioFormat = () => {
    const formats = [
      'audio/webm;codecs=opus',
      'audio/mp4;codecs=mp4a.40.2', 
      'audio/ogg;codecs=opus',
      'audio/webm',
      'audio/mp4',
      'audio/ogg'
    ]

    for (const format of formats) {
      try {
        if (MediaRecorder.isTypeSupported(format)) {
          this.preferredFormat = format
          break
        }
      } catch {
        // 继续尝试下一个格式
      }
    }

    if (!this.preferredFormat) {
      this.preferredFormat = ''
    }
  }

  // 获取文件扩展名
  private getFileExtension = (mimeType: string): string => {
    if (mimeType.includes('mp4')) return 'mp4'
    if (mimeType.includes('ogg')) return 'ogg'
    if (mimeType.includes('wav')) return 'wav'
    if (mimeType.includes('webm')) return 'webm'
    return 'webm'
  }

  // 分析音频并更新波形
  private analyzeAudio = () => {
    if (!this.analyserRef) return

    const bufferLength = this.analyserRef.frequencyBinCount
    const dataArray = new Uint8Array(bufferLength)
    this.analyserRef.getByteFrequencyData(dataArray)

    // 分频段分析，不同频段给予不同权重
    const segmentSize = Math.floor(bufferLength / 5)
    const levels = []
    
         // 计算总体音频活动水平
     let totalActivity = 0
     for (let i = 0; i < bufferLength; i++) {
       totalActivity += dataArray[i]
     }
     const averageActivity = totalActivity / bufferLength
     const isActive = averageActivity > 5 // 判断是否有明显的音频输入
     
     // 为不同频段设置权重（低频、中低频、中频、中高频、高频）
     const frequencyWeights = [1.2, 1.8, 2.5, 1.8, 1.2] // 中频权重最高
     
     for (let i = 0; i < 5; i++) {
       const start = i * segmentSize
       const end = Math.min(start + segmentSize, bufferLength)
       
       // 计算该频段的平均能量
       let segmentTotal = 0
       for (let j = start; j < end; j++) {
         segmentTotal += dataArray[j]
       }
       const segmentAverage = segmentTotal / (end - start)
       
       let targetLevel = 0.05 // 默认平静状态
       
       if (isActive && segmentAverage > 2) {
         // 有声音时：应用频段权重和敏感度
         const weighted = segmentAverage * frequencyWeights[i]
         const normalized = Math.min(1, weighted / 60) // 提高敏感度
         
         // 添加一些随机波动让波形更灵动
         const randomFactor = 0.9 + Math.random() * 0.3 // 0.9-1.2的随机变化
         targetLevel = Math.max(0.1, Math.min(1, normalized * randomFactor))
       }
       
       // 快速响应和平滑过渡
       const currentLevel = this.state.audioLevels[i] || 0.05
       const responsiveness = isActive ? 0.7 : 0.9 // 有声音时响应更快，无声音时恢复更快
       const smoothedLevel = currentLevel * (1 - responsiveness) + targetLevel * responsiveness
       
       levels.push(smoothedLevel)
     }



    this.setState({ audioLevels: levels })

    // 使用更可靠的方式检查是否应该继续
    if (this.analyserRef && this.streamRef && this.streamRef.active) {
      this.animationRef = requestAnimationFrame(this.analyzeAudio)
    }
  }

  // 开始录音
  private startRecording = async () => {
    try {
      this.setState({ duration: 0 })
      
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        throw new Error('您的浏览器不支持录音功能')
      }

      // 获取麦克风权限
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          sampleRate: 16000,
          channelCount: 1,
          echoCancellation: true,
          noiseSuppression: true
        }
      })
      
      this.streamRef = stream
      this.audioChunksRef = []

      // 创建音频分析器
      this.audioContextRef = new (window.AudioContext || (window as any).webkitAudioContext)()
      this.analyserRef = this.audioContextRef.createAnalyser()
      this.analyserRef.fftSize = 256
      this.analyserRef.smoothingTimeConstant = 0.1 // 更快的响应
      
      const source = this.audioContextRef.createMediaStreamSource(stream)
      source.connect(this.analyserRef)

      // 创建MediaRecorder
      const mediaRecorder = new MediaRecorder(
        stream, 
        this.preferredFormat ? { mimeType: this.preferredFormat } : {}
      )
      
      this.mediaRecorderRef = mediaRecorder

      // 监听录音数据
      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          this.audioChunksRef.push(event.data)
        }
      }

      // 录音结束处理
      mediaRecorder.onstop = async () => {
        try {
          this.setState({ isProcessing: true })
          
          const actualMimeType = mediaRecorder.mimeType || this.preferredFormat || 'audio/webm'
          const audioBlob = new Blob(this.audioChunksRef, { type: actualMimeType })
          const extension = this.getFileExtension(actualMimeType)
          const audioFile = new File([audioBlob], `recording.${extension}`, { type: actualMimeType })
          
          // 调用语音识别服务
          const text = await AudioService.asrInstant(audioFile)
          this.props.onTextRecognized?.(text)
          
        } catch (err) {
          const errorMessage = err instanceof Error ? err.message : '语音识别失败'
          this.props.onError?.(errorMessage)
        } finally {
          this.setState({ isProcessing: false }, () => {
            this.props.onStatusChange?.({ 
              isRecording: false, 
              isProcessing: false, 
              duration: this.state.duration 
            })
          })
        }
      }

      // 开始录音和音频分析
      mediaRecorder.start(100)
      
      this.setState({ isRecording: true }, () => {
        this.analyzeAudio()
        this.props.onStatusChange?.({ 
          isRecording: true, 
          isProcessing: false, 
          duration: 0 
        })
      })

      // 设置定时器
      this.timerRef = setInterval(() => {
        this.setState(prevState => {
          const newDuration = prevState.duration + 1
          if (newDuration >= (this.props.maxDuration || 60)) {
            this.stopRecording()
          }
          return { duration: newDuration }
        })
      }, 1000)

    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : '无法访问麦克风'
      this.props.onError?.(errorMessage)
    }
  }

  // 停止录音
  private stopRecording = () => {
    if (this.mediaRecorderRef && this.state.isRecording) {
      this.mediaRecorderRef.stop()
      this.setState({ isRecording: false, audioLevels: new Array(5).fill(0) }, () => {
        this.props.onStatusChange?.({ 
          isRecording: false, 
          isProcessing: true, 
          duration: this.state.duration 
        })
      })
      this.cleanup()
    }
  }

  // 清理资源
  private cleanup = () => {
    if (this.timerRef) {
      clearInterval(this.timerRef)
      this.timerRef = null
    }
    
    if (this.animationRef) {
      cancelAnimationFrame(this.animationRef)
      this.animationRef = null
    }
    
    if (this.streamRef) {
      this.streamRef.getTracks().forEach(track => track.stop())
      this.streamRef = null
    }

    if (this.audioContextRef) {
      this.audioContextRef.close()
      this.audioContextRef = null
    }

    this.analyserRef = null
  }

  // 处理按钮点击
  private handleClick = () => {
    if (this.state.isRecording) {
      this.stopRecording()
    } else {
      this.startRecording()
    }
  }

  // 渲染波形或图标
  private renderButtonContent = () => {
    const { isRecording, isProcessing, audioLevels } = this.state

    if (isProcessing) {
      return (
        <Loader2 className="w-6 h-6 text-muted-foreground animate-spin" />
      )
    }

    if (isRecording) {
      return (
        <div className="flex items-center justify-center space-x-0.5">
          {audioLevels.map((level, i) => (
            <div
              key={i}
              className="bg-blue-500 rounded-full w-0.5 transition-all duration-50"
              style={{
                height: `${3 + level * 14}px`, // 静止时2px，最高20px
                minHeight: '2px'
              }}
            />
          ))}
        </div>
      )
    }

    return (
        <Mic className="w-6 h-6" />
    )
  }

  // 获取tooltip文本
  private getTooltipText = () => {
    const { isRecording, isProcessing } = this.state
    
    if (isProcessing) {
      return '正在识别语音...'
    }
    if (isRecording) {
      return '点击停止'
    }
    return '点击开始语音输入'
  }

  render() {
    const {  size = 'default' } = this.props
    const { isRecording, isProcessing } = this.state

    return (
      <TooltipProvider>
        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              size={size}
              variant="iconOnly"
              onClick={this.handleClick}
              disabled={isProcessing}
              className={`size-8 flex items-center justify-center ${
              isRecording 
                  ? 'border-blue-500 bg-blue-50 hover:bg-blue-100 dark:bg-blue-950/20 dark:hover:bg-blue-950/30' 
                  : ''
              }`}
            >
              {this.renderButtonContent()}
            </Button>
          </TooltipTrigger>
          <TooltipContent>
            <p>{this.getTooltipText()}</p>
          </TooltipContent>
        </Tooltip>
      </TooltipProvider>
    )
  }
}

export default VoiceRecognition 