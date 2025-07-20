// types/dashboard.ts - Single Image System
export interface BasicEvent {
    id: string;
    title: string;
    year: number;
    category: 'War' | 'Crime' | 'Culture' | 'Science' | 'Politics' | 'Other';
    description: string;
    generated: boolean;
    fetchCategory?: string;
  }
  
  export interface FullEvent extends BasicEvent {
    urgentTitle: string;
    urgentDescription: string;
    slides: string[];
    videoPrompts: string[];
    imageUrl?: string; // Single image URL
    imagePrompt?: string; // Single image prompt
    completedShort: boolean;
    generatedAt: string;
    videoUrls?: string[];
  }
  
  export interface LocalEvents {
    [dateKey: string]: {
      basic: BasicEvent[];
      full: FullEvent[];
    };
  }