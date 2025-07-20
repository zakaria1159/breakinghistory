import React from 'react';
import { RefreshCw } from 'lucide-react';

interface StatusNotificationsProps {
  renderingVideo: string;
  copiedText: string;
  error: string;
}

export const StatusNotifications: React.FC<StatusNotificationsProps> = ({
  renderingVideo,
  copiedText,
  error
}) => {
  return (
    <>
      {/* Render status */}
      {renderingVideo && (
        <div className="fixed bottom-4 right-4 bg-purple-100 text-purple-800 px-4 py-2 rounded-md shadow-lg z-50">
          <div className="flex items-center gap-2">
            <RefreshCw className="w-4 h-4 animate-spin" />
            Rendering professional video...
          </div>
        </div>
      )}

      {/* Copy feedback */}
      {copiedText && (
        <div className="fixed bottom-4 right-4 bg-green-100 text-green-800 px-4 py-2 rounded-md shadow-lg z-50">
          {copiedText} copied to clipboard!
        </div>
      )}

      {/* Error Display */}
      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-md mb-4">
          {error}
        </div>
      )}
    </>
  );
};