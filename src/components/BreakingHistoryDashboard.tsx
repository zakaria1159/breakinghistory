// components/BreakingHistoryDashboard.tsx - Single Image System
import React, { useState, useEffect } from 'react';
import { Calendar } from 'lucide-react';

// Import all the dashboard components
import { StatsOverview } from './dashboard/StatsOverview';
import { DateControls } from './dashboard/DateControls';
import { BasicEventsView } from './dashboard/BasicEventsView';
import { FullEventsView } from './dashboard/FullEventsView';
import { AllDatesOverview } from './dashboard/AllDatesOverview';
import { StatusNotifications } from './dashboard/StatusNotifications';

// Import types (updated for single image)
import { BasicEvent, FullEvent, LocalEvents } from '@/components/types/dashboard';

const BreakingHistoryDashboard = () => {
  // State variables
  const [selectedDate, setSelectedDate] = useState<string>('');
  const [selectedMonth, setSelectedMonth] = useState<string>('');
  const [selectedDay, setSelectedDay] = useState<string>('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [loading, setLoading] = useState<boolean>(false);
  const [generatingId, setGeneratingId] = useState<string>('');
  const [regeneratingImageId, setRegeneratingImageId] = useState<string>('');
  const [renderingVideo, setRenderingVideo] = useState<string>('');
  const [error, setError] = useState<string>('');
  const [localEvents, setLocalEvents] = useState<LocalEvents>({});
  const [showCompletedOnly, setShowCompletedOnly] = useState<boolean>(false);
  const [currentView, setCurrentView] = useState<'basic' | 'full'>('basic');
  const [copiedText, setCopiedText] = useState<string>('');
  const [renderedVideos, setRenderedVideos] = useState<{[key: string]: string}>({});
  const [generatingVideosId, setGeneratingVideosId] = useState<string>('');

  // Load from localStorage on mount
  useEffect(() => {
    const stored = localStorage.getItem('breaking-history-events-v2');
    if (stored) {
      try {
        setLocalEvents(JSON.parse(stored));
      } catch (e) {
        console.error('Error loading from localStorage:', e);
      }
    }
  }, []);

  // Save to localStorage whenever localEvents changes
  useEffect(() => {
    localStorage.setItem('breaking-history-events-v2', JSON.stringify(localEvents));
  }, [localEvents]);

  // Parse date when selectedDate changes
  useEffect(() => {
    if (selectedDate) {
      const [year, month, day] = selectedDate.split('-');
      setSelectedMonth(month);
      setSelectedDay(day);
    }
  }, [selectedDate]);

  // Helper functions
  const formatDateForDisplay = (month: string, day: string) => {
    if (!month || !day) return '';
    const monthNames = [
      'January', 'February', 'March', 'April', 'May', 'June',
      'July', 'August', 'September', 'October', 'November', 'December'
    ];
    const monthName = monthNames[parseInt(month) - 1];
    return `${monthName} ${parseInt(day)}`;
  };

  const copyToClipboard = (text: string, label: string) => {
    navigator.clipboard.writeText(text).then(() => {
      setCopiedText(label);
      setTimeout(() => setCopiedText(''), 2000);
    });
  };

  const downloadImage = async (imageUrl: string, eventTitle: string) => {
    try {
      const response = await fetch(imageUrl);
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${eventTitle.replace(/[^a-zA-Z0-9]/g, '_')}_image.png`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
    } catch (error) {
      console.error('Error downloading image:', error);
    }
  };

  const generateVideos = async (event: FullEvent) => {
    setGeneratingVideosId(event.id);
    
    try {
      const response = await fetch('/api/generate-videos', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ event })
      });
  
      const data = await response.json();
      if (!response.ok) throw new Error(data.error);
  
      const dateKey = `${selectedMonth}-${selectedDay}`;
      setLocalEvents(prev => ({
        ...prev,
        [dateKey]: {
          ...prev[dateKey],
          full: prev[dateKey]?.full?.map((e: FullEvent) => 
            e.id === event.id ? { ...e, videoUrls: data.videoUrls } : e
          ) || []
        }
      }));
  
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to generate videos');
    } finally {
      setGeneratingVideosId('');
    }
  };

  // API functions - Updated for single image
  const regenerateImage = async (event: FullEvent) => {
    setRegeneratingImageId(event.id);
    
    try {
      const response = await fetch('/api/regenerate-image', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ event })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to regenerate image');
      }

      const dateKey = `${selectedMonth}-${selectedDay}`;
      
      setLocalEvents(prev => ({
        ...prev,
        [dateKey]: {
          ...prev[dateKey],
          full: prev[dateKey]?.full?.map((e: FullEvent) => 
            e.id === event.id ? { ...e, imageUrl: data.imageUrl } : e
          ) || []
        }
      }));

    } catch (err) {
      console.error('Error regenerating image:', err);
      setError(err instanceof Error ? err.message : 'Failed to regenerate image');
    } finally {
      setRegeneratingImageId('');
    }
  };

  const fetchBasicEvents = async () => {
    if (!selectedMonth || !selectedDay) {
      setError('Please select a date first');
      return;
    }
  
    setLoading(true);
    setError('');
  
    try {
      const monthNames = [
        'January', 'February', 'March', 'April', 'May', 'June',
        'July', 'August', 'September', 'October', 'November', 'December'
      ];
      
      const monthIndex = parseInt(selectedMonth) - 1;
      const monthName = monthNames[monthIndex];
      const dayNumber = parseInt(selectedDay);
      
      console.log(`🔍 Converting month ${selectedMonth} to ${monthName}, day ${selectedDay} to ${dayNumber}`);
      
      if (!monthName) {
        throw new Error(`Invalid month: ${selectedMonth}`);
      }
      
      const apiUrl = `/api/fetch-basic-events?month=${encodeURIComponent(monthName)}&day=${dayNumber}&category=${selectedCategory}`;
      console.log(`📡 Calling API: ${apiUrl}`);
      
      const response = await fetch(apiUrl);
      
      console.log(`📡 API response status: ${response.status} ${response.statusText}`);
      
      const data = await response.json();
      
      console.log(`📡 API response data:`, data);
  
      if (!response.ok) {
        throw new Error(data.error || `Failed to fetch basic events: ${response.status} ${response.statusText}`);
      }
  
      const dateKey = `${selectedMonth}-${selectedDay}`;
      
      setLocalEvents(prev => ({
        ...prev,
        [dateKey]: {
          basic: data.events || [],
          full: prev[dateKey]?.full || [],
          eventsByPeriod: data.eventsByPeriod || {},
          totalEvents: data.totalEvents || 0
        }
      }));
  
      setCurrentView('basic');
  
    } catch (err) {
      console.error('❌ Error fetching basic events:', err);
      setError(err instanceof Error ? err.message : 'Failed to fetch basic events');
    } finally {
      setLoading(false);
    }
  };

  const generateFullEvent = async (basicEvent: BasicEvent) => {
    setGeneratingId(basicEvent.id);
    setError('');
  
    try {
      const response = await fetch('/api/generate-single-event', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          event: basicEvent,
          month: selectedMonth,
          day: selectedDay,
        })
      });
  
      let data;
      try {
        data = await response.json();
      } catch (err) {
        throw new Error('Invalid or empty response from server');
      }
  
      if (!response.ok) {
        throw new Error(data.error || 'Failed to generate event content');
      }
  
      // 🔍 DEBUG: Log what we're getting back from the API
      console.log('🔍 DEBUG: Full API response:', data);
      console.log('🔍 DEBUG: Event data structure:', {
        hasSlides: !!data.event?.slides,
        slidesLength: data.event?.slides?.length,
        hasVideoPrompts: !!data.event?.videoPrompts,
        videoPromptsLength: data.event?.videoPrompts?.length,
        hasImageUrl: !!data.event?.imageUrl,
        imageUrl: data.event?.imageUrl?.substring(0, 50) + '...'
      });
  
      const dateKey = `${selectedMonth}-${selectedDay}`;
      const fullEvent: FullEvent = {
        ...data.event,
        completedShort: false
      };
  
      // 🔍 DEBUG: Log the final event object
      console.log('🔍 DEBUG: Final event object being saved:', {
        id: fullEvent.id,
        hasImageUrl: !!fullEvent.imageUrl,
        hasSlides: !!fullEvent.slides,
        hasVideoPrompts: !!fullEvent.videoPrompts
      });
  
      setLocalEvents(prev => ({
        ...prev,
        [dateKey]: {
          basic: prev[dateKey]?.basic?.map(e =>
            e.id === basicEvent.id ? { ...e, generated: true } : e
          ) || [],
          full: [...(prev[dateKey]?.full || []), fullEvent]
        }
      }));
  
      setCurrentView('full');
  
    } catch (err) {
      console.error('Error generating full event:', err);
      setError(err instanceof Error ? err.message : 'Failed to generate event content');
    } finally {
      setGeneratingId('');
    }
  };

  const toggleEventCompletion = (eventId: string) => {
    const dateKey = `${selectedMonth}-${selectedDay}`;
    
    setLocalEvents(prev => ({
      ...prev,
      [dateKey]: {
        ...prev[dateKey],
        full: prev[dateKey]?.full?.map((event: FullEvent) => 
          event.id === eventId 
            ? { ...event, completedShort: !event.completedShort }
            : event
        ) || []
      }
    }));
  };

  const deleteGeneratedEvent = (eventId: string) => {
    if (!confirm('Are you sure you want to delete this generated event?')) {
      return;
    }

    const dateKey = `${selectedMonth}-${selectedDay}`;
    
    setLocalEvents(prev => ({
      ...prev,
      [dateKey]: {
        basic: prev[dateKey]?.basic?.map(e => 
          e.id === eventId ? { ...e, generated: false } : e
        ) || [],
        full: prev[dateKey]?.full?.filter((e: FullEvent) => e.id !== eventId) || []
      }
    }));
  };

  const renderVideoWithRemotion = async (event: FullEvent) => {
    setRenderingVideo(event.id);
    setError('');

    try {
      const response = await fetch('/api/render-video', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ 
          event: event,
          month: selectedMonth,  // Make sure these are defined
          day: selectedDay       // Make sure these are defined
        })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to render video');
      }

      setRenderedVideos(prev => ({
        ...prev,
        [event.id]: data.videoUrl
      }));

      console.log('✅ Video rendered successfully:', data.videoUrl);

    } catch (err) {
      console.error('Error rendering video:', err);
      setError(err instanceof Error ? err.message : 'Failed to render video');
    } finally {
      setRenderingVideo('');
    }
  };

  const deleteAllEvents = async () => {
    if (!confirm('Are you sure you want to delete ALL local data? This cannot be undone.')) {
      return;
    }

    setLocalEvents({});
    alert('All local data has been cleared');
  };

  const exportLocalData = () => {
    const dataStr = JSON.stringify(localEvents, null, 2);
    const dataUri = 'data:application/json;charset=utf-8,'+ encodeURIComponent(dataStr);
    
    const exportFileDefaultName = `breaking-history-events-${new Date().toISOString().split('T')[0]}.json`;
    
    const linkElement = document.createElement('a');
    linkElement.setAttribute('href', dataUri);
    linkElement.setAttribute('download', exportFileDefaultName);
    linkElement.click();
  };

  // Computed values
  const currentDateData = selectedMonth && selectedDay 
    ? localEvents[`${selectedMonth}-${selectedDay}`] || { basic: [], full: [] }
    : { basic: [], full: [] };

  const completedCount = currentDateData.full.filter((event: FullEvent) => event.completedShort).length;
  const totalFullCount = currentDateData.full.length;

  return (
    <div className="max-w-7xl mx-auto p-6 bg-gray-50 min-h-screen">
      <div className="bg-white rounded-lg shadow-lg p-6 mb-6">
        <h1 className="text-3xl font-bold text-gray-800 mb-2 flex items-center gap-2">
          <Calendar className="text-blue-600" />
          Breaking History Dashboard
        </h1>
        <p className="text-gray-600 mb-4">Two-step workflow: First fetch events, then generate content for interesting ones</p>
        
        <StatsOverview localEvents={localEvents} />

        <DateControls
          selectedDate={selectedDate}
          setSelectedDate={setSelectedDate}
          selectedCategory={selectedCategory}
          setSelectedCategory={setSelectedCategory}
          loading={loading}
          fetchBasicEvents={fetchBasicEvents}
          currentView={currentView}
          setCurrentView={setCurrentView}
          basicEventsCount={currentDateData.basic.length}
          fullEventsCount={currentDateData.full.length}
          deleteAllEvents={deleteAllEvents}
          exportLocalData={exportLocalData}
        />

        <StatusNotifications
          renderingVideo={renderingVideo}
          copiedText={copiedText}
          error={error}
        />

        {/* Current Date Events */}
        {selectedDate && (
          <div className="border-t pt-4">
            {currentView === 'basic' && (
              <BasicEventsView
                events={currentDateData.basic}
                selectedCategory={selectedCategory}
                selectedMonth={selectedMonth}
                selectedDay={selectedDay}
                generatingId={generatingId}
                onGenerateFullEvent={generateFullEvent}
                formatDateForDisplay={formatDateForDisplay}
              />
            )}

            {currentView === 'full' && (
         <FullEventsView
         events={currentDateData.full}
         showCompletedOnly={showCompletedOnly}
         setShowCompletedOnly={setShowCompletedOnly}
         selectedMonth={selectedMonth}
         selectedDay={selectedDay}
         completedCount={completedCount}
         totalFullCount={totalFullCount}
         regeneratingImageId={regeneratingImageId}
         renderingVideo={renderingVideo}
         renderedVideos={renderedVideos}
         generatingVideosId={generatingVideosId} // Add this
         onToggleEventCompletion={toggleEventCompletion}
         onRegenerateImage={regenerateImage}
         onRenderVideo={renderVideoWithRemotion}
         onDeleteGeneratedEvent={deleteGeneratedEvent}
         onCopyToClipboard={copyToClipboard}
         onDownloadImage={downloadImage}
         onGenerateVideos={generateVideos} // Add this
         formatDateForDisplay={formatDateForDisplay}
       />
            )}
          </div>
        )}
      </div>

      <AllDatesOverview
        localEvents={localEvents}
        selectedMonth={selectedMonth}
        selectedDay={selectedDay}
        onDateSelect={setSelectedDate}
        formatDateForDisplay={formatDateForDisplay}
      />
    </div>
  );
};

export default BreakingHistoryDashboard;