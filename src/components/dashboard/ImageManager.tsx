// components/dashboard/ImageManager.tsx
import React, { useState, useRef } from 'react';
import { Upload, X, Star, StarOff, Download, RotateCcw, Plus, Image as ImageIcon } from 'lucide-react';
import { EventImage } from '@/components/types/dashboard';

interface ImageManagerProps {
  images: EventImage[];
  onUploadImage: (file: File) => void;
  onDeleteImage: (imageId: string) => void;
  onSetMainImage: (imageId: string) => void;
  onRegenerateImage: (imageId: string) => void;
  onDownloadImage: (imageUrl: string, fileName: string) => void;
  regeneratingImageId?: string;
  eventTitle: string;
}

export const ImageManager: React.FC<ImageManagerProps> = ({
  images,
  onUploadImage,
  onDeleteImage,
  onSetMainImage,
  onRegenerateImage,
  onDownloadImage,
  regeneratingImageId,
  eventTitle
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [dragOver, setDragOver] = useState(false);

  const mainImage = images.find(img => img.isMain);
  const additionalImages = images.filter(img => !img.isMain);

  const handleFileSelect = (files: FileList | null) => {
    if (!files) return;
    
    Array.from(files).forEach(file => {
      // Validate file type
      if (!file.type.startsWith('image/')) {
        alert('Please select only image files');
        return;
      }
      
      // Validate file size (10MB max)
      if (file.size > 10 * 1024 * 1024) {
        alert('File size must be less than 10MB');
        return;
      }
      
      onUploadImage(file);
    });
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    handleFileSelect(e.dataTransfer.files);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(true);
  };

  const handleDragLeave = () => {
    setDragOver(false);
  };

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <ImageIcon className="w-5 h-5 text-gray-500" />
          <span className="text-lg font-medium text-gray-700">
            Image Management ({images.length})
          </span>
        </div>
        
        <button
          onClick={() => fileInputRef.current?.click()}
          className="flex items-center gap-2 px-3 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
        >
          <Plus className="w-4 h-4" />
          Upload Image
        </button>
      </div>

      {/* Hidden file input */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        multiple
        onChange={(e) => handleFileSelect(e.target.files)}
        className="hidden"
      />

      {/* Main Image Section */}
      {mainImage ? (
        <div className="border-2 border-blue-200 rounded-lg p-4 bg-blue-50">
          <div className="flex items-center gap-2 mb-3">
            <Star className="w-5 h-5 text-yellow-500 fill-current" />
            <span className="font-medium text-blue-800">Main Image</span>
          </div>
          
          <div className="flex gap-4">
            <div className="flex-shrink-0">
              <img
                src={mainImage.url}
                alt="Main image"
                className="w-32 h-48 object-cover rounded-lg border shadow-sm"
                onError={(e) => {
                  console.log('Main image failed to load:', mainImage.url);
                  (e.target as HTMLImageElement).style.display = 'none';
                }}
              />
            </div>
            
            <div className="flex-1 space-y-2">
              <div className="text-sm text-gray-600">
                <strong>ID:</strong> {mainImage.id}
              </div>
              <div className="text-sm text-gray-600">
                <strong>Uploaded:</strong> {new Date(mainImage.uploadedAt).toLocaleString()}
              </div>
              {mainImage.fileName && (
                <div className="text-sm text-gray-600">
                  <strong>File:</strong> {mainImage.fileName}
                </div>
              )}
              {mainImage.prompt && (
                <div className="text-sm text-gray-600">
                  <strong>Prompt:</strong> {mainImage.prompt}
                </div>
              )}
              
              <div className="flex gap-2 pt-2">
                <button
                  onClick={() => onDownloadImage(mainImage.url, mainImage.fileName || `${eventTitle}_main_image`)}
                  className="flex items-center gap-1 px-2 py-1 bg-blue-100 text-blue-700 rounded text-xs hover:bg-blue-200"
                >
                  <Download className="w-3 h-3" />
                  Download
                </button>
                
                <button
                  onClick={() => onRegenerateImage(mainImage.id)}
                  disabled={regeneratingImageId === mainImage.id}
                  className="flex items-center gap-1 px-2 py-1 bg-orange-100 text-orange-700 rounded text-xs hover:bg-orange-200 disabled:opacity-50"
                >
                  {regeneratingImageId === mainImage.id ? (
                    <RotateCcw className="w-3 h-3 animate-spin" />
                  ) : (
                    <RotateCcw className="w-3 h-3" />
                  )}
                  Regenerate
                </button>
                
                <button
                  onClick={() => onDeleteImage(mainImage.id)}
                  className="flex items-center gap-1 px-2 py-1 bg-red-100 text-red-700 rounded text-xs hover:bg-red-200"
                >
                  <X className="w-3 h-3" />
                  Delete
                </button>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="border-2 border-gray-200 rounded-lg p-6 text-center text-gray-500">
          <ImageIcon className="w-12 h-12 mx-auto mb-2 text-gray-400" />
          <p>No main image set</p>
          <p className="text-sm">Upload an image or set one as main from additional images</p>
        </div>
      )}

      {/* Additional Images Section */}
      {additionalImages.length > 0 && (
        <div>
          <h3 className="font-medium text-gray-700 mb-3">
            Additional Images ({additionalImages.length})
          </h3>
          
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {additionalImages.map((image) => (
              <div key={image.id} className="border rounded-lg p-3 bg-gray-50">
                <img
                  src={image.url}
                  alt={`Additional image ${image.id}`}
                  className="w-full h-24 object-cover rounded mb-2"
                  onError={(e) => {
                    console.log('Additional image failed to load:', image.url);
                    (e.target as HTMLImageElement).style.display = 'none';
                  }}
                />
                
                <div className="text-xs text-gray-600 mb-2">
                  {image.fileName && <div>File: {image.fileName}</div>}
                  <div>Uploaded: {new Date(image.uploadedAt).toLocaleDateString()}</div>
                </div>
                
                <div className="flex gap-1">
                  <button
                    onClick={() => onSetMainImage(image.id)}
                    className="flex items-center gap-1 px-2 py-1 bg-yellow-100 text-yellow-700 rounded text-xs hover:bg-yellow-200"
                    title="Set as main image"
                  >
                    <StarOff className="w-3 h-3" />
                    Main
                  </button>
                  
                  <button
                    onClick={() => onDownloadImage(image.url, image.fileName || `${eventTitle}_image_${image.id}`)}
                    className="flex items-center gap-1 px-2 py-1 bg-blue-100 text-blue-700 rounded text-xs hover:bg-blue-200"
                    title="Download"
                  >
                    <Download className="w-3 h-3" />
                  </button>
                  
                  <button
                    onClick={() => onDeleteImage(image.id)}
                    className="flex items-center gap-1 px-2 py-1 bg-red-100 text-red-700 rounded text-xs hover:bg-red-200"
                    title="Delete"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Upload Drop Zone */}
      <div
        onDrop={handleDrop}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onClick={() => fileInputRef.current?.click()}
        className={`border-2 border-dashed rounded-lg p-6 text-center cursor-pointer transition-colors ${
          dragOver 
            ? 'border-blue-400 bg-blue-50' 
            : 'border-gray-300 hover:border-gray-400'
        }`}
      >
        <Upload className="w-8 h-8 mx-auto mb-2 text-gray-400" />
        <p className="text-gray-600">
          Drag & drop images here or click to upload
        </p>
        <p className="text-sm text-gray-500 mt-1">
          Supports JPG, PNG, WebP • Max 10MB per file
        </p>
      </div>
    </div>
  );
};