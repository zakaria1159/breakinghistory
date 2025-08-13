// types/dashboard.ts - With Multiple Images and Videos Support
export interface BasicEvent {
  id: string;
  title: string;
  year: number;
  category: 'War' | 'Crime' | 'Culture' | 'Science' | 'Politics' | 'Other'| 'Sport' | 'Disaster' | 'حروب' | 'كوارث' | 'Space';
  description: string;
  generated: boolean;
  fetchCategory?: string;
}

export interface EventImage {
  id: string;
  url: string;
  isMain: boolean;
  prompt?: string;
  uploadedAt: string;
  fileName?: string;
}

export interface EventVideo {
  id: string;
  url: string;
  isMain: boolean;
  prompt?: string;
  uploadedAt: string;
  fileName: string;
  fileSize: number;
  duration?: number;
}

export interface FullEvent extends BasicEvent {
  urgentTitle: string;
  urgentDescription: string;
  slides: string[];
  videoPrompts: string[];
  
  // Updated image system
  imageUrl?: string; // Legacy - keep for backward compatibility
  imagePrompt?: string; // Legacy - keep for backward compatibility
  images: EventImage[]; // New: Array of images
  
  // Updated video system
  videoUrls?: string[]; // Legacy - keep for backward compatibility
  videos: EventVideo[]; // New: Array of videos with metadata
  
  completedShort: boolean;
  generatedAt: string;
  
  // Category and year are inherited from BasicEvent and are editable
}

export interface LocalEvents {
  [dateKey: string]: {
    basic: BasicEvent[];
    full: FullEvent[];
  };
}