import React, {
    useState,
    useEffect,
    forwardRef,
    useImperativeHandle,
    useCallback,
} from 'react'
import mermaid from 'mermaid'
import { Button, Modal, Select, Space, Image, Alert } from 'antd'
import { v4 as uuidv4 } from 'uuid'
import {
    DownloadOutlined,
    EyeOutlined,
    CodeOutlined,
    PictureOutlined,
    ReloadOutlined,
    ZoomInOutlined,
    ZoomOutOutlined,
    ExclamationCircleOutlined,
} from '@ant-design/icons'
import { TransformWrapper, TransformComponent } from 'react-zoom-pan-pinch'
import './style.css' // 自定义样式
import Loading from '../loading-square'
import { debounce } from 'lodash-es';
import '@ant-design/v5-patch-for-react-19';

interface MermaidEditorProps {
    visible: boolean
    onClose: () => void
    initialCode?: string
    onSave?: (code: string) => void
}

export interface MermaidEditorRef {
    setCode: (code: string) => void
    getCode: () => string
}

const svgToBase64url = async (svgGraph: string) => {
    const svgBytes = new TextEncoder().encode(svgGraph)
    const blob = new Blob([svgBytes], { type: 'image/svg+xml;charset=utf-8' })
    return URL.createObjectURL(blob)
}

// 为组件设置显示名称
const MermaidEditor = forwardRef<MermaidEditorRef, MermaidEditorProps>(
    ({ visible, onClose, initialCode = '', onSave }, ref) => {
        const [code, setCode] = useState(initialCode)
        const [svg, setSvg] = useState('')
        const [loading, setLoading] = useState(false)
        const [error, setError] = useState(false)
        const [theme, setTheme] = useState<
            'default' | 'dark' | 'forest' | 'neutral' | 'base'
        >('default')
        const [imgvisible, setimgVisible] = useState(false)
        const [look, setLook] = useState<'classic' | 'handDrawn'>('classic')
        const [svgurl, setsvgurl] = useState<string | null>(null)

        // 主题选项
        const themeOptions = [
            { label: '默认', value: 'default' },
            { label: '浅灰', value: 'neutral' },
            { label: '基础', value: 'base' },
            { label: '暗黑', value: 'dark' },
            { label: '森绿', value: 'forest' },
        ]

        const lookOptions = [
            { label: '经典', value: 'classic' },
            { label: '手绘', value: 'handDrawn' },
        ]

        const handleLookChange = (value: string) => {
            setLook(value as any)
        }
        function cleanUpSvgCode(svgCode: string): string {
            return svgCode.replaceAll('<br>', '<br/>')
        }

        // 暴露方法给外部
        useImperativeHandle(ref, () => ({
            setCode: (newCode: string) => {
                setCode(newCode)
                renderMermaid(newCode)
            },
            getCode: () => code,
        }))

        // 初始化 Mermaid
        useEffect(() => {
            mermaid.initialize({
                startOnLoad: false,
                theme,
                look,
                suppressErrorRendering: true,
                flowchart: {
                    htmlLabels: true,
                    useMaxWidth: false,
                },
            })
        }, [theme, look])

        const renderMermaid = useCallback(
            async (PrimitiveCode: string) => {
                setLoading(true)
                if (!PrimitiveCode.trim()) {
                    setSvg('')
                    setLoading(false)
                    // setError(true);
                    return
                }

                try {
                    if (typeof window !== 'undefined') {
                        const svgGraph = await mermaid.render(
                            'mermaid-diagram',
                            PrimitiveCode
                        )
                        const cleanedSvg = cleanUpSvgCode(svgGraph.svg) // 先清理代码
                        setSvg(cleanedSvg)
                        setsvgurl(await svgToBase64url(cleanedSvg))
                        setError(false)
                        setLoading(false)
                    }
                } catch {
                    if (PrimitiveCode === code) {
                        setError(true)
                        setLoading(false)
                    }
                }
            },
            [code]
        )
        const savecode = (code: string) => {
            if (onSave && typeof onSave === 'function') {
                onSave(code)
            }
        }


        const debouncedrenderMermaid = debounce(renderMermaid, 250)
        const debouncedsavecode = debounce(savecode, 250)

        // 代码变化时重新渲染
        useEffect(() => {
            if (visible) {
                debouncedrenderMermaid(code)
                debouncedsavecode(code)
            }
            // eslint-disable-next-line react-hooks/exhaustive-deps
        }, [code, renderMermaid, visible, theme, look])

        // 下载 SVG
        const handleDownload = (svgString: string | null) => {
            if (!svgString) {
                return
            }
            const parser = new DOMParser()
            const svgDoc = parser.parseFromString(svgString, 'image/svg+xml')
            const svgElement = svgDoc.documentElement

            let width = 300
            let height = 300

            const widthAttr = svgElement.getAttribute('width')
            const heightAttr = svgElement.getAttribute('height')

            if (widthAttr) {
                const parsedWidth = parseFloat(widthAttr)
                if (!isNaN(parsedWidth)) {
                    width = parsedWidth
                }
            }

            if (heightAttr) {
                const parsedHeight = parseFloat(heightAttr)
                if (!isNaN(parsedHeight)) {
                    height = parsedHeight
                }
            }

            const canvas = document.createElement('canvas')
            canvas.width = width
            canvas.height = height
            const context = canvas.getContext('2d')

            if (context) {
                const img = document.createElement('img')
                img.onload = () => {
                    context.drawImage(img, 0, 0, width, height)
                    const dataUrl = canvas.toDataURL('image/png')
                    const link = document.createElement('a')
                    link.href = dataUrl
                    const imagename = uuidv4()
                    link.download = `${imagename}.png`
                    document.body.appendChild(link)
                    link.click()
                    document.body.removeChild(link)
                }
                img.src = `data:image/svg+xml;utf8,${encodeURIComponent(svgString)}`
            }
        }

        return (
            <Modal
                title='流程图编辑器'
                open={visible}
                onCancel={onClose}
                footer={null}
                width={'80vw'}
                style={{ top: '8vh' }}
                className='mermaid-editor-modal'
                destroyOnClose={true}
            >
                <div className={`mermaid-editor-container`}>
                    <div className='editor-header'>
                        <Space size='small'>
                            <span className='font-bold font-mono'>主题:</span>

                            <Select
                                value={theme}
                                onChange={setTheme}
                                options={themeOptions}
                                size='small'
                            />
                            <span className='font-bold font-mono'>风格:</span>
                            <Select
                                options={lookOptions}
                                onChange={handleLookChange}
                                value={look}
                                size='small'
                            />
                        </Space>
                        <Space>
                            <Button
                                icon={<PictureOutlined />}
                                onClick={() => setimgVisible(true)}
                                size='small'
                            >
                                图片预览
                            </Button>
                            <Button
                                icon={<DownloadOutlined />}
                                onClick={() => handleDownload(svg)}
                                size='small'
                            >
                                下载
                            </Button>
                        </Space>
                    </div>

                    <div className='editor-content'>
                        <div className='code-editor'>
                            <div className='editor-toolbar'>
                                <CodeOutlined /> 内容代码
                            </div>

                            <textarea
                                value={code}
                                onChange={(e) => setCode(e.target.value)}
                                placeholder='输入 Mermaid 代码...'
                                spellCheck='false'
                                className='code-input scrollbar-none'
                            />

                        </div>

                        <div className='preview-container'>
                            <div className='editor-toolbar'>
                                <EyeOutlined /> 实时预览
                            </div>
                            <div className='preview-content'>
                                {loading ? (
                                    <div className='loading-state'>
                                        <Loading />
                                    </div>
                                ) : error ? (
                                    <div className='error-state'>
                                        <Alert
                                            message="图表渲染错误，请检查输入！"
                                            type="error"
                                            showIcon
                                            icon={<ExclamationCircleOutlined />}
                                        />
                                    </div>
                                ) : svg && svgurl ? (
                                    <>
                                        <TransformWrapper
                                            minScale={0.1}
                                            maxScale={8}
                                            initialScale={1}
                                            wheel={{ step: 0.1 }}
                                            doubleClick={{ disabled: true }}
                                        >
                                            {({ zoomIn, zoomOut, resetTransform }) => (
                                                <>
                                                    <TransformComponent
                                                        wrapperStyle={{
                                                            width: '100%',
                                                            height: '100%',
                                                        }}
                                                        contentStyle={{
                                                            width: '100%',
                                                            height: '100%',
                                                            display: 'flex',
                                                            justifyContent: 'center',
                                                            alignItems: 'center',
                                                        }}
                                                    >
                                                        <div className='w-full h-full p-2 flex items-center justify-center'>
                                                            <img
                                                                src={svgurl}
                                                                alt='mermaid diagram'
                                                                className='max-w-full max-h-full object-contain'
                                                                draggable={false}
                                                                style={{ aspectRatio: '4/3' }}
                                                            />
                                                        </div>
                                                    </TransformComponent>
                                                    <div className='zoom-controls'>
                                                        <Button
                                                            size='small'
                                                            icon={<ZoomInOutlined />} // 使用已导入的图标
                                                            onClick={() => zoomIn()}
                                                        />
                                                        <Button
                                                            size='small'
                                                            icon={<ZoomOutOutlined />} // 使用已导入的图标
                                                            onClick={() => zoomOut()}
                                                        />
                                                        <Button
                                                            size='small'
                                                            icon={<ReloadOutlined />} // 使用已导入的图标
                                                            onClick={() => resetTransform()}
                                                        />
                                                    </div>
                                                </>
                                            )}
                                        </TransformWrapper>
                                        {svgurl && (
                                            <Image
                                                style={{ display: 'none' }}
                                                src={svgurl}
                                                preview={{
                                                    visible: imgvisible,
                                                    onVisibleChange: (value) => {
                                                        setimgVisible(value)
                                                    },
                                                }}
                                            />
                                        )}
                                    </>
                                ) : (
                                    <div className='empty-state'>
                                        输入 Mermaid 代码后预览将显示在这里
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            </Modal>
        )
    }
)

// 设置组件显示名称
MermaidEditor.displayName = 'MermaidEditor'

export default MermaidEditor
