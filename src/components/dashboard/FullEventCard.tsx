// components/dashboard/FullEventCard.tsx - Single Image System
import React from 'react';
import { Check, Video, Trash2, RefreshCw, Download, RotateCcw, Copy, Image, FileText, Play } from 'lucide-react';
import { FullEvent } from '@/components/types/dashboard';

interface FullEventCardProps {
    event: FullEvent;
    regeneratingImageId: string;
    renderingVideo: string;
    renderedVideos: { [key: string]: string };
    generatingVideosId: string; // This line is already correct
    onToggleEventCompletion: (eventId: string) => void;
    onRegenerateImage: (event: FullEvent) => void;
    onRenderVideo: (event: FullEvent) => void;
    onDeleteGeneratedEvent: (eventId: string) => void;
    onCopyToClipboard: (text: string, label: string) => void;
    onDownloadImage: (imageUrl: string, eventTitle: string) => void;
    onGenerateVideos: (event: FullEvent) => void; // This line is already correct
}

export const FullEventCard: React.FC<FullEventCardProps> = ({
    event,
    regeneratingImageId,
    renderingVideo,
    renderedVideos,
    generatingVideosId, // ADD THIS LINE - it was missing from the destructuring
    onToggleEventCompletion,
    onRegenerateImage,
    onRenderVideo,
    onDeleteGeneratedEvent,
    onCopyToClipboard,
    onDownloadImage,
    onGenerateVideos 
}) => {
    // Debug logging
    console.log('🔍 FullEventCard DEBUG:', {
        eventId: event.id,
        hasSlides: !!event.slides,
        slidesLength: event.slides?.length,
        hasVideoPrompts: !!event.videoPrompts,
        videoPromptsLength: event.videoPrompts?.length,
        hasImageUrl: !!event.imageUrl,
        imageUrl: event.imageUrl?.substring(0, 50) + '...',
        eventKeys: Object.keys(event),
        generatingVideosId // Add this for debugging
    });

    return (
        <div className="bg-white border rounded-lg shadow-sm hover:shadow-md transition-shadow">
            {/* Header with title and actions */}
            <div className="p-6 border-b">
                <div className="flex items-start justify-between mb-4">
                    <div className="flex-1">
                        <div className="flex items-center gap-2 mb-3">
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
                        </div>

                        <div className="flex items-center gap-2 mb-2">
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
                        </div>

                        <div className="flex items-start gap-2">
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
                        </div>
                    </div>

                    <div className="flex items-center gap-2 ml-4">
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

                {/* Single Image Display */}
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

                {/* Slides Content */}
                {event.slides && event.slides.length > 0 ? (
                    <div>
                        <div className="flex items-center justify-between mb-3">
                            <div className="flex items-center gap-2">
                                <FileText className="w-4 h-4 text-gray-500" />
                                <span className="text-sm font-medium text-gray-700">Slides Content</span>
                            </div>
                            <button
                                onClick={() => onCopyToClipboard(event.slides.join('\n\n'), 'Slides')}
                                className="flex items-center gap-1 px-2 py-1 bg-gray-100 text-gray-700 rounded-md hover:bg-gray-200 text-xs"
                            >
                                <Copy className="w-3 h-3" />
                                Copy All
                            </button>
                        </div>
                        <div className="space-y-3">
                            {event.slides.map((slide, index) => (
                                <div key={index} className="bg-gray-50 p-3 rounded-md">
                                    <div className="flex items-center justify-between mb-2">
                                        <div className="text-xs text-gray-500">Slide {index + 1}</div>
                                        <button
                                            onClick={() => onCopyToClipboard(slide, `Slide ${index + 1}`)}
                                            className="p-1 text-gray-400 hover:text-gray-600"
                                            title={`Copy slide ${index + 1}`}
                                        >
                                            <Copy className="w-3 h-3" />
                                        </button>
                                    </div>
                                    <div className="text-sm text-gray-800">{slide}</div>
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
                </div>
            </div>
        </div>
    );
};