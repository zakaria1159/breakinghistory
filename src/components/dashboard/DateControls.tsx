import React from 'react';
import { RefreshCw, Clock, Zap, Trash2, Download } from 'lucide-react';

interface DateControlsProps {
  selectedDate: string;
  setSelectedDate: (date: string) => void;
  selectedCategory: string;
  setSelectedCategory: (category: string) => void;
  loading: boolean;
  fetchBasicEvents: () => void;
  currentView: 'basic' | 'full';
  setCurrentView: (view: 'basic' | 'full') => void;
  basicEventsCount: number;
  fullEventsCount: number;
  deleteAllEvents: () => void;
  exportLocalData: () => void;
}

export const DateControls: React.FC<DateControlsProps> = ({
  selectedDate,
  setSelectedDate,
  selectedCategory,
  setSelectedCategory,
  loading,
  fetchBasicEvents,
  currentView,
  setCurrentView,
  basicEventsCount,
  fullEventsCount,
  deleteAllEvents,
  exportLocalData
}) => {
  return (
    <div className="flex flex-wrap gap-4 items-center mb-6">
      <div className="flex items-center gap-2">
        <label className="text-sm font-medium text-gray-700">Select Date:</label>
        <input
          type="date"
          value={selectedDate}
          onChange={(e) => setSelectedDate(e.target.value)}
          className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
      </div>

      <div className="flex items-center gap-2">
        <label className="text-sm font-medium text-gray-700">Category:</label>
        <select
          value={selectedCategory}
          onChange={(e) => setSelectedCategory(e.target.value)}
          className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          <option value="all">All Events</option>
          <option value="funny">😄 Funny Events</option>
          <option value="creepy">👻 Creepy Events</option>
          <option value="political">🏛️ Political Events</option>
          <option value="war">⚔️ War Events</option>
          <option value="science">🔬 Science Events</option>
          <option value="culture">🎭 Culture Events</option>
          <option value="crime">🔍 Crime Events</option>
          <option value="disaster">🌪️ Disaster Events</option>
        </select>
      </div>
      
      <button
        onClick={fetchBasicEvents}
        disabled={loading || !selectedDate}
        className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {loading ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Clock className="w-4 h-4" />}
        Fetch Events
      </button>

      {basicEventsCount > 0 && (
        <div className="flex items-center gap-2 border-l pl-4">
          <button
            onClick={() => setCurrentView('basic')}
            className={`flex items-center gap-2 px-3 py-2 rounded-md ${
              currentView === 'basic' ? 'bg-blue-100 text-blue-800' : 'bg-gray-100 text-gray-700'
            }`}
          >
            <Clock className="w-4 h-4" />
            Basic Events ({basicEventsCount})
          </button>
          <button
            onClick={() => setCurrentView('full')}
            className={`flex items-center gap-2 px-3 py-2 rounded-md ${
              currentView === 'full' ? 'bg-purple-100 text-purple-800' : 'bg-gray-100 text-gray-700'
            }`}
          >
            <Zap className="w-4 h-4" />
            Generated ({fullEventsCount})
          </button>
        </div>
      )}

      <button
        onClick={deleteAllEvents}
        className="flex items-center gap-2 px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700"
      >
        <Trash2 className="w-4 h-4" />
        Clear All
      </button>

      <button
        onClick={exportLocalData}
        className="flex items-center gap-2 px-4 py-2 bg-gray-600 text-white rounded-md hover:bg-gray-700"
      >
        <Download className="w-4 h-4" />
        Export Data
      </button>
    </div>
  );
};
