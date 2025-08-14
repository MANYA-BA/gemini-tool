const axios = require('axios');

// Your API keys from script.js

const GEMINI_API_KEY = 'GEMINI_API_KEY'; // Replace with your actual API key


async function testGemini() {
  console.log('🧪 Testing Gemini API...');
  try {
    const response = await axios.post(`https://generativelanguage.googleapis.com/v1/models/gemini-1.5-flash:generateContent?key=${GEMINI_API_KEY}`, {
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

    console.log('✅ Gemini API Key is working!');
    console.log('Response:', response.data.candidates[0].content.parts[0].text);
    return true;
  } catch (error) {
    console.log('❌ Gemini API Key failed:');
    console.log('Error:', error.response?.data?.error?.message || error.message);
    return false;
  }
}

async function runTests() {
  console.log('🔍 Testing API Keys...\n');
  
  
  const geminiResult = await testGemini();
  
  console.log('\n📊 Test Results:');

  console.log(`Gemini: ${geminiResult ? '✅ Working' : '❌ Failed'}`);
  
  if (chatgptResult && geminiResult) {
    console.log('\n🎉  API keys are working! Your tool should work perfectly.');
  } else {
    console.log('\n⚠️  API keys need attention. Check the errors above.');
  }
}

runTests(); 