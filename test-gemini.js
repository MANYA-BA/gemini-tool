const axios = require('axios');

const GEMINI_API_KEY = 'GEMINI_API_KEY'; // Replace with your actual API key

async function testGemini() {
  console.log('🧪 Testing Gemini API with different models...');
  
  const models = [
    
    'gemini-1.5-flash'
    
  ];
  
  for (const model of models) {
    try {
      console.log(`\nTesting model: ${model}`);
      const response = await axios.post(`https://generativelanguage.googleapis.com/v1/models/${model}:generateContent?key=${GEMINI_API_KEY}`, {
        contents: [
          {
            parts: [
              {
                text: 'Say "Hello from Gemini!"'
              }
            ]
          }
        ],
        generationConfig: {
          maxOutputTokens: 50,
          temperature: 0.7
        }
      });

      console.log('✅ Success!');
      console.log('Response:', response.data.candidates[0].content.parts[0].text);
      return model;
    } catch (error) {
      console.log('❌ Failed:', error.response?.data?.error?.message || error.message);
    }
  }
  
  return null;
}

testGemini().then(workingModel => {
  if (workingModel) {
    console.log(`\n🎉 Working model found: ${workingModel}`);
  } else {
    console.log('\n❌ No working models found');
  }
}); 