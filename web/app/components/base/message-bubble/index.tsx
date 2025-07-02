import { useState } from'react';
import Markdown from '../markdown/markdown';
import { ClipboardDocumentCheckIcon, ClipboardDocumentListIcon } from "@heroicons/react/24/outline";
import '@ant-design/v5-patch-for-react-19';
import {  message } from 'antd';

interface Message {
    id: string;
    content: string;
    role: 'user' | 'assistant';
    timestamp: number;
    status?: 'loading' | 'error';
  }
  
export function MessageBubble({ inputmessage, ref }: { inputmessage: Message; ref: React.Ref<HTMLDivElement> }) {
    const isUser = inputmessage?.role === 'user';
    const isLoading = inputmessage?.status === 'loading';
    const isError = inputmessage?.status === 'error';
    const [isHovered, setIsHovered] = useState(false);
    const [copied, setCopied] = useState(false);
    const userAvatar = '/logo/logo.png';
    const assistantAvatar = '/logo/deepseek.png';

    const [messageApi, contextHolder] = message.useMessage();

  
    const copyToClipboard = () => {
      try{
        setCopied(true)
        navigator.clipboard?.writeText(inputmessage.content).then(() => {
          messageApi.success('复制成功')
        }).catch(() => {
          setCopied(false)
          messageApi.error('复制失败')
        });
        setTimeout(() => {
          setCopied(false)
        }, 1000);

      }catch{
        setCopied(false)
        messageApi.error('复制失败')
      }

    };
    
    return (
      <>
      {contextHolder}
      <div
        ref={ref}
        className={`flex items-start ${isUser? 'justify-end' : 'justify-start'}`}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
      >
        {!isUser && (
          <img
            src={assistantAvatar}
            alt="Assistant Avatar"
            className="w-8 h-8 rounded-full mr-2"
          />
        )}
        <div
          style={{ wordBreak: 'break-all' }}
          className={`relative max-w-[80%] p-3 rounded-lg ${
            isUser
            ? 'bg-blue-100 text-white font-medium'
              : 'bg-white border border-gray-200 font-medium'
          } ${isError? 'bg-red-100 border-red-500 text-red-700' : ''}`}
        >
          <div className='font-medium'>
            <Markdown value={inputmessage.content} />
          </div>
        </div>
        {!isLoading && !isUser && isHovered &&(
          <div className={`'justify-end ml-0.5 mt-0.5' }`}>
            <button
              onClick={copyToClipboard}
              className="text-gray-600  p-0.1 rounded-md  hover:text-gray-500 hover:bg-gray-200 focus:outline-none "
            >                    <ClipboardDocumentListIcon
                      className={`transition-all w-6 h-6
                      ${copied ? "scale-0 hidden" : "scale-100"}
                    `}
                    />
                    <ClipboardDocumentCheckIcon
                      className={`transition-all w-6 h-6 ${
                        copied ? "scale-100 " : "scale-0 hidden" 
                      }`}
                    />
            </button>
          </div>
        )}
        {isUser && (
          <img
            src={userAvatar}
            alt="User Avatar"
            className="w-8 h-8 rounded-full ml-2"
          />
        )}
      </div>
      </>
    );
  }