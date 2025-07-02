import React, { useState, useEffect, useRef, forwardRef, useImperativeHandle, memo, Component } from 'react';
import { Modal, Button, Select, Space, Image, Alert } from 'antd';
import {
  DownloadOutlined,
  ZoomInOutlined,
  ZoomOutOutlined,
  ReloadOutlined,
  EditOutlined,
  EyeOutlined,
  PictureOutlined,
  ExclamationCircleOutlined
} from '@ant-design/icons';
import { debounce } from 'lodash-es';
import ReactEcharts from 'echarts-for-react';
import { TransformWrapper, TransformComponent } from 'react-zoom-pan-pinch';
import Loading from '../loading-square';
import './style.css';
import '@ant-design/v5-patch-for-react-19';
import { v4 as uuidv4 } from 'uuid'
import { EChartsOption } from 'echarts';
import 'echarts-gl'
import { themeOptions } from '../echarts-block/theme';


interface EChartsEditorProps {
  visible: boolean;
  onClose: () => void;
  initialOption?: any;
  onSave?: (option: any) => void;
  inittheme?: string;
}

export interface EChartsEditorRef {
  setOption: (option: any) => void;
  getOption: () => any;
}

interface ErrorBoundaryState {
  hasError: boolean;
}

// 错误边界组件
class ErrorBoundary extends Component<React.PropsWithChildren<any>, ErrorBoundaryState> {
  constructor(props: React.PropsWithChildren<any>) {
    super(props);
    this.state = { hasError: false }; // 初始化 state
  }

  componentDidCatch() {
    this.setState({ hasError: true }); // 捕获错误并更新 state
    // Error handling
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="text-red-500 text-2xl flex align-middle justify-center">
          <Alert
              message="语法出现错误，无法解析渲染"
              type="error"
              showIcon
              icon={<ExclamationCircleOutlined />}
            />
        </div>
      );
    }

    return this.props.children; // 正常渲染子组件
  }
}






const EChartsEditor = forwardRef<EChartsEditorRef, EChartsEditorProps>(
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  ({ visible, onClose, initialOption = {}, onSave, inittheme = 'light' }, ref) => {
    const [option, setOption] = useState<EChartsOption | null>(null);
    const [jsonInput, setJsonInput] = useState<string>(JSON.stringify(initialOption, null, 2));
    const [isJsonValid, setIsJsonValid] = useState<boolean>(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(false);
    const [theme, setTheme] = useState(inittheme);
    const [imgVisible, setImgVisible] = useState(false);
    const [imgUrl, setImgUrl] = useState<string | null>(null);
    const echartsRef = useRef<ReactEcharts>(null);
    const transformRef = useRef<any>(null);



  
    // 暴露方法给外部
    useImperativeHandle(ref, () => ({
      setOption: (newOption: any) => {
        setOption(newOption);
        setJsonInput(JSON.stringify(newOption, null, 2));
      },
      getOption: () => option,
    }));

    // 初始化时设置option
    useEffect(() => {
      setTheme(inittheme)
      setLoading(true)
      setIsJsonValid(true)
      try {
        setJsonInput(JSON.stringify(initialOption, null, 2));
      } catch {
        setIsJsonValid(false)
        setLoading(false)
      }
      try {
        setOption(initialOption);
        setLoading(false)
        setIsJsonValid(true)
      } catch {
        setIsJsonValid(true)
        setLoading(false)
      }
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [initialOption]);

    // 处理JSON输入变化
    const handleJsonChange = debounce((value: string) => {
      try {
        const parsed = JSON.parse(value);

        // 检查 parsed 是否为非空对象
        if (parsed === null || typeof parsed !== 'object' || Array.isArray(parsed)) {
          setIsJsonValid(false);
          return;
        }

        setOption(parsed as EChartsOption);
        setIsJsonValid(true);

      } catch {
        setIsJsonValid(false);
      }
    }, 300);

    // 生成图表图片URL
    const generateImageUrl = () => {
      if (echartsRef.current) {
        const echartsInstance = echartsRef.current.getEchartsInstance();
        const dataUrl = echartsInstance.getDataURL({
          type: 'png',
          pixelRatio: 2,
          backgroundColor: '#fff'
        });
        setImgUrl(dataUrl);
        return dataUrl;
      }
      return null;
    };

    // 下载图表为PNG
    const handleDownload = () => {
      const url = generateImageUrl();
      if (url) {
        const link = document.createElement('a');
        link.href = url;
        const imagename = uuidv4();
        link.download = `chart-${imagename}.png`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
      }
    };

    // 缩放控制函数
    const handleZoomIn = () => {
      if (transformRef.current) {
        transformRef.current.zoomIn();
      }
    };

    const handleZoomOut = () => {
      if (transformRef.current) {
        transformRef.current.zoomOut();
      }
    };

    const handleResetTransform = () => {
      if (transformRef.current) {
        transformRef.current.resetTransform();
      }
    };

    return (
      <Modal
        title='图表编辑器'
        open={visible}
        onCancel={onClose}
        width='75vw'
        className='echarts-editor-modal'
        footer={null}
        centered
        mask
      >
        <div className='echarts-editor-container'>
          <div className='editor-header'>
            <Space size='small'>
              <span className='font-bold font-mono'>主题:</span>
              <Select
                value={theme}
                onChange={setTheme}
                style={{ width: 120 }}
                options={themeOptions}
                size='small'
              />

            </Space>
            <Space>
              <Button
                icon={<PictureOutlined />}
                onClick={() => {
                  generateImageUrl()
                  setImgVisible(true)
                }}
                size='small'
              >
                图片预览
              </Button>
              <Button
                icon={<DownloadOutlined />}
                onClick={handleDownload}
                size='small'
              >
                下载
              </Button>
            </Space>
          </div>

          <div className='editor-content'>
            <div className='code-editor'>
              <div className='editor-toolbar'>
                <EditOutlined /> 内容配置
              </div>

              <textarea
                value={jsonInput}
                onChange={(e) => {
                  setJsonInput(e.target.value)
                  handleJsonChange(e.target.value)
                }}
                placeholder='输入 ECharts 配置...'
                spellCheck={false}
                className='code-input scrollbar-none'
                rows={15}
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
                ) : !isJsonValid ? (
                  <div className='error-state'> 
                  <Alert
                    message="输入 JSON 格式错误！"
                    type="error"
                    showIcon
                    icon={<ExclamationCircleOutlined />}
                  />
                  </div>
                ) : (
                  <>
                    <TransformWrapper
                      ref={transformRef}
                      minScale={0.1}
                      maxScale={8}
                      initialScale={1}
                      centerOnInit={true}
                      wheel={{ disabled: true }}
                      doubleClick={{ disabled: true }}
                      panning={{allowLeftClickPan:false ,allowMiddleClickPan: true }} 
                    >
                      {({ }) => (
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
                              <ErrorBoundary>
                                <ReactEcharts
                                  ref={echartsRef}
                                  option={option}
                                  theme={theme}
                                  style={{ height: '100%', width: '100%' }}
                                  notMerge={true}
                                  lazyUpdate={true}
                                  opts={{ renderer: 'canvas' }}
                                  onEvents={{
                                    error: (err: {
                                      message:
                                      | boolean
                                      | ((prevState: boolean) => boolean)
                                    }) => {
                                      setError(err.message)
                                      // console.log(err)
                                    },
                                  }}
                                />
                              </ErrorBoundary>
                            </div>

                          </TransformComponent>
                          <div className='zoom-controls'>
                            <Button
                              size='small'
                              icon={<ZoomInOutlined />}
                              onClick={handleZoomIn}
                            />
                            <Button
                              size='small'
                              icon={<ZoomOutOutlined />}
                              onClick={handleZoomOut}
                            />
                            <Button
                              size='small'
                              icon={<ReloadOutlined />}
                              onClick={handleResetTransform}
                            />
                          </div>
                        </>
                      )}
                    </TransformWrapper>
                    {imgUrl && (
                      <Image
                        style={{ display: 'none' }}
                        src={imgUrl}
                        preview={{
                          visible: imgVisible,
                          onVisibleChange: (value) => {
                            setImgVisible(value)
                          },
                        }}
                      />
                    )}
                  </>
                )}
              </div>
            </div>
          </div>
        </div>
      </Modal>
    )
  }
);

EChartsEditor.displayName = 'EChartsEditor';

export default memo(EChartsEditor);