import React from 'react';

interface UploadProgress {
  loaded: number;
  total: number;
}

interface ProgressIndicatorProps {
  uploadProgress: UploadProgress;
}

const ProgressIndicator: React.FC<ProgressIndicatorProps> = ({ uploadProgress }) => {
  const progressPercentage = Math.round((uploadProgress.loaded / uploadProgress.total) * 100);
  const rotationDegrees = 360 * (uploadProgress.loaded / uploadProgress.total);

  return (
    <div className="absolute inset-0 bg-gray-500 bg-opacity-30 flex items-center justify-center">
      <div className="relative w-10 h-10">
        <div 
          className="absolute inset-0 rounded-full border-4 border-gray-300"
          style={{
            clipPath: `polygon(0 0, 100% 0, 100% 100%, 0 100%)`,
          }}
        />
        <div 
          className="absolute inset-0 rounded-full border-4 border-white"
          style={{
            clipPath: `polygon(0 0, 100% 0, 100% 100%, 0 100%)`,
            transform: `rotate(${rotationDegrees}deg)`,
          }}
        />
        <div className="absolute inset-0 flex items-center justify-center text-white text-xs font-bold">
          {progressPercentage}%
        </div>
      </div>
    </div>
  );
};

export default ProgressIndicator;