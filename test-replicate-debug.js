// Create this file: test-replicate-debug.js
// Run with: node test-replicate-debug.js

import Replicate from 'replicate';

const replicate = new Replicate({
  auth: process.env.REPLICATE_API_TOKEN,
});

async function testReplicate() {
  try {
    console.log('🧪 Testing Replicate output format...');
    
    const output = await replicate.run(
      "stability-ai/sdxl:39ed52f2a78e934b3ba6e2a89f5b1c712de7dfea535525255b1aa35c5565e08b",
      {
        input: {
          prompt: "a simple red apple on white background, photorealistic",
          width: 1024,
          height: 768,
          num_outputs: 1,
          scheduler: "K_EULER",
          num_inference_steps: 20, // Faster for testing
          guidance_scale: 7.5
        }
      }
    );
    
    console.log('🔍 Raw output type:', typeof output);
    console.log('🔍 Raw output:', JSON.stringify(output, null, 2));
    console.log('🔍 Is array:', Array.isArray(output));
    
    if (Array.isArray(output)) {
      console.log('🔍 Array length:', output.length);
      console.log('🔍 First item:', output[0]);
      console.log('🔍 First item type:', typeof output[0]);
    }
    
    // Test URL extraction
    let imageUrl;
    if (Array.isArray(output)) {
      imageUrl = output[0];
    } else if (typeof output === 'string') {
      imageUrl = output;
    } else if (output && typeof output === 'object') {
      if ('url' in output) {
        imageUrl = output.url;
      } else if ('urls' in output) {
        imageUrl = output.urls[0];
      } else if ('data' in output) {
        imageUrl = output.data[0];
      }
    }
    
    console.log('✅ Extracted URL:', imageUrl);
    console.log('✅ URL type:', typeof imageUrl);
    
  } catch (error) {
    console.error('❌ Test failed:', error);
  }
}

testReplicate();