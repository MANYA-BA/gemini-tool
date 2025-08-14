Gemini Temperature Comparison Tool

A web application that generates and compares two responses from Google Gemini Flash 1.5 using different temperature settings for the same prompt.
This project was built with AI assistance to accelerate development and ensure a polished, functional product.

Features

⚡ Simultaneous API calls – Fetches both temperature-based responses at the same time

🎨 Modern UI – Clean, responsive design with a dark theme

⌨️ Keyboard shortcuts – Submit prompts quickly using Ctrl+Enter

📊 Real-time side-by-side comparison – See how different temperatures affect output creativity and consistency

🔒 Secure – API keys handled through a backend for safety

How It Works

The user enters a prompt in the interface.

The backend sends two requests to Google Gemini Flash 1.5 with different temperature values (e.g., 0.2 for more deterministic responses, 0.9 for more creative ones).

Responses are displayed side by side for comparison
### Usage

Enter a prompt in the input box.

Press "Generate" or use Ctrl+Enter to send it.

Wait for both low-temperature (0.2) and high-temperature (0.9) outputs to appear side by side.

Compare the consistency of the low-temperature output with the creativity of the high-temperature one.

Try multiple prompts to explore how temperature changes the AI’s style and variability.

## Setup Instructions

### 1. Install Dependencies

```bash
npm install
```

### 2. Get API Keys

You'll need API keys:
- **Gemini API Key**: Get from [https://makersuite.google.com/app/apikey](https://makersuite.google.com/app/apikey)

### 3. Add Your API Keys

Open `script.js` and add your API keys:

```javascript
const API_CONFIG = {
   GEMINI_API_KEY: 'your-gemini-api-key-here',
  BACKEND_URL: 'http://localhost:3000'
};
```

### 4. Start the Server

```bash
npm start
```

Or for development with auto-restart:

```bash
npm run dev
```

### 5. Open the Application

Navigate to [http://localhost:3000](http://localhost:3000) in your browser.

### 6.  API Endpoints

POST /gemini – Get Gemini responses at two different temperatures

GET /health – Check server status

### 7. Technical Details

Frontend: HTML, CSS, JavaScript

Backend: Node.js with Express

Model: Google Gemini Flash 1.5

Architecture: REST API with CORS enabled

### 8. Troubleshooting

"Missing API key" – Add your API key in script.js or use environment variables.

"Failed to fetch response" – Check your API key validity and ensure internet connectivity.

Server not starting – Ensure npm install has been run and port 3000 is free.

### 9. Security Notes

Use environment variables for API keys in production.

Do not commit API keys to public repositories.

### 10. Credits

This project was built with AI assistance to streamline coding, optimize UI, and implement backend functionality.


