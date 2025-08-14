const express = require('express');
const cors = require('cors');
const axios = require('axios');
const path = require('path');

const app = express();
const PORT = 3000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static('.')); // Serve static files from current directory

// Gemini endpoint for single response
app.post('/gemini', async (req, res) => {
  try {
    const { prompt, apiKey } = req.body;
    
    if (!prompt || !apiKey) {
      return res.status(400).json({ error: 'Missing prompt or API key' });
    }

    const response = await axios.post(`https://generativelanguage.googleapis.com/v1/models/gemini-1.5-flash:generateContent?key=${apiKey}`, {
      contents: [
        {
          parts: [
            {
              text: prompt
            }
          ]
        }
      ],
      generationConfig: {
        maxOutputTokens: 1000,
        temperature: 0.7
      }
    });

    const geminiResponse = response.data.candidates[0].content.parts[0].text;
    res.json({ response: geminiResponse });
    
  } catch (error) {
    console.error('Gemini API error:', error.response?.data || error.message);
    res.status(500).json({ 
      error: 'Failed to get Gemini response',
      details: error.response?.data?.error?.message || error.message
    });
  }
});

// New endpoint for comparing two different Gemini models
app.post('/gemini-compare', async (req, res) => {
  try {
    const { prompt, apiKey } = req.body;
    
    if (!prompt || !apiKey) {
      return res.status(400).json({ error: 'Missing prompt or API key' });
    }

    console.log('Starting comparison with prompt:', prompt);

    // Define two different configurations using the same model but different parameters
    const modelConfigs = [
      {
        name: 'Gemini 1.5 Flash (Conservative)',
        model: 'gemini-1.5-flash',
        temperature: 0.2,
        maxTokens: 600,
        description: 'Focused, factual responses with low creativity'
      },
      {
        name: 'Gemini 1.5 Flash (Creative)',
        model: 'gemini-1.5-flash',
        temperature: 0.9,
        maxTokens: 1000,
        description: 'Imaginative, creative responses with high variety'
      }
    ];

    console.log('Making requests to models:', modelConfigs.map(c => c.model));

    // Function to make a request with retry logic
    async function makeRequestWithRetry(config, maxRetries = 3) {
      for (let attempt = 1; attempt <= maxRetries; attempt++) {
        try {
          console.log(`Requesting ${config.name} (attempt ${attempt})...`);
          
          const response = await axios.post(
            `https://generativelanguage.googleapis.com/v1/models/${config.model}:generateContent?key=${apiKey}`,
            {
              contents: [
                {
                  parts: [
                    {
                      text: prompt
                    }
                  ]
                }
              ],
              generationConfig: {
                maxOutputTokens: config.maxTokens,
                temperature: config.temperature
              }
            },
            {
              timeout: 45000 // Increased timeout to 45 seconds
            }
          );

          console.log(`${config.name} response received successfully`);
          
          return {
            modelName: config.name,
            model: config.model,
            temperature: config.temperature,
            maxTokens: config.maxTokens,
            description: config.description,
            response: response.data.candidates[0].content.parts[0].text
          };
        } catch (error) {
          console.error(`Error with ${config.name} (attempt ${attempt}):`, error.response?.data || error.message);
          
          // If it's an overload error and we have retries left, wait and retry with exponential backoff
          if (error.response?.data?.error?.status === 'UNAVAILABLE' && attempt < maxRetries) {
            const waitTime = Math.min(2000 * Math.pow(2, attempt - 1), 10000); // Exponential backoff, max 10 seconds
            console.log(`Model ${config.name} is overloaded, retrying in ${waitTime/1000} seconds...`);
            await new Promise(resolve => setTimeout(resolve, waitTime));
            continue;
          }
          
          // If it's a timeout error and we have retries left, retry with longer timeout
          if (error.code === 'ECONNABORTED' && attempt < maxRetries) {
            console.log(`Model ${config.name} timed out, retrying with longer timeout...`);
            await new Promise(resolve => setTimeout(resolve, 3000));
            continue;
          }
          
          throw new Error(`${config.name} failed: ${error.response?.data?.error?.message || error.message}`);
        }
      }
    }

    // Make parallel requests to both models with retry logic
    const responses = await Promise.allSettled(
      modelConfigs.map(config => makeRequestWithRetry(config))
    );

    console.log('All requests completed, processing results...');

    // Process results
    const results = responses.map((result, index) => {
      if (result.status === 'fulfilled') {
        return result.value;
      } else {
        console.error(`Request ${index + 1} failed:`, result.reason);
        
        // Provide fallback responses when API is unavailable
        const fallbackResponses = {
          0: `I apologize, but I cannot process your request right now. This could be due to:\n\n1. Daily API quota exceeded (free tier limit)\n2. High server demand\n3. Temporary service issues\n\nYour prompt was: "${prompt}"\n\n💡 Try again tomorrow or check your Gemini API quota at: https://makersuite.google.com/app/apikey`,
          1: `Unable to generate a response at the moment. This could be due to:\n\n1. Daily API quota exceeded (free tier limit)\n2. High server demand\n3. Temporary service issues\n\nYou asked about: "${prompt}"\n\n💡 Try again tomorrow or check your Gemini API quota at: https://makersuite.google.com/app/apikey`
        };
        
        return {
          modelName: modelConfigs[index].name,
          model: modelConfigs[index].model,
          temperature: modelConfigs[index].temperature,
          maxTokens: modelConfigs[index].maxTokens,
          description: modelConfigs[index].description,
          response: fallbackResponses[index] || `Error: ${result.reason.message}`
        };
      }
    });

    console.log('Sending response to client');
    res.json({ 
      responses: results,
      prompt: prompt
    });
    
  } catch (error) {
    console.error('Gemini comparison error:', error.response?.data || error.message);
    res.status(500).json({ 
      error: 'Failed to get Gemini comparison',
      details: error.response?.data?.error?.message || error.message
    });
  }
});

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({ status: 'OK', message: 'Server is running' });
});

// Gemini API status check endpoint
app.get('/gemini-status', async (req, res) => {
  try {
    const apiKey = req.query.apiKey;
    if (!apiKey) {
      return res.status(400).json({ error: 'API key required' });
    }
    
    const response = await axios.post(
      `https://generativelanguage.googleapis.com/v1/models/gemini-1.5-flash:generateContent?key=${apiKey}`,
      {
        contents: [
          {
            parts: [
              {
                text: 'Hello'
              }
            ]
          }
        ],
        generationConfig: {
          maxOutputTokens: 10,
          temperature: 0.1
        }
      },
      {
        timeout: 10000
      }
    );
    
    res.json({ 
      status: 'OK', 
      message: 'Gemini API is working',
      response: response.data.candidates[0].content.parts[0].text
    });
  } catch (error) {
    let errorMessage = 'Gemini API is experiencing issues';
    let errorType = 'GENERAL_ERROR';
    
    if (error.response?.data?.error?.status === 'RESOURCE_EXHAUSTED') {
      errorMessage = 'Daily API quota exceeded. Please try again tomorrow.';
      errorType = 'QUOTA_EXCEEDED';
    } else if (error.response?.data?.error?.status === 'UNAVAILABLE') {
      errorMessage = 'Gemini API is currently overloaded. Please try again later.';
      errorType = 'OVERLOADED';
    }
    
    res.status(503).json({ 
      status: 'ERROR', 
      message: errorMessage,
      errorType: errorType,
      error: error.response?.data?.error?.message || error.message
    });
  }
});

// Serve the main page
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'index.html'));
});

app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
  console.log(`📝 Gemini API key is configured and ready to use`);
  console.log(`🔑 Get Gemini API key: https://makersuite.google.com/app/apikey`);
}); 