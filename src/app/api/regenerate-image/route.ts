// app/api/regenerate-image/route.ts - Fixed URL extraction
import { NextRequest } from 'next/server'
import Replicate from 'replicate';

const replicate = new Replicate({
  auth: process.env.REPLICATE_API_TOKEN!,
});

function generateImagePrompt(event: any): string {
  const title = event.urgentTitle?.replace('Breaking:', '').replace('Urgent:', '').trim() || event.title;
  const year = event.year;
  const description = event.urgentDescription || event.description;

  // Base style for the time period - but shot with MODERN CAMERA
  let periodStyle = "";
  if (year < 500) {
    periodStyle = "ancient world, classical antiquity, stone architecture, period clothing";
  } else if (year < 1000) {
    periodStyle = "early medieval period, simple clothing, stone buildings";
  } else if (year < 1400) {
    periodStyle = "medieval period, castles, period architecture";
  } else if (year < 1600) {
    periodStyle = "renaissance period, period clothing, classical architecture";
  } else if (year < 1800) {
    periodStyle = "early modern period, period dress, baroque architecture";
  } else if (year < 1900) {
    periodStyle = "19th century, industrial era clothing, victorian buildings";
  } else if (year < 1950) {
    periodStyle = "early 20th century, period appropriate fashion";
  } else {
    periodStyle = "mid-20th century, vintage style";
  }

  // Category-specific elements - focus on LOCATIONS and OBJECTS, not people
  const categoryElements = {
    War: "battlefield, military equipment, weapons, fortifications, war aftermath",
    Politics: "government buildings, official ceremonies, flags, documents, formal settings",
    Science: "laboratories, scientific instruments, equipment, academic buildings",
    Culture: "cultural sites, traditional architecture, ceremonial objects, festivals",
    Crime: "crime scenes, evidence, investigation settings, courthouses",
    Other: "historical locations, period-appropriate buildings, significant objects"
  };

  const categoryElement = categoryElements[event.category as keyof typeof categoryElements] || categoryElements.Other;

  // UPDATED to look like MODERN NEWS PHOTOGRAPHY
  return `BREAKING NEWS PHOTOGRAPHY: Modern high-resolution photograph taken TODAY of historical location where: ${title} occurred in ${year}. Professional news photographer capturing ${categoryElement} with ${periodStyle} visible in frame. Shot with modern DSLR camera, CNN/BBC news style photography, crystal clear image quality, perfect focus, dramatic news lighting, no vintage filter, no painting style, no artistic interpretation, pure documentary journalism photograph, 4K news footage quality, contemporary news media standard, shot for breaking news broadcast`;
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { event } = body;

    if (!event) {
      return Response.json({ error: 'Missing event data' }, { status: 400 });
    }

    console.log(`🎨 Regenerating image for: ${event.urgentTitle || event.title}`);

    // Use existing prompt or generate new one
    const imagePrompt = event.imagePrompt || generateImagePrompt(event);
    console.log(`🎨 Image prompt: ${imagePrompt}`);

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

    console.log('🔍 REPLICATE DEBUG - Regenerate image');
    console.log('🔍 Output type:', typeof output);
    console.log('🔍 Is array:', Array.isArray(output));
    console.log('🔍 Raw output:', output);

    // Extract URL using the SAME logic as generateEventsData.ts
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

    console.log('✅ Image regenerated successfully:', imageUrl);

    return Response.json({ 
      success: true, 
      imageUrl,
      message: 'Image regenerated successfully'
    });

  } catch (error) {
    console.error('❌ Error regenerating image:', error);
    return Response.json({ 
      error: 'Failed to regenerate image', 
      details: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 });
  }
}