const axios = require('axios');
const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '.env') });

async function run() {
  const key = process.env.GEMINI_API_KEY;
  if (!key) {
    console.error('No GEMINI_API_KEY');
    return;
  }
  
  try {
    const url = `https://generativelanguage.googleapis.com/v1beta/models?key=${key}`;
    console.log('Fetching models from:', url.replace(key, '***'));
    const res = await axios.get(url);
    console.log('Available Models:');
    res.data.models.forEach(m => {
      console.log(`- Name: ${m.name}, DisplayName: ${m.displayName}, SupportedMethods: ${m.supportedGenerationMethods.join(', ')}`);
    });
  } catch (err) {
    console.error('Error listing models:', err.response ? err.response.data : err.message);
  }
}

run();
