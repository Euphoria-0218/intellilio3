import React from 'react';
import { ExclamationCircleFilled } from '@ant-design/icons';

interface ErrorAlertProps {
  errorMessage: string;
  className?: string;
}

const UploadErrorIndicator: React.FC<ErrorAlertProps> = ({ errorMessage, className }) => {
  return (
    <div className={`absolute w-full p-1 inset-0 bg-white/40 bg-opacity-30 flex items-center justify-center ${className || ''}`}>
      <div className="relative h-full w-full flex flex-col items-center justify-center px-3 bg-red-50/90 border border-red-200 rounded-md shadow-sm">
        <div className="flex items-center text-red-500">
          <ExclamationCircleFilled className="text-red-500 text-base" />
        </div>
        <div className="text-[10px] text-red-500 text-center font-bold break-words mt-1">
          {errorMessage}
        </div>
      </div>
    </div>
  );
};

export default UploadErrorIndicator;