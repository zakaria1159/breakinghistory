import React from 'react';
import { RefreshCw, Check, Zap } from 'lucide-react';
import { BasicEvent } from '@/components/types/dashboard';

interface BasicEventCardProps {
  event: BasicEvent;
  generatingId: string;
  onGenerateFullEvent: (event: BasicEvent) => void;
}

export const BasicEventCard: React.FC<BasicEventCardProps> = ({
  event,
  generatingId,
  onGenerateFullEvent
}) => {
  return (
    <div className="bg-white border rounded-lg p-4 shadow-sm hover:shadow-md transition-shadow">
      <div className="flex items-start justify-between mb-3">
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-2">
            <span className={`px-2 py-1 rounded-full text-xs font-medium ${
              event.category === 'War' ? 'bg-red-100 text-red-800' :
              event.category === 'Politics' ? 'bg-blue-100 text-blue-800' :
              event.category === 'Science' ? 'bg-green-100 text-green-800' :
              event.category === 'Culture' ? 'bg-purple-100 text-purple-800' :
              event.category === 'Crime' ? 'bg-orange-100 text-orange-800' :
              'bg-gray-100 text-gray-800'
            }`}>
              {event.category}
            </span>
            <span className="text-sm text-gray-500">{event.year}</span>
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
            {event.generated && (
              <span className="bg-green-100 text-green-800 px-2 py-1 rounded-full text-xs">
                Generated
              </span>
            )}
          </div>
          <h3 className="font-semibold text-gray-800 mb-2">
            {event.title}
          </h3>
          <p className="text-sm text-gray-600 mb-3">
            {event.description}
          </p>
        </div>
      </div>
      
      <button
        onClick={() => onGenerateFullEvent(event)}
        disabled={generatingId === event.id || event.generated}
        className={`w-full flex items-center justify-center gap-2 px-4 py-2 rounded-md ${
          event.generated 
            ? 'bg-green-100 text-green-800 cursor-not-allowed' 
            : 'bg-blue-600 text-white hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed'
        }`}
      >
        {generatingId === event.id ? (
          <>
            <RefreshCw className="w-4 h-4 animate-spin" />
            Generating...
          </>
        ) : event.generated ? (
          <>
            <Check className="w-4 h-4" />
            Generated
          </>
        ) : (
          <>
            <Zap className="w-4 h-4" />
            Generate Content
          </>
        )}
      </button>
    </div>
  );
};