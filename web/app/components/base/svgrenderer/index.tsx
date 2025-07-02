import { useEffect, useState } from 'react';
import { Alert } from 'antd';
import { v4 as uuidv4 } from 'uuid';
import { ExclamationCircleOutlined } from '@ant-design/icons';
import ImageView from '../image-view';

// 定义 Props 类型
interface SVGRendererProps {
    content: string; // 明确指定 content 为字符串类型
}

export const SVGRenderer: React.FC<SVGRendererProps> = ({ content }) => {
    const [imagePreview, setImagePreview] = useState<string>(''); // 明确 imagePreview 为字符串类型
    const [error, setError] = useState<boolean>(false); // 明确 error 为布尔类型
    const [loading, setLoading] = useState<boolean>(false); // 明确 loading 为布尔类型

    const svgToDataURL = (svgElement: Element): string => {
        const svgString = new XMLSerializer().serializeToString(svgElement);
        const base64String = Buffer.from(svgString).toString('base64');
        return `data:image/svg+xml;base64,${base64String}`;
    };



    useEffect(() => {
        if (!content) return; // 检查 content 是否为空
        setError(false);
        setLoading(true); // 开始加载时设置 loading 为 true
        try {
            const parser = new DOMParser();
            const svgDoc = parser.parseFromString(content, 'image/svg+xml');
            const svgElement = svgDoc.documentElement;
            if (!(svgElement instanceof SVGElement)) {
                throw new Error('Invalid SVG content');
            }
            setImagePreview(svgToDataURL(svgElement as Element));
            setError(false); // 渲染成功时清除错误状态
        } catch {
            // console.error('SVG解析失败:', e);
            setError(true); // 设置错误状态
        } finally {
            setLoading(false); // 加载完成后关闭 loading 状态
        }
    }, [content]);

    return (
        <>
            {!loading && !error && imagePreview &&
                <div className='flex items-center justify-center bg-white/50 p-6 w-full h-full'>
                    <ImageView className='min-w-[15vw] min-h-[15vh] p-4' src={imagePreview} showDownload={true} downloadName={`svg-preview-${uuidv4()}.png`} />
                </div>

            }
            {error && !loading && (
                <div className="flex items-center justify-center bg-white/50 p-6">
                    <Alert
                        message="SVG渲染错误"
                        type="error"
                        showIcon
                        icon={<ExclamationCircleOutlined />}
                    />
                </div>
            )}
        </>
    );
};

export default SVGRenderer;