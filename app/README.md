# Meraki Workflow Builder

AI-Powered Network Automation - Generate Meraki Workflow JSON from natural language.

## Overview

This Next.js web application allows you to describe network automation tasks in plain English and automatically generates valid Meraki Workflow JSON files that can be imported directly into Cisco Meraki Workflows.

## Features

- **Natural Language Processing**: Describe what you want your network to do in plain English
- **Voice Input**: Use your microphone to speak your workflow requirements
- **AI-Powered Generation**: Leverages local AI models (Ollama) or OpenAI-compatible APIs
- **Complete Workflow JSON**: Generates valid, importable workflow definitions
- **Visual Step Breakdown**: Shows workflow steps with icons and descriptions
- **Download & Copy**: Easily export generated workflows as JSON files
- **Dark Theme**: Professional, enterprise-style dark interface
- **Real-time Chat Interface**: Interactive conversation with the AI

## Tech Stack

- **Next.js 14** with App Router
- **TypeScript** for type safety
- **Tailwind CSS** for styling
- **Web Speech API** for voice input (browser native)
- **No external dependencies** beyond create-next-app defaults

## Prerequisites

1. **AI Service**: Either Ollama (recommended) or OpenAI-compatible API
2. **Node.js**: Version 18 or higher
3. **Modern Browser**: With Web Speech API support (Chrome, Edge, Safari)

## Setup Instructions

### 1. Install Ollama (Recommended)

```bash
# Install Ollama (visit https://ollama.ai)
# Pull the recommended model
ollama pull qwen2.5-coder:14b

# Start Ollama server
ollama serve
```

### 2. Start the Application

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Or build for production
npm run build
npm start
```

The application will be available at `http://localhost:3000`

### 3. Configure Settings

1. Click the gear icon in the top-right corner
2. Configure your AI service:
   - **Ollama (Local)**: Default `http://localhost:11434/v1` with `qwen2.5-coder:14b`
   - **OpenAI Compatible**: Custom endpoint URL and API key
3. Test connection to verify setup
4. Save settings (stored locally in browser)

## Usage

### Basic Workflow Generation

1. Type or speak your workflow request in natural language:
   - "Reboot all access points in network N_123456789"
   - "Update the guest WiFi password to NewPassword123"
   - "Get all devices and filter for switches in building A"

2. The AI will respond with:
   - **Explanation**: Plain English description of what the workflow does
   - **Steps**: Numbered breakdown of each operation
   - **JSON**: Complete, importable workflow definition

3. Use the generated workflow:
   - **Download**: Save as `.json` file for import into Meraki Workflows
   - **Copy**: Copy JSON to clipboard for direct use

### Voice Input

- Click the microphone button in the input field
- Speak your workflow requirements clearly
- Click again to stop recording
- Edit the transcribed text if needed before sending

### Example Requests

```
"Reboot all access points in network N_123456789"
"Update SSID 'Guest-WiFi' password to 'Welcome2024'"
"Get all offline devices and send email alert"
"Schedule firmware upgrade for all switches at 2 AM"
"Block client with MAC address 00:11:22:33:44:55"
"Get network utilization report for the last 7 days"
```

## Generated Workflow Features

All generated workflows include:

- **Proper Schema**: Valid JSON structure following Meraki Workflows format
- **Unique IDs**: 27-character alphanumeric identifiers for all objects
- **Error Handling**: Condition blocks for API failures and edge cases
- **Rate Limiting**: Built-in delays for device operations (60s between reboots)
- **API Integration**: Correct Meraki Dashboard API v1 endpoints and headers
- **Variable Management**: Input parameters and local variable storage
- **Categories**: Organized under "University Network Operations"

## API Reference

The application includes comprehensive knowledge of:

- **Meraki Dashboard API v1**: All major endpoints and operations
- **Device Types**: Access points (MR), switches (MS), appliances (MX), cameras (MV)
- **Common Operations**: Device management, SSID configuration, client policies, etc.
- **Rate Limits**: API throttling and best practices
- **Authentication**: Proper API key handling and headers

## Troubleshooting

### Common Issues

1. **"Connection failed" error**:
   - Ensure Ollama is running (`ollama serve`)
   - Check the model is installed (`ollama list`)
   - Verify endpoint URL in settings

2. **Voice input not working**:
   - Check browser permissions for microphone access
   - Use Chrome/Edge for best Web Speech API support
   - Ensure HTTPS connection for microphone access

3. **Empty or invalid JSON**:
   - Try rephrasing your request more specifically
   - Include network IDs or device serials when relevant
   - Check that the AI model supports the requested complexity

### Development

```bash
# Run development server
npm run dev

# Type checking
npm run build

# Lint code
npm run lint
```

## Security Notes

- API keys are stored locally in browser localStorage
- No data is sent to external services (when using Ollama)
- Generated workflows should be reviewed before production use
- Always test workflows in a development environment first

## Contributing

This is a standalone application. For improvements:

1. Review the system prompt in `/src/app/api/generate/route.ts`
2. Add new Meraki API endpoints to the reference knowledge
3. Enhance the workflow parsing logic
4. Improve error handling and user experience

## License

Built for Meraki network automation. Use responsibly in accordance with your network policies and Meraki Terms of Service.