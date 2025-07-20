// app/api/fetch-basic-events/route.ts
import { NextRequest } from 'next/server'

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url)
  const month = searchParams.get('month')
  const day = searchParams.get('day')
  const category = searchParams.get('category') || 'all'

  console.log(`🔍 API received - month: "${month}", day: "${day}", category: "${category}"`);

  if (!month || !day) {
    console.error('❌ Missing parameters:', { month, day });
    return Response.json({ error: 'Missing month or day' }, { status: 400 })
  }

  // Quick test of getMonthNumber function
  console.log(`🧪 Testing getMonthNumber with "${month}":`);
  const testResult = getMonthNumber(month);
  console.log(`🧪 Test result: ${testResult}`);

  try {
    console.log(`🔍 Fetching ${category} events for ${month}-${day} from Wikipedia...`)
    
    // Convert month name to number for Wikipedia API
    const monthNumber = getMonthNumber(month);
    console.log(`🔢 Month "${month}" converted to number: ${monthNumber}`);
    
    if (!monthNumber) {
      console.error(`❌ Invalid month name: "${month}"`);
      console.error(`❌ getMonthNumber returned: ${monthNumber}`);
      return Response.json({ error: `Invalid month name: "${month}"` }, { status: 400 })
    }

    // Fetch from Wikipedia's "On This Day" API with correct endpoint
    const wikipediaUrl = `https://en.wikipedia.org/api/rest_v1/feed/onthisday/all/${String(monthNumber).padStart(2, '0')}/${String(day).padStart(2, '0')}`;
    
    console.log(`📡 Calling Wikipedia API: ${wikipediaUrl}`);
    
    const response = await fetch(wikipediaUrl, {
      headers: {
        'User-Agent': 'BreakingHistoryApp/1.0 (https://example.com)',
        'Accept': 'application/json',
      }
    });

    console.log(`📡 Wikipedia API response status: ${response.status} ${response.statusText}`);

    if (!response.ok) {
      console.error(`❌ Wikipedia API error: ${response.status} ${response.statusText}`);
      
      // Try to get more error details
      try {
        const errorText = await response.text();
        console.error(`❌ Wikipedia error details:`, errorText);
      } catch (e) {
        console.error(`❌ Could not read error details`);
      }
      
      throw new Error(`Wikipedia API error: ${response.status} ${response.statusText}`);
    }

    const wikipediaData = await response.json();
    
    // Validate JSON structure
    if (!wikipediaData || typeof wikipediaData !== 'object') {
      console.error('❌ Invalid JSON structure from Wikipedia');
      throw new Error('Wikipedia returned invalid data');
    }
    
    console.log(`📚 Wikipedia response structure:`, {
      hasEvents: !!wikipediaData.events,
      hasBirths: !!wikipediaData.births,
      hasDeaths: !!wikipediaData.deaths,
      eventsCount: wikipediaData.events?.length || 0,
      birthsCount: wikipediaData.births?.length || 0,
      deathsCount: wikipediaData.deaths?.length || 0
    });
    
    // Extract events from Wikipedia response
    const allEvents = [
      ...(wikipediaData.events || []),
      ...(wikipediaData.births || []).map((birth: any) => ({
        ...birth,
        text: `${birth.text} was born`,
        category: 'Culture'
      })),
      ...(wikipediaData.deaths || []).map((death: any) => ({
        ...death,
        text: `${death.text} died`,
        category: 'Culture'
      }))
    ];

    console.log(`📚 Wikipedia returned ${allEvents.length} total events`);
    console.log(`📚 Events breakdown:`, {
      events: wikipediaData.events?.length || 0,
      births: wikipediaData.births?.length || 0,
      deaths: wikipediaData.deaths?.length || 0
    });

    // Process and categorize events
    const processedEvents = allEvents.map((event: any, index: number) => {
      const title = cleanEventTitle(event.text);
      const year = event.year;
      const description = event.pages?.[0]?.extract || `Historical event that occurred on ${month} ${day}, ${year}.`;
      
      // Get the standard category
      const standardCategory = categorizeEvent(title, description);
      
      // Check for special categories
      const isFunny = identifyFunnyEvents(title, description);
      const isCreepy = identifyCreepyEvents(title, description);
      
      console.log(`📝 Processing event ${index + 1}:`, {
        originalText: event.text,
        cleanedTitle: title,
        year: year,
        category: standardCategory,
        funny: isFunny,
        creepy: isCreepy,
        descriptionLength: description.length
      });
      
      return {
        title,
        year,
        category: standardCategory,
        specialCategories: {
          funny: isFunny,
          creepy: isCreepy
        },
        description: description.length > 200 ? description.substring(0, 200) + '...' : description,
        source: 'wikipedia',
        wikipediaUrl: event.pages?.[0]?.content_urls?.desktop?.page
      };
    });

    console.log(`🔄 Processed ${processedEvents.length} events`);

    // Filter by category if specified
    let filteredEvents = processedEvents;
    if (category !== 'all') {
      console.log(`🔍 Filtering by category: ${category}`);
      
      if (category === 'funny') {
        filteredEvents = processedEvents.filter(event => event.specialCategories.funny);
        console.log(`😄 Found ${filteredEvents.length} funny events`);
      } else if (category === 'creepy') {
        filteredEvents = processedEvents.filter(event => event.specialCategories.creepy);
        console.log(`👻 Found ${filteredEvents.length} creepy events`);
      } else {
        // Standard category filtering (political->Politics, war->War, etc.)
        const categoryMap: { [key: string]: string } = {
          'political': 'Politics',
          'war': 'War',
          'science': 'Science',
          'culture': 'Culture',
          'crime': 'Crime',
          'disaster': 'Other'
        };
        
        const targetCategory = categoryMap[category.toLowerCase()] || 
                              category.charAt(0).toUpperCase() + category.slice(1).toLowerCase();
        
        filteredEvents = processedEvents.filter(event => 
          event.category.toLowerCase() === targetCategory.toLowerCase()
        );
        console.log(`🔍 Found ${filteredEvents.length} ${targetCategory} events`);
      }
      
      // If not enough events found, add some related ones
      if (filteredEvents.length < 3) {
        console.log(`⚠️ Only ${filteredEvents.length} ${category} events found, adding related events`);
        const additionalEvents = processedEvents.filter(event => 
          !filteredEvents.includes(event) && (
            isRelatedCategory(event.category, category) ||
            (category === 'funny' && event.specialCategories.creepy) || // Some overlap
            (category === 'creepy' && event.specialCategories.funny)    // Some overlap
          )
        ).slice(0, 5); // Add up to 5 more
        
        filteredEvents = [...filteredEvents, ...additionalEvents];
        console.log(`🔍 After adding related: ${filteredEvents.length} events`);
      }
    }
    // Sort by year (oldest first for chronological order) and organize by periods
    const allSortedEvents = filteredEvents.sort((a, b) => a.year - b.year);

    // Organize events by historical periods
    const organizedEvents = {
      ancient: allSortedEvents.filter(event => event.year < 500),
      classical: allSortedEvents.filter(event => event.year >= 500 && event.year < 1000),
      medieval: allSortedEvents.filter(event => event.year >= 1000 && event.year < 1500),
      earlyModern: allSortedEvents.filter(event => event.year >= 1500 && event.year < 1800),
      industrial: allSortedEvents.filter(event => event.year >= 1800 && event.year < 1900),
      earlyTwentieth: allSortedEvents.filter(event => event.year >= 1900 && event.year < 1950),
      midTwentieth: allSortedEvents.filter(event => event.year >= 1950 && event.year < 1980),
      modern: allSortedEvents.filter(event => event.year >= 1980)
    };

    console.log(`📊 Events organized by periods:`, {
      ancient: organizedEvents.ancient.length,
      classical: organizedEvents.classical.length,
      medieval: organizedEvents.medieval.length,
      earlyModern: organizedEvents.earlyModern.length,
      industrial: organizedEvents.industrial.length,
      earlyTwentieth: organizedEvents.earlyTwentieth.length,
      midTwentieth: organizedEvents.midTwentieth.length,
      modern: organizedEvents.modern.length
    });

    // Create final chronological list (remove the 15 limit for full historical view)
    const chronologicalEvents = allSortedEvents; // All events, chronologically ordered

    console.log(`📊 Final chronological events: ${chronologicalEvents.length}`);
    console.log(`📊 Sample timeline:`, chronologicalEvents.slice(0, 5).map(e => `${e.year}: ${e.title.substring(0, 50)}...`));

    // Add metadata
    const eventsWithIds = chronologicalEvents.map((event, index) => ({
      ...event,
      id: `${month}-${day}-${event.year}-${index}`,
      day: day,
      month: month,
      monthName: capitalizeMonth(month),
      generated: false,
      fetchCategory: category
    }));

    console.log(`✅ Returning ${eventsWithIds.length} ${category} events for ${month}-${day} in chronological order`);

    return Response.json({ 
      success: true, 
      events: eventsWithIds,
      eventsByPeriod: organizedEvents, // Include organized breakdown
      totalEvents: eventsWithIds.length,
      category: category,
      source: 'wikipedia',
      message: `Found ${eventsWithIds.length} ${category} events for ${month}-${day} from Wikipedia (chronological order)`
    });

  } catch (error) {
    console.error('❌ Error fetching events from Wikipedia:', error);
    
    // Fallback to a smaller set of well-known events if Wikipedia fails
    const fallbackEvents = getFallbackEvents(month, day, category);
    
    return Response.json({ 
      success: true,
      events: fallbackEvents,
      category: category,
      source: 'fallback',
      message: `Wikipedia unavailable, using fallback events for ${month}-${day}`,
      warning: 'Using limited fallback data due to API error'
    });
  }
}

// Helper function to convert month name OR number to number
function getMonthNumber(monthInput: string): number | null {
  console.log(`🔤 Converting month: "${monthInput}" (type: ${typeof monthInput})`);
  
  // First check if it's already a number (like "07", "7", "12")
  const numericMonth = parseInt(monthInput);
  console.log(`🔢 Parsed as number: ${numericMonth}, isNaN: ${isNaN(numericMonth)}`);
  
  if (!isNaN(numericMonth) && numericMonth >= 1 && numericMonth <= 12) {
    console.log(`✅ Valid numeric month detected: ${numericMonth}`);
    return numericMonth;
  }
  
  // If not numeric, treat as month name
  console.log(`🔤 Treating as month name...`);
  const months: { [key: string]: number } = {
    'january': 1, 'jan': 1,
    'february': 2, 'feb': 2,
    'march': 3, 'mar': 3,
    'april': 4, 'apr': 4,
    'may': 5,
    'june': 6, 'jun': 6,
    'july': 7, 'jul': 7,
    'august': 8, 'aug': 8,
    'september': 9, 'sep': 9, 'sept': 9,
    'october': 10, 'oct': 10,
    'november': 11, 'nov': 11,
    'december': 12, 'dec': 12
  };
  
  const lowerCaseMonth = monthInput.toLowerCase().trim();
  console.log(`🔤 Lowercase trimmed: "${lowerCaseMonth}"`);
  
  const result = months[lowerCaseMonth] || null;
  console.log(`🔢 Final result: ${result}`);
  
  return result;
}

// Helper function to convert month number to name
function getMonthName(monthInput: string): string {
  // Handle both month names and numbers
  if (isNaN(Number(monthInput))) {
    // It's already a month name, just capitalize properly
    const monthMap: { [key: string]: string } = {
      'january': 'January', 'jan': 'January',
      'february': 'February', 'feb': 'February', 
      'march': 'March', 'mar': 'March',
      'april': 'April', 'apr': 'April',
      'may': 'May',
      'june': 'June', 'jun': 'June',
      'july': 'July', 'jul': 'July',
      'august': 'August', 'aug': 'August',
      'september': 'September', 'sep': 'September',
      'october': 'October', 'oct': 'October',
      'november': 'November', 'nov': 'November',
      'december': 'December', 'dec': 'December'
    };
    return monthMap[monthInput.toLowerCase()] || monthInput;
  } else {
    // It's a number, convert to month name
    const monthNum = parseInt(monthInput);
    const months = ['January', 'February', 'March', 'April', 'May', 'June',
                    'July', 'August', 'September', 'October', 'November', 'December'];
    return months[monthNum - 1] || 'January';
  }
}

// Helper function to clean and format event titles
function cleanEventTitle(text: string): string {
  // Remove Wikipedia markup, clean up text
  let cleaned = text
    .replace(/\[\[([^\]]+)\]\]/g, '$1') // Remove [[links]]
    .replace(/\([^)]*\)/g, '') // Remove parentheses content
    .replace(/\s+/g, ' ') // Normalize whitespace
    .trim();
  
  // Ensure it's in past tense and descriptive
  if (!cleaned.includes(' was ') && !cleaned.includes(' were ') && !cleaned.includes(' died') && !cleaned.includes(' born')) {
    // Try to make it past tense if it's not already
    if (cleaned.includes(' becomes ')) {
      cleaned = cleaned.replace(' becomes ', ' became ');
    } else if (cleaned.includes(' is ')) {
      cleaned = cleaned.replace(' is ', ' was ');
    }
  }
  
  return cleaned;
}

// Helper function to categorize events
function categorizeEvent(title: string, description: string): string {
  const text = (title + ' ' + description).toLowerCase();
  
  // War-related keywords (enhanced)
  if (text.match(/\b(war|battle|invasion|siege|military|army|navy|soldier|combat|attack|defeat|victory|treaty|peace|bombing|conflict)\b/)) {
    return 'War';
  }
  
  // Political keywords (enhanced)
  if (text.match(/\b(president|king|queen|emperor|government|parliament|congress|election|revolution|coup|political|democracy|republic|independence|assassination|crowned|throne)\b/)) {
    return 'Politics';
  }
  
  // Science keywords (enhanced)
  if (text.match(/\b(discovery|invented|scientist|research|experiment|laboratory|medicine|technology|innovation|breakthrough|scientific|telescope|microscope|theory|vaccine)\b/)) {
    return 'Science';
  }
  
  // Crime keywords (enhanced)
  if (text.match(/\b(murder|killed|assassinated|crime|criminal|trial|court|prison|arrest|robbery|theft|executed|hanged|guillotine)\b/)) {
    return 'Crime';
  }
  
  // Culture keywords (enhanced)
  if (text.match(/\b(born|died|artist|musician|writer|book|film|art|culture|festival|ceremony|religious|church|cathedral|painted|composed|published)\b/)) {
    return 'Culture';
  }
  
  return 'Other';
}

// Helper function to check if categories are related
function isRelatedCategory(eventCategory: string, requestedCategory: string): boolean {
  const relatedCategories: { [key: string]: string[] } = {
    'war': ['Politics', 'Crime'],
    'politics': ['War', 'Crime'],
    'crime': ['Politics', 'War'],
    'science': ['Culture'],
    'culture': ['Science'],
    'funny': ['Culture', 'Other'], // Cultural events can be funny
    'creepy': ['Crime', 'War'],    // Crime and war events can be creepy
    'political': ['Politics', 'War'], // Alias
    'disaster': ['Other', 'Science']
  };
  
  
  return relatedCategories[requestedCategory.toLowerCase()]?.includes(eventCategory) || false;
}

function identifyFunnyEvents(title: string, description: string): boolean {
  const text = (title + ' ' + description).toLowerCase();
  
  // Keywords that might indicate funny/unusual events
  const funnyKeywords = [
    // Unusual animals
    'pig', 'chicken', 'elephant', 'monkey', 'parrot', 'horse', 'cow', 'duck', 'goose', 'penguin',
    // Unusual circumstances
    'naked', 'underwear', 'drunk', 'mistake', 'accidentally', 'wrong', 'bizarre', 'strange', 'odd',
    // Food-related incidents
    'potato', 'bread', 'beer', 'wine', 'cake', 'pie', 'sausage', 'cheese', 'feast',
    // Silly inventions or events
    'toilet', 'bathtub', 'umbrella', 'hat', 'pants', 'shoes', 'wig',
    // Unusual contests or celebrations
    'contest', 'competition', 'festival', 'parade', 'circus', 'carnival',
    // Things going wrong
    'collapsed', 'exploded', 'failed', 'backfired', 'misunderstood',
    // Unusual titles or positions
    'jester', 'fool', 'entertainer', 'comedian',
    // Weather-related unusual events
    'snow', 'hail', 'flood', 'drought', 'unusual weather',
    // Unusual marriages or relationships
    'married', 'divorce', 'wedding', 'eloped',
    // Pranks or jokes
    'prank', 'joke', 'hoax', 'fake', 'trick'
  ];
  
  // Check for multiple funny keywords (increases likelihood)
  const keywordMatches = funnyKeywords.filter(keyword => text.includes(keyword)).length;
  
  // Also check for inherently funny phrases
  const funnyPhrases = [
    'declared war on',
    'refused to',
    'mistakenly',
    'by accident',
    'forgot to',
    'was drunk',
    'wearing only',
    'escaped on',
    'disguised as',
    'pretended to be'
  ];
  
  const phraseMatches = funnyPhrases.some(phrase => text.includes(phrase));
  
  return keywordMatches >= 2 || phraseMatches;
}

function identifyCreepyEvents(title: string, description: string): boolean {
  const text = (title + ' ' + description).toLowerCase();
  
  // Keywords that might indicate creepy/dark events
  const creepyKeywords = [
    // Death and violence
    'murdered', 'killed', 'executed', 'beheaded', 'hanged', 'burned', 'tortured', 'massacre',
    // Supernatural/mysterious
    'ghost', 'haunted', 'cursed', 'witch', 'witchcraft', 'devil', 'demon', 'possessed',
    'mysterious', 'unexplained', 'vanished', 'disappeared', 'found dead',
    // Disease and plague
    'plague', 'epidemic', 'disease', 'infected', 'quarantine', 'symptoms', 'illness',
    // Dark historical events
    'inquisition', 'persecution', 'purge', 'genocide', 'atrocity', 'dungeon', 'torture chamber',
    // Gruesome details
    'blood', 'corpse', 'skull', 'bones', 'grave', 'cemetery', 'burial', 'tomb',
    // Natural disasters with dark implications
    'earthquake', 'volcano', 'tsunami', 'famine', 'starvation',
    // Accidents and tragedies
    'disaster', 'tragedy', 'accident', 'collapsed', 'fire', 'burned down', 'explosion',
    // Medieval/ancient dark practices
    'sacrifice', 'ritual', 'cult', 'occult', 'black magic', 'sorcery'
  ];
  
  // Check for creepy keywords
  const keywordMatches = creepyKeywords.filter(keyword => text.includes(keyword)).length;
  
  // Also check for inherently creepy phrases
  const creepyPhrases = [
    'found dead',
    'cause unknown',
    'never seen again',
    'mysterious circumstances',
    'without explanation',
    'mass death',
    'bodies discovered',
    'strange illness',
    'unexplained deaths'
  ];
  
  const phraseMatches = creepyPhrases.some(phrase => text.includes(phrase));
  
  return keywordMatches >= 2 || phraseMatches;
}


// Helper function to capitalize month names
function capitalizeMonth(monthInput: string): string {
  const monthMap: { [key: string]: string } = {
    'january': 'January', 'jan': 'January',
    'february': 'February', 'feb': 'February', 
    'march': 'March', 'mar': 'March',
    'april': 'April', 'apr': 'April',
    'may': 'May',
    'june': 'June', 'jun': 'June',
    'july': 'July', 'jul': 'July',
    'august': 'August', 'aug': 'August',
    'september': 'September', 'sep': 'September',
    'october': 'October', 'oct': 'October',
    'november': 'November', 'nov': 'November',
    'december': 'December', 'dec': 'December'
  };
  
  return monthMap[monthInput.toLowerCase()] || monthInput;
}

// Fallback events for when Wikipedia API is unavailable
function getFallbackEvents(month: string, day: string, category: string) {
  // A small set of well-known historical events as fallback
  // Convert month number to name for lookup
  const monthName = getMonthName(month);
  
  const fallbackData: { [key: string]: any[] } = {
    'march-15': [
      {
        title: 'Julius Caesar was assassinated in the Roman Senate',
        year: -44,
        category: 'Politics',
        description: 'Roman dictator Julius Caesar was stabbed to death by a group of senators on the Ides of March.'
      }
    ],
    'july-18': [
      {
        title: 'Great Fire of Rome began devastating the city',
        year: 64,
        category: 'Other',
        description: 'A massive fire started in Rome that would burn for six days and seven nights, destroying much of the city.'
      }
    ],
    'july-20': [
      {
        title: 'Apollo 11 moon landing occurred',
        year: 1969,
        category: 'Science',
        description: 'Neil Armstrong and Buzz Aldrin became the first humans to land on the Moon.'
      }
    ],
    'december-7': [
      {
        title: 'Pearl Harbor was attacked by Japan',
        year: 1941,
        category: 'War',
        description: 'Japanese forces launched a surprise attack on the US naval base at Pearl Harbor, Hawaii.'
      }
    ]
  };
  
  // Try multiple key formats
  const keys = [
    `${monthName.toLowerCase()}-${day}`,  // "july-18"
    `${month.toLowerCase()}-${day}`,      // "07-18" 
    `${parseInt(month)}-${day}`           // "7-18"
  ];
  
  console.log(`🔍 Trying fallback keys:`, keys);
  
  let events: any[] = [];
  for (const key of keys) {
    if (fallbackData[key]) {
      events = fallbackData[key];
      console.log(`✅ Found fallback events for key: ${key}`);
      break;
    }
  }
  
  if (events.length === 0) {
    console.log(`⚠️ No fallback events found for any key`);
    // Return a generic event for the date
    events = [{
      title: `Historical events occurred on this date`,
      year: 2000,
      category: 'Other',
      description: `Various historical events happened on ${monthName} ${day} throughout history.`
    }];
  }
  
  return events.map((event, index) => ({
    ...event,
    id: `fallback-${month}-${day}-${event.year}-${index}`,
    day: day,
    month: month,
    monthName: capitalizeMonth(month),
    generated: false,
    fetchCategory: category,
    source: 'fallback'
  }));
}