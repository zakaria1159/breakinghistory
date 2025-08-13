// generateEventsData.ts - Single Image System
import OpenAI from 'openai';
import Replicate from 'replicate';

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY! });
const replicate = new Replicate({
 auth: process.env.REPLICATE_API_TOKEN!,
});


function generateImagePrompt(event: { urgentTitle: string; year?: number }): string {
  const title = event.urgentTitle.replace(/^(Breaking:|Urgent:)/i, '').trim();

  // Infer time period
  let eraDescription = "";
  const year = event.year;

  if (year) {
    if (year < 500) {
      eraDescription = "ancient world, pre-medieval architecture and clothing";
    } else if (year < 1500) {
      eraDescription = "medieval period, stone buildings, traditional armor or robes";
    } else if (year < 1800) {
      eraDescription = "early modern period, colonial buildings, historical dress";
    } else if (year < 1900) {
      eraDescription = "19th century, industrial era, period-accurate clothing";
    } else if (year < 1950) {
      eraDescription = "early 20th century, WW-era architecture, vintage clothing";
    } else if (year < 1990) {
      eraDescription = "late 20th century, Cold War aesthetics, retro details";
    } else {
      eraDescription = "modern era, current-day clothing, vehicles, and settings";
    }
  }

  return `Photojournalism style, wide-angle press photo of: ${title}. ${eraDescription}.
Realistic, in-the-moment, no fantasy, no artistic rendering. 
No close-up faces. Crowds and people allowed only in wide or medium-wide view. 
Environment-focused. Must feel like a news photo captured live by a field reporter.
Desaturated colors, natural light, high detail.`;
}

function enhanceVideoPromptWithEra(basePrompt: string, year?: number): string {
  if (!year) return basePrompt;

  let eraEnhancement = "";
  
  if (year < 500) {
    eraEnhancement = "Ancient world setting with pre-medieval architecture, stone structures, togas and robes, primitive tools, torches for lighting, dusty terrain, classical columns";
  } else if (year < 1500) {
    eraEnhancement = "Medieval period with stone castles, wooden buildings, cobblestone streets, people in tunics and cloaks, armor, banners, torchlight, market squares";
  } else if (year < 1800) {
    eraEnhancement = "Early modern period with colonial architecture, wooden ships, period dress with wigs and long coats, horse-drawn carriages, candlelit interiors";
  } else if (year < 1900) {
    eraEnhancement = "19th century industrial era with steam, factory buildings, period clothing with top hats and long dresses, gas lighting, brick buildings";
  } else if (year < 1950) {
    eraEnhancement = "Early 20th century with vintage automobiles, period architecture, clothing from the era, black and white photography aesthetic, wartime imagery";
  } else if (year < 1990) {
    eraEnhancement = "Late 20th century with retro vehicles, Cold War era buildings, period-accurate clothing and hairstyles, analog technology visible";
  } else {
    eraEnhancement = "Modern era with contemporary clothing, current vehicles, modern architecture, digital displays, current-day urban environments";
  }

  return `${basePrompt}. ${eraEnhancement}. Historically accurate for ${year}, photorealistic period details, authentic atmosphere and setting.`;
}






async function generateVideos(videoPrompts: string[], year?: number): Promise<string[]> {
  const videoUrls = await Promise.all(
    videoPrompts.map(async (prompt) => {
      const enhancedPrompt = enhanceVideoPromptWithEra(prompt, year);
      console.log(`🎬 Generating video with enhanced prompt: ${enhancedPrompt}`);
      const output = await replicate.run(
        "bytedance/seedance-1-pro",
        {
          input: {
            prompt: enhancedPrompt,
            duration: 10,
            aspect_ratio: "9:16", 
            resolution: "480p"
          }
        }
      );
      return output as unknown as string;
    })
  );
  return videoUrls;
}

export async function generateEventContent(month: string, day: string) {
 const prompt = `
TASK: Generate 6 historical events for ${month}-${day}

MANDATORY JSON STRUCTURE - DO NOT DEVIATE:
{
 "title": "Breaking: [Present tense headline]",
 "year": [NUMBER - not string],
 "description": "URGENT: [Breaking news style description]",
 "category": "[War|Crime|Culture|Science|Politics|Other]",
 "slides": ["[3 informative slides]", "[factual content]", "[historical context]"],
 "videoPrompts": ["[Sora video prompt 1]", "[Sora video prompt 2]"]
}

RULES:
1. Return ONLY JSON array with 6 objects
2. Titles must start with "Breaking:" or "Urgent:" in present tense
3. Descriptions must start with "URGENT:" or "Breaking:" using phrases like "Reports indicate", "Officials confirm"
4. Year must be NUMBER not string
5. Category must be exactly one of: War, Crime, Culture, Science, Politics, Other
6. Slides must be array of exactly 3 strings with INFORMATIVE CONTENT (no "Breaking:" or "Urgent:")
7. VideoPrompts must be array of exactly 2 strings for Sora AI video generation

SLIDES SHOULD CONTAIN:
- Slide 1: Key facts about what happened
- Slide 2: Important consequences or immediate impact
- Slide 3: Historical significance or long-term effects

VIDEO PROMPTS SHOULD BE:
- Prompt 1: Wide establishing shot of the historical scene
- Prompt 2: A dramatic moment capturing the event

Generate 6 events for ${month}-${day} following this EXACT format:
`;

 const res = await openai.chat.completions.create({
   model: 'gpt-4o',
   messages: [{ role: 'user', content: prompt }],
   temperature: 0.7
 });

 try {
   const content = res.choices[0].message.content?.trim();

   if (!content) {
     throw new Error('OpenAI response content is undefined');
   }

   console.log('🔍 Raw OpenAI response:', content);

   let data;
   try {
     data = JSON.parse(content);
   } catch {
     const jsonStart = content.indexOf('[');
     const jsonEnd = content.lastIndexOf(']') + 1;

     if (jsonStart === -1 || jsonEnd === -1) {
       throw new Error('Response does not contain a valid JSON array');
     }

     const jsonText = content.slice(jsonStart, jsonEnd);
     console.log('🔍 Extracted JSON:', jsonText);
     data = JSON.parse(jsonText);
   }

   console.log('🔍 Parsed data:', JSON.stringify(data, null, 2));

   if (!Array.isArray(data) || data.length !== 6) {
     throw new Error('Response must be an array of exactly 6 events');
   }

   // Validate each event has required fields
   for (const event of data) {
     if (!event.title || !event.year || !event.description || !event.category || !event.slides || !event.videoPrompts) {
       throw new Error('Each event must have title, year, description, category, slides, and videoPrompts');
     }

     if (typeof event.year !== 'number') {
       throw new Error('Year must be a number, not a string');
     }

     if (!Array.isArray(event.slides) || event.slides.length !== 3) {
       throw new Error('Slides must be an array of exactly 3 strings');
     }

     if (!Array.isArray(event.videoPrompts) || event.videoPrompts.length !== 2) {
       throw new Error('VideoPrompts must be an array of exactly 2 strings');
     }
   }

   // Generate single image for each event using Replicate
   console.log('🎨 Generating single image for each event...');

   const eventsWithImages = await Promise.all(
     data.map(async (event: any) => {
       try {
         const imagePrompt = generateImagePrompt(event);
         console.log(`🎨 Generating image for: ${event.title}`);
         console.log(`🎨 Image prompt: ${imagePrompt}`);

         const output = await replicate.run(
           "stability-ai/sdxl:610dddf033f10431b1b55f24510b6009fcba23017ee551a1b9afbc4eec79e29c",
           {
             input: {
               prompt: imagePrompt,
               negative_prompt: "cartoon, anime, painting, illustration, drawing, art, sketch, rendered, CGI, fake, unrealistic, low quality, blurry, watermark, text, signature",
               width: 768,  // 9:16 aspect ratio for shorts
               height: 1344,
               num_outputs: 1,
               scheduler: "KarrasDPM",
               num_inference_steps: 50,
               guidance_scale: 7.5,
               refine: "expert_ensemble_refiner",
               high_noise_frac: 0.8,
               prompt_strength: 0.8
             }
           }
         );

         console.log('🔍 REPLICATE DEBUG FOR:', event.title);
         console.log('🔍 Output type:', typeof output);
         console.log('🔍 Is array:', Array.isArray(output));
         console.log('🔍 Raw output:', output);

         // Extract URL from Replicate response
         let imageUrl: string = '';
         const safeOutput = output as any;

         if (Array.isArray(safeOutput) && safeOutput.length > 0) {
           const firstItem = safeOutput[0];
           console.log('🔍 First item type:', typeof firstItem);
           console.log('🔍 First item:', firstItem);

           if (firstItem && typeof firstItem.url === 'function') {
             imageUrl = firstItem.url().toString();
             console.log('🔍 URL from .url() method:', imageUrl);
           } else if (typeof firstItem === 'string' && firstItem.includes('http')) {
             imageUrl = firstItem;
             console.log('🔍 Direct string URL:', imageUrl);
           } else if (firstItem && typeof firstItem === 'object') {
             if (firstItem.url && typeof firstItem.url === 'string') {
               imageUrl = firstItem.url;
               console.log('🔍 URL from .url property:', imageUrl);
             }
           }
         } else if (typeof safeOutput === 'string' && safeOutput.includes('http')) {
           imageUrl = safeOutput;
           console.log('🔍 Direct string output:', imageUrl);
         }

         console.log('🔍 FINAL URL:', imageUrl);

         if (!imageUrl || typeof imageUrl !== 'string' || !imageUrl.includes('http')) {
           throw new Error(`No valid image URL found. Output structure: ${JSON.stringify(safeOutput, null, 2)}`);
         }

         console.log(`✅ Image generated for: ${event.title}`);

         return {
           ...event,
           imageUrl,
           imagePrompt
         };
       } catch (imageError) {
         console.error(`❌ Failed to generate image for ${event.title}:`, imageError);
         return {
           ...event,
           imageUrl: null,
           imagePrompt: generateImagePrompt(event)
         };
       }
     })
   );

   console.log('✅ Final events with images:', eventsWithImages.map(e => ({
     title: e.title,
     hasImage: !!e.imageUrl
   })));

   return eventsWithImages;
 } catch (e) {
   console.error('❌ Failed to parse OpenAI response:', e);
   throw new Error('Invalid OpenAI format: ' + (e instanceof Error ? e.message : String(e)));
 }
}

export async function generateSingleEventContent(basicEvent: any) {
  const prompt = `Transform this historical event into a BREAKING NEWS report as if it's happening right now.

  Event: ${basicEvent.title}
  Year: ${basicEvent.year}
  
  You are a news reporter covering this LIVE. Use real-time, factual, urgent language — like a breaking alert on BBC or Reuters.
  
  ---
  
  FORMAT: 3 SHORT SLIDES (each under 12 words)
  - Slide 1: What just happened? Be specific. Use place, action, names, outcome.
  - Slide 2: Why does it matter? Mention immediate consequence or public reaction.
  - Slide 3: Show lasting impact: shift in control, founding of state, major fallout.
  
  RULES:
  - DO NOT use vague phrases like “power shifts,” “dynamics change,” or “tensions rise.”
  - DO NOT use fiction, emotion, weather, or fantasy.
  - Use real-world language only — specific names, actions, and outcomes.
  - Every slide must say something new and concrete.
  
  Examples:
  - WRONG: “Power shifts in the region.”
  - RIGHT: “Byzantine Empire retakes Constantinople; Latin Emperor flees the palace.
  

---

VIDEO PROMPT RULES:
- Show environments, structures, and people from wide or medium-wide angles only.
- Never show close-up faces. People must appear in crowds or distant formations.
- Focus on places, motion, scale, atmosphere — like actual press or drone footage.
- Use overhead, street-level, or long lens camera views — NOT "artistic" or "fantasy."
- Be descriptive: include building styles, terrain, objects, guards, banners, smoke, etc.
- Each visual must sound like it came from a press team, not an artist.
- NEVER use words like "painting", "art", "cinematic", "render", "beautiful", "dramatic".

---

STYLE ENFORCEMENT:
Write as if you're briefing a video editor on what the footage looks like.
You are not a narrator. You are not writing fiction.
Stick to reality, scale, location, and press-style documentation.

---

Return exactly this JSON format:

{
  "urgentTitle": "Breaking: [Rewrite the event title as a live news headline]",
  "urgentDescription": "URGENT: [What is happening now — max 15 words]",
  "slides": [
    "[Slide 1 — Realistic short news headline — max 12 words]",
    "[Slide 2 — Why this matters or what's changing — max 12 words]",
    "[Slide 3 — Consequence, fallout, or next step — max 12 words]"
  ],
  "videoPrompts": [
    "[Video Prompt 1 — Wide view of the location as event begins, era is  — 30+ words, no close-ups]",
    "[Video Prompt 2 — Wide/medium-wide aftermath or consequence footage — 30+ words, realistic only]"
  ]
}
`;
  

 const res = await openai.chat.completions.create({
   model: 'gpt-4o',
   messages: [{ role: 'user', content: prompt }],
   temperature: 0.7
 });

 const content = res.choices[0].message.content?.trim();
 if (!content) throw new Error('No content from OpenAI');
 
 // Remove markdown code blocks if present
 let cleanContent = content;
 if (content.startsWith('```json')) {
   const start = content.indexOf('{');
   const end = content.lastIndexOf('}') + 1;
   cleanContent = content.slice(start, end);
 }
 
 const data = JSON.parse(cleanContent);

 // Generate image for this specific event
 const imagePrompt = generateImagePrompt({ ...basicEvent, ...data });
 const output = await replicate.run(
   "stability-ai/sdxl:610dddf033f10431b1b55f24510b6009fcba23017ee551a1b9afbc4eec79e29c",
   {
     input: {
       prompt: imagePrompt,
       negative_prompt: "cartoon, anime, painting, illustration, drawing, art, sketch, rendered, CGI, fake, unrealistic, low quality, blurry, watermark, text, signature",
       width: 768,
       height: 1344,
       num_outputs: 1,
       scheduler: "KarrasDPM",
       num_inference_steps: 50,
       guidance_scale: 7.5,
       refine: "expert_ensemble_refiner",
       high_noise_frac: 0.8,
       prompt_strength: 0.8
     }
   }
 );

 const safeOutput = output as any;
 const imageUrl = safeOutput[0].url().toString();

 // FIXED: Generate unique image ID properly
 const generateImageId = () => {
   return `img_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
 };

 // Generate videos
 console.log('🎬 Generating videos...');
 //const videoUrls = await generateVideos(data.videoPrompts);

 return {
   ...basicEvent,
   ...data,
   imageUrl,
   imagePrompt,
   // FIXED: Add new images array for new system
   images: [{
     id: generateImageId(),
     url: imageUrl,
     isMain: true,
     prompt: imagePrompt,
     uploadedAt: new Date().toISOString(),
     fileName: 'Generated Image'
   }]
 //  videoUrls
 };
}

