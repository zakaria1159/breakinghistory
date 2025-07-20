import React from 'react';
import { BasicEventCard } from './BasicEventCard';
import { BasicEvent } from '@/components/types/dashboard';

interface BasicEventsViewProps {
  events: BasicEvent[];
  selectedCategory: string;
  selectedMonth: string;
  selectedDay: string;
  generatingId: string;
  onGenerateFullEvent: (event: BasicEvent) => void;
  formatDateForDisplay: (month: string, day: string) => string;
}

export const BasicEventsView: React.FC<BasicEventsViewProps> = ({
  events,
  selectedCategory,
  selectedMonth,
  selectedDay,
  generatingId,
  onGenerateFullEvent,
  formatDateForDisplay
}) => {
  const getCategoryTitle = () => {
    if (selectedCategory === 'all') return 'Historical Events';
    const categoryMap: { [key: string]: string } = {
      'funny': '😄 Funny Events',
      'creepy': '👻 Creepy Events',
      'political': '🏛️ Political Events',
      'war': '⚔️ War Events',
      'science': '🔬 Science Events',
      'culture': '🎭 Culture Events',
      'crime': '🔍 Crime Events',
      'disaster': '🌪️ Disaster Events'
    };
    return categoryMap[selectedCategory] || 'Events';
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-xl font-semibold text-gray-800">
          {getCategoryTitle()} for {formatDateForDisplay(selectedMonth, selectedDay)}
        </h2>
        {selectedCategory !== 'all' && (
          <span className="text-sm text-gray-500 bg-gray-100 px-3 py-1 rounded-full">
            Filtered by {selectedCategory}
          </span>
        )}
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {events.map((event) => (
          <BasicEventCard
            key={event.id}
            event={event}
            generatingId={generatingId}
            onGenerateFullEvent={onGenerateFullEvent}
          />
        ))}
      </div>
      
      {events.length === 0 && (
        <div className="text-center py-8 text-gray-500">
          No content generated yet. Go to "Basic Events" tab and click "Generate Content" on events you find interesting!
        </div>
      )}
    </div>
  );
};
