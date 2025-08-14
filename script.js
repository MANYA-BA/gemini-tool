// Configuration for API keys (you'll need to add your actual API keys)
const API_CONFIG = {
  // Add your API keys here
  
  GEMINI_API_KEY: 'GET-YOUR-API-KEY', // Get from https://makersuite.google.com/app/apikey
  BACKEND_URL: 'http://localhost:3000' // Our backend server
};

// Loading states
let isLoading = false;

// Function to show loading state
function setLoadingState(loading) {
  isLoading = loading;
  const button = document.querySelector('button');
  const geminiBox1 = document.getElementById('gemini-response-1');
  const geminiBox2 = document.getElementById('gemini-response-2');
  
  if (loading) {
    button.textContent = 'Getting Responses...';
    button.disabled = true;
    geminiBox1.value = 'Loading Gemini response 1...';
    geminiBox2.value = 'Loading Gemini response 2...';
  } else {
    button.textContent = 'Compare Responses';
    button.disabled = false;
  }
}

// Function to display responses
function displayResponses(geminiResponse1, geminiResponse2, error = null) {
  const geminiBox1 = document.getElementById('gemini-response-1');
  const geminiBox2 = document.getElementById('gemini-response-2');
  
  if (error) {
    geminiBox1.value = `Error: ${error}`;
    geminiBox2.value = `Error: ${error}`;
    return;
  }
  
  geminiBox1.value = geminiResponse1 || 'No response received';
  geminiBox2.value = geminiResponse2 || 'No response received';
}

// Function to show API status message
function showAPIStatusMessage(message, isError = false) {
  const statusDiv = document.createElement('div');
  statusDiv.id = 'api-status';
  statusDiv.style.cssText = `
    position: fixed;
    top: 20px;
    right: 20px;
    padding: 15px 20px;
    border-radius: 8px;
    color: white;
    font-weight: bold;
    z-index: 1000;
    max-width: 300px;
    word-wrap: break-word;
    ${isError ? 'background-color: #ff4444;' : 'background-color: #44aa44;'}
  `;
  statusDiv.textContent = message;
  
  document.body.appendChild(statusDiv);
  
  // Remove after 5 seconds
  setTimeout(() => {
    if (statusDiv.parentNode) {
      statusDiv.parentNode.removeChild(statusDiv);
    }
  }, 5000);
}

// Function to validate API keys
function validateAPIKeys() {
  const missingKeys = [];
  
  if (!API_CONFIG.GEMINI_API_KEY) {
    missingKeys.push('Gemini API Key');
  }
  
  if (missingKeys.length > 0) {
    alert(`Please add your API keys to the script.js file:\n${missingKeys.join('\n')}`);
    return false;
  }
  
  return true;
}

// Main function to compare responses
async function compareResponses() {
  const prompt = document.getElementById('prompt').value.trim();
  
  if (!prompt) {
    alert('Please enter a prompt first!');
    return;
  }
  
  if (!validateAPIKeys()) {
    return;
  }
  
  if (isLoading) {
    return; // Prevent multiple simultaneous requests
  }
  
  setLoadingState(true);
  
  try {
    // Use the new comparison endpoint with different models
    const response = await fetch(`${API_CONFIG.BACKEND_URL}/gemini-compare`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        prompt: prompt,
        apiKey: API_CONFIG.GEMINI_API_KEY
      })
    });
    
    if (!response.ok) {
      throw new Error(`Server error: ${response.status}`);
    }
    
    const data = await response.json();
    
    if (data.error) {
      throw new Error(data.error);
    }
    
    // Display the two different model responses
    const response1 = data.responses[0];
    const response2 = data.responses[1];
    
    const geminiResponse1 = formatResponse(response1);
    const geminiResponse2 = formatResponse(response2);
    
    displayResponses(geminiResponse1, geminiResponse2);
    
    // Check if responses contain fallback messages (API overload)
    const hasFallback = geminiResponse1.includes('experiencing high demand') || 
                       geminiResponse2.includes('experiencing high demand') ||
                       geminiResponse1.includes('high server load') || 
                       geminiResponse2.includes('high server load');
    
    if (hasFallback) {
      showAPIStatusMessage('⚠️ Gemini API is currently overloaded. Showing fallback responses.', true);
    } else {
      showAPIStatusMessage('✅ Responses generated successfully!', false);
    }
    
    // Log the comparison
    console.log('Model Comparison Results:', {
      prompt,
      model1: response1,
      model2: response2,
      timestamp: new Date().toISOString()
    });
    
  } catch (error) {
    console.error('Error comparing responses:', error);
    displayResponses(null, null, error.message);
    showAPIStatusMessage('❌ Failed to connect to server. Please try again.', true);
  } finally {
    setLoadingState(false);
  }
}

// Function to format response with model details
function formatResponse(modelData) {
  if (modelData.response.startsWith('Error:')) {
    return `❌ ${modelData.modelName}\n\n${modelData.response}`;
  }
  
  return `🤖 ${modelData.modelName}\n📊 Temperature: ${modelData.temperature} | Max Tokens: ${modelData.maxTokens}\n💡 ${modelData.description}\n\n${modelData.response}`;
}

// Function to get ChatGPT response (placeholder for now)
async function getChatGPTResponse(prompt) {
  // This will be implemented when you get a working OpenAI API key
  throw new Error('ChatGPT API key not configured. Please add a valid OpenAI API key to use ChatGPT.');
}

// Function to get Gemini response
async function getGeminiResponse(prompt) {
  try {
    const response = await fetch(`${API_CONFIG.BACKEND_URL}/gemini`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        prompt: prompt,
        apiKey: API_CONFIG.GEMINI_API_KEY
      })
    });
    
    if (!response.ok) {
      throw new Error(`Gemini API error: ${response.status}`);
    }
    
    const data = await response.json();
    return data.response;
  } catch (error) {
    console.error('Gemini API error:', error);
    throw error;
  }
}

// Add keyboard shortcut (Ctrl+Enter) to submit
document.getElementById('prompt').addEventListener('keydown', function(event) {
  if (event.ctrlKey && event.key === 'Enter') {
    compareResponses();
  }
});

// Initialize the page
document.addEventListener('DOMContentLoaded', function() {
  console.log('AI Comparison Tool loaded!');
  console.log('Currently using Gemini API (free). Add OpenAI API key for ChatGPT support.');
});
  
  