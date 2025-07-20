// app/api/generate-single-event/route.ts - Single Image System
import { NextRequest } from 'next/server'
import { generateSingleEventContent } from '@/lib/generateEventsData'

export async function POST(req: NextRequest) {
 try {
   const { event, month, day } = await req.json();
   
   console.log('🚀 Starting single event generation for:', event.title);
   console.log('🔍 Request data:', { eventId: event.id, month, day });
   
   // Generate content using the updated single image function
   const generatedEvent = await generateSingleEventContent(event);
   
   console.log('🔍 Generated event received:', {
     title: generatedEvent.urgentTitle,
     hasSlides: !!generatedEvent.slides,
     hasVideoPrompts: !!generatedEvent.videoPrompts,
     hasImageUrl: !!generatedEvent.imageUrl
   });
   
   // Create the final event object with all required fields
   const finalEvent = {
     ...event,
     ...generatedEvent,
     generatedAt: new Date().toISOString(),
   };
   
   console.log('🎯 Final event being returned:', {
     id: finalEvent.id,
     urgentTitle: finalEvent.urgentTitle,
     hasSlides: !!finalEvent.slides,
     slidesCount: finalEvent.slides?.length,
     hasVideoPrompts: !!finalEvent.videoPrompts,
     videoPromptsCount: finalEvent.videoPrompts?.length,
     hasImageUrl: !!finalEvent.imageUrl,
     imageUrlPreview: finalEvent.imageUrl?.substring(0, 50) + '...',
     generatedAt: finalEvent.generatedAt
   });
   
   return Response.json({
     success: true,
     event: finalEvent,
     message: 'Single event generated successfully'
   });
   
 } catch (error) {
   console.error('❌ API Error in generate-single-event:', error);
   console.error('❌ Error stack:', error instanceof Error ? error.stack : 'No stack trace');
   
   return Response.json({ 
     error: 'Failed to generate event content',
     details: error instanceof Error ? error.message : 'Unknown error'
   }, { status: 500 });
 }
}