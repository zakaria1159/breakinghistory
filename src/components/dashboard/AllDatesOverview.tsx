import React from 'react';
import { LocalEvents, FullEvent } from '@/components/types/dashboard';

interface AllDatesOverviewProps {
  localEvents: LocalEvents;
  selectedMonth: string;
  selectedDay: string;
  onDateSelect: (date: string) => void;
  formatDateForDisplay: (month: string, day: string) => string;
}

export const AllDatesOverview: React.FC<AllDatesOverviewProps> = ({
  localEvents,
  selectedMonth,
  selectedDay,
  onDateSelect,
  formatDateForDisplay
}) => {
  const allDates = Object.keys(localEvents).sort();

  if (allDates.length === 0) return null;

  return (
    <div className="bg-white rounded-lg shadow-lg p-6">
      <h2 className="text-xl font-semibold text-gray-800 mb-4">All Explored Dates</h2>
      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-3">
        {allDates.map(date => {
          const dateData = localEvents[date];
          const basicCount = dateData.basic.length;
          const fullCount = dateData.full.length;
          const completed = dateData.full.filter((e: FullEvent) => e.completedShort).length;
          
          return (
            <div 
              key={date}
              className={`p-3 rounded-lg border-2 cursor-pointer transition-all ${
                date === `${selectedMonth}-${selectedDay}`
                  ? 'border-blue-500 bg-blue-50'
                  : 'border-gray-200 hover:border-gray-300'
              }`}
              onClick={() => onDateSelect(`2024-${date}`)}
            >
              <div className="font-medium text-sm text-gray-800 mb-1">
                {formatDateForDisplay(date.split('-')[0], date.split('-')[1])}
              </div>
              <div className="text-xs text-gray-600 space-y-1">
                <div>{basicCount} events found</div>
                <div>{fullCount} generated</div>
                <div>{completed} completed</div>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2 mt-2">
                <div 
                  className="bg-green-600 h-2 rounded-full transition-all duration-300"
                  style={{ width: `${fullCount > 0 ? (completed / fullCount) * 100 : 0}%` }}
                ></div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};