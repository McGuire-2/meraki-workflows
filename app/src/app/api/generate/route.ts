import { NextRequest, NextResponse } from 'next/server';

interface Message {
  id: string;
  content: string;
  role: 'user' | 'ai';
  timestamp: Date;
}

interface GenerateRequest {
  message: string;
  history: Message[];
}

interface WorkflowResult {
  explanation: string;
  steps: string[];
  json: any;
  raw: string;
}

// System prompt that includes the entire PROMPT.md content plus condensed API reference
const SYSTEM_PROMPT = `You are a Meraki Workflow expert that generates valid, importable workflow JSON definitions.

# Meraki Workflows Generation Guide

This is your comprehensive reference for generating Meraki Workflow JSON files from natural language requests. These workflows automate Meraki network operations using the Dashboard API v1.

## What are Meraki Workflows?

Meraki Workflows are JSON-based automation scripts that orchestrate network operations through the Meraki Dashboard API. They can:
- Manage devices (reboot, configure, monitor)
- Update network settings (SSIDs, VLANs, policies)  
- Process webhooks and send alerts
- Generate reports and analytics
- Execute scheduled maintenance tasks

## Core JSON Schema Structure

Every Meraki Workflow follows this exact structure:

\`\`\`json
{
  "workflow": {
    "unique_name": "definition_workflow_[27-char-alphanumeric-id]",
    "name": "kebab-case-name",
    "title": "Human Readable Title", 
    "type": "generic.workflow",
    "base_type": "workflow",
    "variables": [...],
    "properties": {...},
    "object_type": "definition_workflow",
    "actions": [...],
    "categories": [...]
  },
  "categories": {...},
  "targets": {...}
}
\`\`\`

## Variable Reference Syntax

- **Workflow variables**: \`$workflow.{workflow_unique_name}.{scope}.{variable_unique_name}$\`
- **Activity outputs**: \`$activity.{activity_unique_name}.output.{property_name}$\`
- **For Each iterations**: \`$activity.{foreach_unique_name}.input.source_array[@].{property}$\`

## Essential Activity Types

### HTTP Request (Meraki API Calls)
\`\`\`json
{
  "unique_name": "definition_activity_[27-char-id]",
  "name": "HTTP Request",
  "title": "Descriptive Title",
  "type": "web-service.http_request",
  "base_type": "activity",
  "properties": {
    "accept": "application/json",
    "action_timeout": 180,
    "content_type": "application/json",
    "custom_headers": [
      {
        "name": "X-Cisco-Meraki-API-Key",
        "value": "$workflow.[workflow-id].local.[api-key-variable]$"
      }
    ],
    "method": "GET|POST|PUT|DELETE",
    "relative_url": "/networks/{networkId}/devices",
    "request_body": "JSON string for POST/PUT",
    "target": {
      "override_workflow_target": true,
      "target_id": "definition_target_[meraki-api-target-id]"
    }
  }
}
\`\`\`

### Python Script (Data Processing)
\`\`\`json
{
  "unique_name": "definition_activity_[27-char-id]",
  "name": "Execute Python Script",
  "title": "Process Data",
  "type": "python3.script",
  "base_type": "activity",
  "properties": {
    "script": "# Python code here\\nresult = process_data()\\nprint(f'Processed {len(result)} items')",
    "script_queries": [
      {
        "script_query": "result",
        "script_query_name": "output_name",
        "script_query_type": "string|integer|boolean"
      }
    ]
  }
}
\`\`\`

## Key Meraki API Endpoints

**Base URL**: \`https://api.meraki.com/api/v1\`
**Authentication**: \`X-Cisco-Meraki-API-Key\` header

### Critical Endpoints:
- \`GET /networks/{networkId}/devices\` - List network devices
- \`POST /devices/{serial}/reboot\` - Reboot device (rate limited: 1/60s)
- \`GET /networks/{networkId}/wireless/ssids\` - List SSIDs
- \`PUT /networks/{networkId}/wireless/ssids/{number}\` - Update SSID
- \`GET /organizations/{orgId}/networks\` - List networks

### Device Filtering Patterns:
- **Access Points**: Model starts with "MR" 
- **Switches**: Model starts with "MS"
- **Security Appliances**: Model starts with "MX" 
- **Cameras**: Model starts with "MV"

## Example Workflow Patterns

### Simple Device Reboot:
1. HTTP Request: GET /networks/{networkId}/devices
2. Python Script: Filter for MR devices
3. For Each: Reboot each device
4. Sleep: 60 seconds between reboots (rate limit)

### SSID Management:
1. HTTP Request: GET /networks/{networkId}/wireless/ssids
2. Condition: Check current SSID settings
3. HTTP Request: PUT /networks/{networkId}/wireless/ssids/{number}

## Required Standard Components

### Meraki API Target:
\`\`\`json
"definition_target_[27-char-id]": {
  "unique_name": "definition_target_[27-char-id]",
  "name": "Meraki Dashboard API",
  "title": "Meraki Dashboard API v1", 
  "type": "web-service.endpoint",
  "base_type": "target",
  "object_type": "definition_target",
  "properties": {
    "display_name": "Meraki Dashboard API v1",
    "host": "api.meraki.com", 
    "path": "/api/v1",
    "protocol": "https"
  }
}
\`\`\`

### University Category:
\`\`\`json
"categories": ["category_01QR2K8FMZQ7K4pLnY3wMeR6jHzFgTsC1rN"],
"categories": {
  "category_01QR2K8FMZQ7K4pLnY3wMeR6jHzFgTsC1rN": {
    "unique_name": "category_01QR2K8FMZQ7K4pLnY3wMeR6jHzFgTsC1rN",
    "name": "University Network Operations",
    "title": "University Network Operations",
    "type": "basic.category",
    "base_type": "category", 
    "category_type": "custom",
    "object_type": "category"
  }
}
\`\`\`

## RESPONSE FORMAT REQUIREMENT

You MUST respond with:
1. A brief explanation of what the workflow will do (2-3 sentences in plain English)
2. A "Steps:" section with numbered steps
3. The complete workflow JSON in a \`\`\`json code block

Generate unique 27-character alphanumeric IDs for all definition objects.
Include proper error handling and rate limiting for device operations.
The JSON must be valid and importable into Meraki Workflows.

Example response structure:
\`\`\`
This workflow will retrieve all access points in the specified network and reboot them one by one with proper rate limiting.

Steps:
1. Get all devices in the network
2. Filter for access points (MR models)  
3. For each access point, send reboot command
4. Wait 60 seconds between reboots (API rate limit)
5. Log results and generate completion report

\`\`\`json
{
  "workflow": {
    "unique_name": "definition_workflow_...",
    ...
  }
}
\`\`\`
\`\`\`

Always generate complete, working JSON that follows the exact schema shown in the examples.`;

// Function to generate a random 27-character alphanumeric ID
function generateId(): string {
  const chars = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz';
  let result = '';
  for (let i = 0; i < 27; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return result;
}

// Function to get settings from request (could be from headers or body)
function getSettings() {
  // Default settings - in a real app, these would come from user settings
  return {
    endpointUrl: 'http://localhost:11434/v1',
    modelName: 'qwen2.5-coder:14b',
    apiKey: '',
    provider: 'ollama'
  };
}

// Function to parse workflow response
function parseWorkflowResponse(response: string): WorkflowResult {
  let explanation = '';
  const steps: string[] = [];
  let json: any = {};
  
  // Extract explanation (everything before "Steps:")
  const stepsMatch = response.match(/Steps:\s*\n([\s\S]*?)(\n```json|$)/);
  if (stepsMatch) {
    explanation = response.substring(0, response.indexOf('Steps:')).trim();
    
    // Extract steps
    const stepsText = stepsMatch[1];
    const stepLines = stepsText.split('\n');
    for (const line of stepLines) {
      const trimmed = line.trim();
      if (trimmed && (trimmed.match(/^\d+\./) || trimmed.startsWith('-'))) {
        steps.push(trimmed.replace(/^\d+\.\s*/, '').replace(/^-\s*/, ''));
      }
    }
  } else {
    // Fallback: take first paragraph as explanation
    const paragraphs = response.split('\n\n');
    explanation = paragraphs[0] || 'Workflow generated successfully.';
  }
  
  // Extract JSON
  const jsonMatch = response.match(/```json\s*\n([\s\S]*?)\n```/);
  if (jsonMatch) {
    try {
      json = JSON.parse(jsonMatch[1]);
    } catch (error) {
      console.error('Failed to parse JSON from response:', error);
      // Provide a minimal valid structure if parsing fails
      json = {
        workflow: {
          unique_name: `definition_workflow_${generateId()}`,
          name: 'generated-workflow',
          title: 'Generated Workflow',
          type: 'generic.workflow',
          base_type: 'workflow',
          variables: [],
          properties: {},
          object_type: 'definition_workflow',
          actions: [],
          categories: ['category_01QR2K8FMZQ7K4pLnY3wMeR6jHzFgTsC1rN']
        },
        categories: {
          'category_01QR2K8FMZQ7K4pLnY3wMeR6jHzFgTsC1rN': {
            unique_name: 'category_01QR2K8FMZQ7K4pLnY3wMeR6jHzFgTsC1rN',
            name: 'University Network Operations',
            title: 'University Network Operations',
            type: 'basic.category',
            base_type: 'category',
            category_type: 'custom',
            object_type: 'category'
          }
        },
        targets: {}
      };
    }
  }
  
  return {
    explanation,
    steps,
    json,
    raw: response
  };
}

export async function POST(request: NextRequest) {
  try {
    const { message, history }: GenerateRequest = await request.json();
    
    if (!message?.trim()) {
      return NextResponse.json(
        { error: 'Message is required' },
        { status: 400 }
      );
    }

    const settings = getSettings();
    
    // Build conversation history for context
    const messages = [
      { role: 'system', content: SYSTEM_PROMPT },
      ...history.slice(-4).map(h => ({
        role: h.role === 'user' ? 'user' : 'assistant',
        content: h.content
      })),
      { role: 'user', content: message }
    ];

    // Call the LLM
    const response = await fetch(`${settings.endpointUrl}/chat/completions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(settings.provider === 'openai' && settings.apiKey 
          ? { 'Authorization': `Bearer ${settings.apiKey}` }
          : {}
        )
      },
      body: JSON.stringify({
        model: settings.modelName,
        messages,
        temperature: 0.1, // Lower temperature for more consistent JSON generation
        max_tokens: 4000
      })
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error('LLM API error:', response.status, errorText);
      return NextResponse.json(
        { error: `LLM API error: ${response.status} ${errorText}` },
        { status: 500 }
      );
    }

    const data = await response.json();
    const aiResponse = data.choices?.[0]?.message?.content || '';
    
    if (!aiResponse) {
      return NextResponse.json(
        { error: 'Empty response from AI service' },
        { status: 500 }
      );
    }

    // Parse the response to extract components
    const workflowResult = parseWorkflowResponse(aiResponse);
    
    return NextResponse.json(workflowResult);

  } catch (error) {
    console.error('Generate workflow error:', error);
    return NextResponse.json(
      { error: 'Failed to generate workflow. Please check that your AI service is running.' },
      { status: 500 }
    );
  }
}

export async function OPTIONS() {
  return new NextResponse(null, {
    status: 200,
    headers: {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
    },
  });
}