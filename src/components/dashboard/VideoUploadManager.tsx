// components/VideoUploadManager.tsx - Manual Video Upload System
import React, { useState, useRef } from 'react';
import { FullEvent } from '@/components/types/dashboard';

interface VideoUploadManagerProps {
  event: FullEvent;
  onUpdateEvent: (eventId: string, updates: Partial<FullEvent>) => void;
}

interface EventVideo {
  id: string;
  url: string;
  isMain: boolean;
  prompt?: string;
  uploadedAt: string;
  fileName: string;
  fileSize: number;
  duration?: number;
}

export const VideoUploadManager: React.FC<VideoUploadManagerProps> = ({
  event,
  onUpdateEvent
}) => {
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Get current videos (with migration from legacy)
  const getCurrentVideos = (): EventVideo[] => {
    // New system - videos array
    if (event.videos && event.videos.length > 0) {
      return event.videos;
    }
    
    // Legacy system - videoUrls array (convert to new format)
    if (event.videoUrls && event.videoUrls.length > 0) {
      return event.videoUrls.map((url, index) => ({
        id: `legacy-video-${index}`,
        url: url,
        isMain: index === 0,
        uploadedAt: event.generatedAt || new Date().toISOString(),
        fileName: `Generated Video ${index + 1}`,
        fileSize: 0,
        prompt: `Generated from: ${event.urgentTitle}`
      }));
    }
    
    return [];
  };

  const currentVideos = getCurrentVideos();

  const handleFileSelect = () => {
    fileInputRef.current?.click();
  };

  const handleFileUpload = async (fileEvent: React.ChangeEvent<HTMLInputElement>) => {
    const files = fileEvent.target.files;
    if (!files || files.length === 0) return;

    setIsUploading(true);
    setUploadProgress(0);

    try {
      const uploadedVideos: EventVideo[] = [];

      for (let i = 0; i < files.length; i++) {
        const file = files[i];
        
        // Validate file type
        if (!file.type.startsWith('video/')) {
          alert(`File "${file.name}" is not a video file.`);
          continue;
        }

        // Validate file size (max 100MB)
        const maxSize = 100 * 1024 * 1024; // 100MB
        if (file.size > maxSize) {
          alert(`File "${file.name}" is too large. Maximum size is 100MB.`);
          continue;
        }

        console.log(`📹 Uploading video: ${file.name} (${(file.size / 1024 / 1024).toFixed(2)}MB)`);
        
        // Convert to base64 data URL
        const dataUrl = await fileToDataUrl(file);
        
        // Get video duration
        const duration = await getVideoDuration(file);
        
        const newVideo: EventVideo = {
          id: `uploaded-${Date.now()}-${i}`,
          url: dataUrl,
          isMain: currentVideos.length === 0, // First video is main
          uploadedAt: new Date().toISOString(),
          fileName: file.name,
          fileSize: file.size,
          duration: duration,
          prompt: `Manually uploaded: ${file.name}`
        };

        uploadedVideos.push(newVideo);
        
        // Update progress
        setUploadProgress(((i + 1) / files.length) * 100);
      }

      if (uploadedVideos.length > 0) {
        // Add new videos to existing ones
        const updatedVideos = [...currentVideos, ...uploadedVideos];
        
        // Update event with new videos array
        onUpdateEvent(event.id, {
          videos: updatedVideos
        });

        console.log(`✅ Successfully uploaded ${uploadedVideos.length} videos`);
      }

    } catch (error) {
      console.error('❌ Error uploading videos:', error);
      alert('Error uploading videos. Please try again.');
    } finally {
      setIsUploading(false);
      setUploadProgress(0);
      // Reset file input
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const fileToDataUrl = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  };

  const getVideoDuration = (file: File): Promise<number> => {
    return new Promise((resolve) => {
      const video = document.createElement('video');
      video.preload = 'metadata';
      video.onloadedmetadata = () => {
        resolve(video.duration);
      };
      video.onerror = () => resolve(0);
      video.src = URL.createObjectURL(file);
    });
  };

  const handleDeleteVideo = (videoId: string) => {
    if (confirm('Are you sure you want to delete this video?')) {
      const updatedVideos = currentVideos.filter(video => video.id !== videoId);
      
      onUpdateEvent(event.id, {
        videos: updatedVideos
      });
    }
  };

  const handleSetMainVideo = (videoId: string) => {
    const updatedVideos = currentVideos.map(video => ({
      ...video,
      isMain: video.id === videoId
    }));
    
    onUpdateEvent(event.id, {
      videos: updatedVideos
    });
  };

  const formatFileSize = (bytes: number): string => {
    if (bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const formatDuration = (seconds: number): string => {
    if (!seconds) return 'Unknown';
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="space-y-4">
      {/* Upload Section */}
      <div className="flex items-center gap-3">
        <h4 className="font-semibold text-gray-900">📹 Videos ({currentVideos.length})</h4>
        
        <button
          onClick={handleFileSelect}
          disabled={isUploading}
          className="px-3 py-1 bg-blue-500 text-white text-sm rounded hover:bg-blue-600 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isUploading ? 'Uploading...' : '+ Upload Videos'}
        </button>
        
        <input
          ref={fileInputRef}
          type="file"
          accept="video/*"
          multiple
          onChange={handleFileUpload}
          className="hidden"
        />
      </div>

      {/* Upload Progress */}
      {isUploading && (
        <div className="bg-blue-50 p-3 rounded-lg">
          <div className="flex items-center gap-2 mb-2">
            <div className="w-4 h-4 border-2 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
            <span className="text-sm text-blue-700">Uploading videos... {uploadProgress.toFixed(0)}%</span>
          </div>
          <div className="w-full bg-blue-200 rounded-full h-2">
            <div 
              className="bg-blue-500 h-2 rounded-full transition-all duration-300"
              style={{ width: `${uploadProgress}%` }}
            ></div>
          </div>
        </div>
      )}

      {/* Videos Grid */}
      {currentVideos.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {currentVideos.map((video) => (
            <div key={video.id} className="border rounded-lg p-3 bg-gray-50">
              {/* Video Preview */}
              <div className="relative mb-3">
                <video
                  src={video.url}
                  className="w-full h-32 object-cover rounded bg-gray-200"
                  controls
                  preload="metadata"
                >
                  Your browser does not support video playback.
                </video>
                
                {/* Main Video Badge */}
                {video.isMain && (
                  <div className="absolute top-2 left-2 bg-green-500 text-white px-2 py-1 rounded text-xs font-medium">
                    Main Video
                  </div>
                )}
              </div>

              {/* Video Info */}
              <div className="space-y-2">
                <div className="flex items-start justify-between">
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-medium text-gray-900 truncate">
                      {video.fileName}
                    </p>
                    <div className="text-xs text-gray-500 space-y-1">
                      <div>Size: {formatFileSize(video.fileSize)}</div>
                      {video.duration && <div>Duration: {formatDuration(video.duration)}</div>}
                      <div>Uploaded: {new Date(video.uploadedAt).toLocaleDateString()}</div>
                    </div>
                  </div>
                </div>

                {/* Prompt/Description */}
                {video.prompt && (
                  <p className="text-xs text-gray-600 bg-white p-2 rounded border">
                    {video.prompt}
                  </p>
                )}

                {/* Actions */}
                <div className="flex gap-2">
                  {!video.isMain && (
                    <button
                      onClick={() => handleSetMainVideo(video.id)}
                      className="text-xs px-2 py-1 bg-green-100 text-green-700 rounded hover:bg-green-200"
                    >
                      Set as Main
                    </button>
                  )}
                  
                  <button
                    onClick={() => handleDeleteVideo(video.id)}
                    className="text-xs px-2 py-1 bg-red-100 text-red-700 rounded hover:bg-red-200"
                  >
                    Delete
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Empty State */}
      {currentVideos.length === 0 && (
        <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center">
          <div className="text-gray-500 mb-2">📹</div>
          <p className="text-sm text-gray-600 mb-3">No videos uploaded yet</p>
          <button
            onClick={handleFileSelect}
            className="px-4 py-2 bg-blue-500 text-white text-sm rounded hover:bg-blue-600"
          >
            Upload Your First Video
          </button>
        </div>
      )}

      {/* Video Format Info */}
      <div className="text-xs text-gray-500 bg-gray-50 p-2 rounded">
        <strong>Supported formats:</strong> MP4, WebM, AVI, MOV, MKV • <strong>Max size:</strong> 100MB per video
      </div>
    </div>
  );
};