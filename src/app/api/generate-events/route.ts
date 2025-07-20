// app/api/generate-events/route.ts
import { NextRequest } from 'next/server'
import { sanityClient } from '@/lib/sanityClient'
import { generateEventContent } from '@/lib/generateEventsData' // Import your updated function

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url)
  const month = searchParams.get('month')
  const day = searchParams.get('day')

  if (!month || !day) {
    return Response.json({ error: 'Missing month or day' }, { status: 400 })
  }

  try {
    console.log(`🚀 Generating events for ${month}-${day}...`)
    
    // Use your updated function that generates images
    const formattedEvents = await generateEventContent(month, day)
    
    console.log(`📝 Saving ${formattedEvents.length} events to Sanity...`)

    // Save each event to Sanity with image data
    const savedEvents = [];
    for (const event of formattedEvents) {
      console.log(`💾 Saving event: ${event.title}`)
      console.log(`🖼️ Image URL: ${event.imageUrl ? 'Generated' : 'Missing'}`)
      
      const savedEvent = await sanityClient.create({
        _type: 'event',
        title: event.title,
        year: event.year,
        description: event.description,
        category: event.category,
        date: `${month}-${day}`,
        slides: event.slides,
        imageUrl: event.imageUrl,
        imagePrompt: event.imagePrompt,
        slug: {
          _type: 'slug',
          current: event.title
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, '-')
            .replace(/^-+|-+$/g, '')
        },
        createdAt: new Date().toISOString(),
      });
      
      savedEvents.push(savedEvent);
      console.log(`✅ Saved: ${event.title}`);
    }

    console.log(`🎉 Successfully saved all ${savedEvents.length} events!`)

    return Response.json({ 
      success: true, 
      events: savedEvents,
      message: `Generated and saved ${savedEvents.length} events with images`
    })

  } catch (error) {
    console.error('❌ Error in generate-events route:', error)
    return Response.json({ 
      error: 'Failed to generate events', 
      details: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 })
  }
}