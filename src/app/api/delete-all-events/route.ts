import { NextRequest } from 'next/server'
import { sanityClient } from '@/lib/sanityClient'

export async function DELETE(req: NextRequest) {
  try {
    console.log('🗑️ Starting to delete all events...')
    
    // Fetch all events
    const events = await sanityClient.fetch('*[_type == "event"]')
    
    if (events.length === 0) {
      console.log('📭 No events found to delete')
      return Response.json({ 
        success: true, 
        message: 'No events found to delete',
        deletedCount: 0
      })
    }

    console.log(`📋 Found ${events.length} events to delete`)
    
    // Delete all events using transaction for better performance
    const transaction = sanityClient.transaction()
    
    events.forEach((event: any) => {
      transaction.delete(event._id)
      console.log(`🗑️ Queued for deletion: ${event.title}`)
    })
    
    // Execute the transaction
    await transaction.commit()
    
    console.log(`✅ Successfully deleted ${events.length} events!`)
    
    return Response.json({ 
      success: true, 
      message: `Successfully deleted ${events.length} events`,
      deletedCount: events.length,
      deletedEvents: events.map((e: any) => ({ id: e._id, title: e.title }))
    })

  } catch (error) {
    console.error('❌ Error deleting events:', error)
    return Response.json({ 
      error: 'Failed to delete events', 
      details: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 })
  }
}

// Optional: Add GET method to see how many events exist before deleting
export async function GET(req: NextRequest) {
  try {
    const events = await sanityClient.fetch('*[_type == "event"]')
    
    return Response.json({
      success: true,
      eventCount: events.length,
      events: events.map((e: any) => ({
        id: e._id,
        title: e.title,
        year: e.year,
        date: e.date
      }))
    })
  } catch (error) {
    console.error('❌ Error fetching events:', error)
    return Response.json({ 
      error: 'Failed to fetch events', 
      details: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 })
  }
}