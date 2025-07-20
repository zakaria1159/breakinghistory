import React from 'react';
import { FullEvent, LocalEvents } from '@/components/types/dashboard';

interface StatsOverviewProps {
  localEvents: LocalEvents;
}

export const StatsOverview: React.FC<StatsOverviewProps> = ({ localEvents }) => {
  const allDates = Object.keys(localEvents).sort();
  const totalBasicEvents = Object.values(localEvents).reduce((sum, data) => sum + data.basic.length, 0);
  const totalFullEvents = Object.values(localEvents).reduce((sum, data) => sum + data.full.length, 0);
  const totalCompleted = Object.values(localEvents).reduce((sum, data) => 
    sum + data.full.filter((event: FullEvent) => event.completedShort).length, 0
  );

  return (
    <div className="grid grid-cols-1 md:grid-cols-5 gap-4 mb-6">
      <div className="bg-blue-50 p-4 rounded-lg">
        <div className="text-2xl font-bold text-blue-600">{allDates.length}</div>
        <div className="text-sm text-gray-600">Dates Explored</div>
      </div>
      <div className="bg-green-50 p-4 rounded-lg">
        <div className="text-2xl font-bold text-green-600">{totalBasicEvents}</div>
        <div className="text-sm text-gray-600">Events Found</div>
      </div>
      <div className="bg-purple-50 p-4 rounded-lg">
        <div className="text-2xl font-bold text-purple-600">{totalFullEvents}</div>
        <div className="text-sm text-gray-600">Content Generated</div>
      </div>
      <div className="bg-orange-50 p-4 rounded-lg">
        <div className="text-2xl font-bold text-orange-600">{totalCompleted}</div>
        <div className="text-sm text-gray-600">Shorts Completed</div>
      </div>
      <div className="bg-red-50 p-4 rounded-lg">
        <div className="text-2xl font-bold text-red-600">
          {totalFullEvents > 0 ? Math.round((totalCompleted / totalFullEvents) * 100) : 0}%
        </div>
        <div className="text-sm text-gray-600">Success Rate</div>
      </div>
    </div>
  );
};