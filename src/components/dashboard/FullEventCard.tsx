// components/dashboard/FullEventCard.tsx - With Edit Functionality
import React, { useState } from 'react';
import { Check, Video, Trash2, RefreshCw, Download, RotateCcw, Copy, Image, FileText, Play, Edit3, Save, X } from 'lucide-react';
import { FullEvent, EventImage } from '@/components/types/dashboard';
import { ImageManager } from './ImageManager';
import { VideoUploadManager } from './VideoUploadManager';

interface FullEventCardProps {
    event: FullEvent;
    regeneratingImageId: string;
    renderingVideo: string;
    renderedVideos: { [key: string]: string };
    generatingVideosId: string;
    onToggleEventCompletion: (eventId: string) => void;
    onRegenerateImage: (event: FullEvent) => void;
    onRenderVideo: (event: FullEvent) => void;
    onDeleteGeneratedEvent: (eventId: string) => void;
    onCopyToClipboard: (text: string, label: string) => void;
    onDownloadImage: (imageUrl: string, eventTitle: string) => void;
    onGenerateVideos: (event: FullEvent) => void;
    onUpdateEvent: (eventId: string, updates: Partial<FullEvent>) => void;
    
    // Fixed image management props to match dashboard function signatures
    onUploadImage: (eventId: string, file: File) => Promise<void>;
    onDeleteEventImage: (eventId: string, imageId: string) => void;
    onSetMainImage: (eventId: string, imageId: string) => void;
    onRegenerateEventImage: (eventId: string, imageId: string) => Promise<void>;
}

export const FullEventCard: React.FC<FullEventCardProps> = ({
    event,
    regeneratingImageId,
    renderingVideo,
    renderedVideos,
    generatingVideosId,
    onToggleEventCompletion,
    onRegenerateImage,
    onRenderVideo,
    onDeleteGeneratedEvent,
    onCopyToClipboard,
    onDownloadImage,
    onGenerateVideos,
    onUpdateEvent,
    onUploadImage,
    onDeleteEventImage,
    onSetMainImage,
    onRegenerateEventImage
}) => {
    // Edit mode states
    const [isEditMode, setIsEditMode] = useState(false);
    const [editedTitle, setEditedTitle] = useState(event.urgentTitle);
    const [editedDescription, setEditedDescription] = useState(event.urgentDescription);
    const [editedSlides, setEditedSlides] = useState([...event.slides]);
    const [editedCategory, setEditedCategory] = useState(event.category);
    const [editedYear, setEditedYear] = useState(event.year);

    // Handle saving edits
    const handleSaveEdits = () => {
        const updates: Partial<FullEvent> = {
            urgentTitle: editedTitle,
            urgentDescription: editedDescription,
            slides: [...editedSlides],
            category: editedCategory,
            year: editedYear
        };
        
        onUpdateEvent(event.id, updates);
        setIsEditMode(false);
    };

    // Handle canceling edits
    const handleCancelEdits = () => {
        setEditedTitle(event.urgentTitle);
        setEditedDescription(event.urgentDescription);
        setEditedSlides([...event.slides]);
        setEditedCategory(event.category);
        setEditedYear(event.year);
        setIsEditMode(false);
    };

    // Helper function to get images for the event (backward compatibility)
    const getEventImages = (): EventImage[] => {
        // Use new images array if it exists
        if (event.images && event.images.length > 0) {
            return event.images;
        }
        
        // Fallback to legacy imageUrl for backward compatibility
        if (event.imageUrl) {
            return [{
                id: 'legacy-main',
                url: event.imageUrl,
                isMain: true,
                prompt: event.imagePrompt,
                uploadedAt: event.generatedAt || new Date().toISOString(),
                fileName: 'Generated Image'
            }];
        }
        
        return [];
    };

    const eventImages = getEventImages();
    const mainImage = eventImages.find(img => img.isMain);

    const handleSlideChange = (index: number, value: string) => {
        const updatedSlides = [...editedSlides];
        updatedSlides[index] = value;
        setEditedSlides(updatedSlides);
    };

    return (
        <div className="bg-white border rounded-lg shadow-sm hover:shadow-md transition-shadow">
            {/* Header with title and actions */}
            <div className="p-6 border-b">
                <div className="flex items-start justify-between mb-4">
                    <div className="flex-1">
                        {/* Editable Category and Year Section */}
                        <div className="flex items-center gap-2 mb-3">
                            {isEditMode ? (
                                <>
                                    {/* Editable Category Dropdown */}
                                    <select
                                        value={editedCategory}
                                        onChange={(e) => setEditedCategory(e.target.value as any)}
                                        className="px-2 py-1 rounded-full text-xs font-medium border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-500"
                                    >
                                        <option value="War">War</option>
                                        <option value="Politics">Politics</option>
                                        <option value="Science">Science</option>
                                        <option value="Culture">Culture</option>
                                        <option value="Crime">Crime</option>
                                        <option value="Other">Other</option>
                                        <option value="Disaster">Disaster</option>
                                        <option value="Sport">Sport</option>
                                        <option value="حروب">حروب</option>
                                        <option value="كوارث">كوارث</option>
                                        <option value="Space">Space</option>
                                    </select>
                                    
                                    {/* Editable Year Input */}
                                    <input
                                        type="number"
                                        value={editedYear}
                                        onChange={(e) => setEditedYear(parseInt(e.target.value) || event.year)}
                                        className="text-sm text-gray-500 border border-gray-300 rounded px-2 py-1 w-20 focus:outline-none focus:ring-2 focus:ring-blue-500"
                                        placeholder="Year"
                                        min="-5000"
                                        max="2100"
                                    />
                                </>
                            ) : (
                                <>
                                    {/* Display Mode - Category and Year */}
                                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${event.category === 'War' ? 'bg-red-100 text-red-800' :
                                            event.category === 'Politics' ? 'bg-blue-100 text-blue-800' :
                                                event.category === 'Science' ? 'bg-green-100 text-green-800' :
                                                    event.category === 'Culture' ? 'bg-purple-100 text-purple-800' :
                                                        event.category === 'Crime' ? 'bg-orange-100 text-orange-800' :
                                                            'bg-gray-100 text-gray-800'
                                        }`}>
                                        {event.category}
                                    </span>
                                    <span className="text-sm text-gray-500">{event.year}</span>
                                </>
                            )}
                            
                            {/* Show fetch category if available */}
                            {event.fetchCategory && event.fetchCategory !== 'all' && (
                                <span className="bg-indigo-100 text-indigo-800 px-2 py-1 rounded-full text-xs">
                                    {event.fetchCategory === 'funny' ? '😄' :
                                     event.fetchCategory === 'creepy' ? '👻' :
                                     event.fetchCategory === 'political' ? '🏛️' :
                                     event.fetchCategory === 'war' ? '⚔️' :
                                     event.fetchCategory === 'science' ? '🔬' :
                                     event.fetchCategory === 'culture' ? '🎭' :
                                     event.fetchCategory === 'crime' ? '🔍' :
                                     event.fetchCategory === 'disaster' ? '🌪️' : ''
                                    } {event.fetchCategory}
                                </span>
                            )}
                            
                            {/* Generated status */}
                            {event.generated && (
                                <span className="bg-green-100 text-green-800 px-2 py-1 rounded-full text-xs">
                                    Generated
                                </span>
                            )}
                        </div>

                        {/* Editable Title Section */}
                        <div className="flex items-center gap-2 mb-2">
                            {isEditMode ? (
                                <input
                                    type="text"
                                    value={editedTitle}
                                    onChange={(e) => setEditedTitle(e.target.value)}
                                    className="flex-1 text-lg font-bold text-gray-800 border border-gray-300 rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                                    placeholder="Edit title..."
                                />
                            ) : (
                                <>
                                    <h3 className="font-bold text-lg text-gray-800">
                                        {event.urgentTitle}
                                    </h3>
                                    <button
                                        onClick={() => onCopyToClipboard(event.urgentTitle, 'Title')}
                                        className="p-1 text-gray-400 hover:text-gray-600"
                                        title="Copy title"
                                    >
                                        <Copy className="w-4 h-4" />
                                    </button>
                                </>
                            )}
                        </div>

                        {/* Editable Description Section */}
                        <div className="flex items-start gap-2">
                            {isEditMode ? (
                                <textarea
                                    value={editedDescription}
                                    onChange={(e) => setEditedDescription(e.target.value)}
                                    className="flex-1 text-sm text-gray-600 border border-gray-300 rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 min-h-[80px]"
                                    placeholder="Edit description..."
                                />
                            ) : (
                                <>
                                    <p className="text-sm text-gray-600 flex-1">
                                        {event.urgentDescription}
                                    </p>
                                    <button
                                        onClick={() => onCopyToClipboard(event.urgentDescription, 'Description')}
                                        className="p-1 text-gray-400 hover:text-gray-600"
                                        title="Copy description"
                                    >
                                        <Copy className="w-4 h-4" />
                                    </button>
                                </>
                            )}
                        </div>
                    </div>

                    <div className="flex items-center gap-2 ml-4">
                        {/* Edit Mode Controls */}
                        {isEditMode ? (
                            <>
                                <button
                                    onClick={handleSaveEdits}
                                    className="p-2 rounded-full bg-green-100 text-green-600 hover:bg-green-200"
                                    title="Save changes"
                                >
                                    <Save className="w-5 h-5" />
                                </button>
                                <button
                                    onClick={handleCancelEdits}
                                    className="p-2 rounded-full bg-red-100 text-red-600 hover:bg-red-200"
                                    title="Cancel editing"
                                >
                                    <X className="w-5 h-5" />
                                </button>
                            </>
                        ) : (
                            <button
                                onClick={() => setIsEditMode(true)}
                                className="p-2 rounded-full bg-blue-100 text-blue-600 hover:bg-blue-200"
                                title="Edit content"
                            >
                                <Edit3 className="w-5 h-5" />
                            </button>
                        )}

                        <button
                            onClick={() => onToggleEventCompletion(event.id)}
                            className={`p-2 rounded-full ${event.completedShort
                                    ? 'bg-green-100 text-green-600'
                                    : 'bg-gray-100 text-gray-400 hover:bg-gray-200'
                                }`}
                            title={event.completedShort ? 'Mark as incomplete' : 'Mark as completed'}
                        >
                            {event.completedShort ? <Check className="w-5 h-5" /> : <Video className="w-5 h-5" />}
                        </button>

                        <button
                            onClick={() => onRenderVideo(event)}
                            disabled={renderingVideo === event.id}
                            className="p-2 rounded-full bg-purple-100 text-purple-600 hover:bg-purple-200 disabled:opacity-50"
                            title="Render professional video"
                        >
                            {renderingVideo === event.id ? (
                                <RefreshCw className="w-5 h-5 animate-spin" />
                            ) : (
                                <Video className="w-5 h-5" />
                            )}
                        </button>

                        <button
                            onClick={() => onDeleteGeneratedEvent(event.id)}
                            className="p-2 rounded-full bg-red-100 text-red-600 hover:bg-red-200"
                            title="Delete this generated event"
                        >
                            <Trash2 className="w-5 h-5" />
                        </button>
                    </div>
                </div>
            </div>

            {/* Content sections */}
            <div className="p-6 space-y-6">

                {/* Image Management Section - SIMPLIFIED */}
                <ImageManager
                    images={eventImages}
                    onUploadImage={(file) => onUploadImage(event.id, file)}
                    onDeleteImage={(imageId) => onDeleteEventImage(event.id, imageId)}
                    onSetMainImage={(imageId) => onSetMainImage(event.id, imageId)}
                    onRegenerateImage={(imageId) => onRegenerateEventImage(event.id, imageId)}
                    onDownloadImage={onDownloadImage}
                    regeneratingImageId={regeneratingImageId}
                    eventTitle={event.urgentTitle}
                />
                {/* Video Upload Manager */}
                <VideoUploadManager 
                    event={event}
                    onUpdateEvent={onUpdateEvent}
                />

                {/* Legacy Single Image Display - Remove this section and replace with above */}
                {event.imageUrl && (
                    <div>
                        <div className="flex items-center justify-between mb-3">
                            <div className="flex items-center gap-2">
                                <Image className="w-4 h-4 text-gray-500" />
                                <span className="text-sm font-medium text-gray-700">Generated Image</span>
                            </div>

                            <div className="flex items-center gap-2">
                                <button
                                    onClick={() => onGenerateVideos(event)}
                                    disabled={generatingVideosId === event.id || (event.videoUrls && event.videoUrls.length > 0)}
                                    className="p-2 rounded-full bg-green-100 text-green-600 hover:bg-green-200 disabled:opacity-50"
                                    title="Generate videos with ByteDance"
                                >
                                    {generatingVideosId === event.id ? (
                                        <RefreshCw className="w-5 h-5 animate-spin" />
                                    ) : (
                                        <Play className="w-5 h-5" />
                                    )}
                                </button>
                                <button
                                    onClick={() => onDownloadImage(event.imageUrl!, event.urgentTitle)}
                                    className="flex items-center gap-1 px-2 py-1 bg-blue-100 text-blue-700 rounded-md hover:bg-blue-200 text-xs"
                                >
                                    <Download className="w-3 h-3" />
                                    Download
                                </button>
                                <button
                                    onClick={() => onRegenerateImage(event)}
                                    disabled={regeneratingImageId === event.id}
                                    className="flex items-center gap-1 px-2 py-1 bg-orange-100 text-orange-700 rounded-md hover:bg-orange-200 text-xs disabled:opacity-50"
                                >
                                    {regeneratingImageId === event.id ? (
                                        <RefreshCw className="w-3 h-3 animate-spin" />
                                    ) : (
                                        <RotateCcw className="w-3 h-3" />
                                    )}
                                    Regenerate
                                </button>
                            </div>
                        </div>

                        <div className="flex justify-center">
                            <img
                                src={event.imageUrl}
                                alt={event.urgentTitle}
                                className="max-w-xs w-full aspect-[9/16] object-cover rounded-lg border shadow-sm"
                                onError={(e: React.SyntheticEvent<HTMLImageElement>) => {
                                    console.log('🔍 Image failed to load:', event.imageUrl);
                                    (e.target as HTMLImageElement).style.display = 'none';
                                }}
                            />
                        </div>

                        {/* Image prompt display */}
                        {event.imagePrompt && (
                            <div className="mt-3 p-2 bg-gray-50 rounded text-xs text-gray-600">
                                <strong>Image Prompt:</strong> {event.imagePrompt}
                            </div>
                        )}
                    </div>
                )}

                {/* No Image Warning */}
                {!event.imageUrl && (
                    <div className="bg-red-50 border border-red-200 p-3 rounded-md text-red-800">
                        ⚠️ No image found! Check if image generation failed.
                    </div>
                )}

                {/* Generated Videos */}
                {event.videoUrls && event.videoUrls.length > 0 && (
                    <div>
                        <div className="flex items-center justify-between mb-3">
                            <div className="flex items-center gap-2">
                                <Play className="w-4 h-4 text-gray-500" />
                                <span className="text-sm font-medium text-gray-700">Generated Videos ({event.videoUrls.length})</span>
                            </div>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {event.videoUrls.map((videoUrl, index) => (
                                <div key={index} className="flex flex-col">
                                    <div className="text-xs text-gray-500 mb-2">Video {index + 1}</div>
                                    <video
                                        src={videoUrl}
                                        className="w-full aspect-[9/16] object-cover rounded-lg border shadow-sm"
                                        controls
                                        muted
                                    />
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {/* Editable Slides Content */}
                {event.slides && event.slides.length > 0 ? (
                    <div>
                        <div className="flex items-center justify-between mb-3">
                            <div className="flex items-center gap-2">
                                <FileText className="w-4 h-4 text-gray-500" />
                                <span className="text-sm font-medium text-gray-700">Slides Content</span>
                            </div>
                            {!isEditMode && (
                                <button
                                    onClick={() => onCopyToClipboard(event.slides.join('\n\n'), 'Slides')}
                                    className="flex items-center gap-1 px-2 py-1 bg-gray-100 text-gray-700 rounded-md hover:bg-gray-200 text-xs"
                                >
                                    <Copy className="w-3 h-3" />
                                    Copy All
                                </button>
                            )}
                        </div>
                        <div className="space-y-3">
                            {(isEditMode ? editedSlides : event.slides).map((slide, index) => (
                                <div key={index} className="bg-gray-50 p-3 rounded-md">
                                    <div className="flex items-center justify-between mb-2">
                                        <div className="text-xs text-gray-500">Slide {index + 1}</div>
                                        {!isEditMode && (
                                            <button
                                                onClick={() => onCopyToClipboard(slide, `Slide ${index + 1}`)}
                                                className="p-1 text-gray-400 hover:text-gray-600"
                                                title={`Copy slide ${index + 1}`}
                                            >
                                                <Copy className="w-3 h-3" />
                                            </button>
                                        )}
                                    </div>
                                    {isEditMode ? (
                                        <textarea
                                            value={slide}
                                            onChange={(e) => handleSlideChange(index, e.target.value)}
                                            className="w-full text-sm text-gray-800 border border-gray-300 rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 min-h-[60px]"
                                            placeholder={`Edit slide ${index + 1}...`}
                                        />
                                    ) : (
                                        <div className="text-sm text-gray-800">{slide}</div>
                                    )}
                                </div>
                            ))}
                        </div>
                    </div>
                ) : (
                    <div className="bg-red-50 border border-red-200 p-3 rounded-md text-red-800">
                        ⚠️ No slides data found! Event: {event.id}
                    </div>
                )}

                {/* Video Prompts */}
                {event.videoPrompts && event.videoPrompts.length > 0 ? (
                    <div>
                        <div className="flex items-center justify-between mb-3">
                            <div className="flex items-center gap-2">
                                <Play className="w-4 h-4 text-gray-500" />
                                <span className="text-sm font-medium text-gray-700">Video Prompts for Sora</span>
                            </div>
                            <button
                                onClick={() => onCopyToClipboard(event.videoPrompts.join('\n\n'), 'Video Prompts')}
                                className="flex items-center gap-1 px-2 py-1 bg-blue-100 text-blue-700 rounded-md hover:bg-blue-200 text-xs"
                            >
                                <Copy className="w-3 h-3" />
                                Copy All
                            </button>
                        </div>
                        <div className="space-y-3">
                            {event.videoPrompts.map((prompt, index) => (
                                <div key={index} className="bg-blue-50 p-3 rounded-md">
                                    <div className="flex items-center justify-between mb-2">
                                        <div className="text-xs text-blue-600">Video Prompt {index + 1}</div>
                                        <button
                                            onClick={() => onCopyToClipboard(prompt, `Video Prompt ${index + 1}`)}
                                            className="p-1 text-blue-400 hover:text-blue-600"
                                            title={`Copy video prompt ${index + 1}`}
                                        >
                                            <Copy className="w-3 h-3" />
                                        </button>
                                    </div>
                                    <div className="text-sm text-gray-800">{prompt}</div>
                                </div>
                            ))}
                        </div>
                    </div>
                ) : (
                    <div className="bg-red-50 border border-red-200 p-3 rounded-md text-red-800">
                        ⚠️ No video prompts found! Event: {event.id}
                    </div>
                )}

                {/* Video Preview */}
                {renderedVideos[event.id] && (
                    <div>
                        <div className="flex items-center justify-between mb-2">
                            <div className="flex items-center gap-2">
                                <Play className="w-4 h-4 text-gray-500" />
                                <span className="text-sm font-medium text-gray-700">Rendered Video</span>
                            </div>
                            <a
                                href={renderedVideos[event.id]}
                                download
                                className="flex items-center gap-1 px-2 py-1 bg-green-100 text-green-700 rounded-md hover:bg-green-200 text-xs"
                            >
                                <Download className="w-3 h-3" />
                                Download
                            </a>
                        </div>
                        <video
                            src={renderedVideos[event.id]}
                            className="w-full max-w-xs mx-auto aspect-[9/16] object-cover rounded-lg border shadow-sm"
                            controls
                            muted
                        />
                    </div>
                )}

                {/* Generation Info */}
                <div className="text-xs text-gray-500 pt-2 border-t">
                    Generated on {new Date(event.generatedAt).toLocaleString()}
                    {event.imageUrl && <span className="ml-2">• 1 image generated</span>}
                    {isEditMode && <span className="ml-2 text-blue-600">• Editing mode</span>}
                </div>
            </div>
        </div>
    );
};