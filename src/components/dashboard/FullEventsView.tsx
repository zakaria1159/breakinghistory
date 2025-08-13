// components/dashboard/FullEventsView.tsx - COMPLETELY FIXED
import React from 'react';
import { Eye, EyeOff } from 'lucide-react';
import { FullEventCard } from './FullEventCard';
import { FullEvent } from '@/components/types/dashboard';

interface FullEventsViewProps {
    events: FullEvent[];
    showCompletedOnly: boolean;
    setShowCompletedOnly: (show: boolean) => void;
    selectedMonth: string;
    selectedDay: string;
    completedCount: number;
    totalFullCount: number;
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
    
    // ADD THE MISSING IMAGE MANAGEMENT PROPS TO THE INTERFACE
    onUploadImage: (eventId: string, file: File) => Promise<void>;
    onDeleteEventImage: (eventId: string, imageId: string) => void;
    onSetMainImage: (eventId: string, imageId: string) => void;
    onRegenerateEventImage: (eventId: string, imageId: string) => Promise<void>;
    
    formatDateForDisplay: (month: string, day: string) => string;
}

export const FullEventsView: React.FC<FullEventsViewProps> = ({
    events,
    showCompletedOnly,
    setShowCompletedOnly,
    selectedMonth,
    selectedDay,
    completedCount,
    totalFullCount,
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
    
    // ADD THE MISSING PROPS TO DESTRUCTURING
    onUploadImage,
    onDeleteEventImage,
    onSetMainImage,
    onRegenerateEventImage,
    
    formatDateForDisplay
}) => {
    const filteredEvents = showCompletedOnly
        ? events.filter((event: FullEvent) => event.completedShort)
        : events;

    return (
        <div>
            <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-semibold text-gray-800">
                    Generated Content for {formatDateForDisplay(selectedMonth, selectedDay)}
                    <span className="text-sm text-gray-500 ml-2">({completedCount}/{totalFullCount} shorts completed)</span>
                </h2>
                <button
                    onClick={() => setShowCompletedOnly(!showCompletedOnly)}
                    className="flex items-center gap-2 px-3 py-1 bg-gray-100 text-gray-700 rounded-md hover:bg-gray-200"
                >
                    {showCompletedOnly ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    {showCompletedOnly ? 'Show All' : 'Show Completed Only'}
                </button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {filteredEvents.map((event) => (
                    <FullEventCard
                        key={event.id}
                        event={event}
                        regeneratingImageId={regeneratingImageId}
                        renderingVideo={renderingVideo}
                        renderedVideos={renderedVideos}
                        generatingVideosId={generatingVideosId}
                        onToggleEventCompletion={onToggleEventCompletion}
                        onRegenerateImage={onRegenerateImage}
                        onRenderVideo={onRenderVideo}
                        onDeleteGeneratedEvent={onDeleteGeneratedEvent}
                        onCopyToClipboard={onCopyToClipboard}
                        onDownloadImage={onDownloadImage}
                        onGenerateVideos={onGenerateVideos}
                        onUpdateEvent={onUpdateEvent}
                        
                        // PASS THE IMAGE MANAGEMENT PROPS CORRECTLY
                        onUploadImage={onUploadImage}
                        onDeleteEventImage={onDeleteEventImage}
                        onSetMainImage={onSetMainImage}
                        onRegenerateEventImage={onRegenerateEventImage}
                    />
                ))}
            </div>

            {filteredEvents.length === 0 && events.length > 0 && showCompletedOnly && (
                <div className="text-center py-8 text-gray-500">
                    No completed shorts for this date yet.
                </div>
            )}

            {events.length === 0 && (
                <div className="text-center py-8 text-gray-500">
                    No content generated yet. Go to "Basic Events" tab and click "Generate Content" on events you find interesting!
                </div>
            )}
        </div>
    );
};