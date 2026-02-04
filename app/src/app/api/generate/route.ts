import { NextRequest, NextResponse } from 'next/server';

interface Message {
  id: string;
  content: string;
  role: 'user' | 'ai';
  timestamp: Date;
}

interface SettingsData {
  endpointUrl: string;
  modelName: string;
  apiKey: string;
  provider: 'ollama' | 'openai' | 'anthropic';
}

interface GenerateRequest {
  message: string;
  history: Message[];
  settings?: Partial<SettingsData>;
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

// Resolve settings: body > env vars > defaults
function resolveSettings(bodySettings?: Partial<SettingsData>): SettingsData {
  const envProvider = process.env.LLM_PROVIDER as SettingsData['provider'] | undefined;
  const envApiKey = process.env.LLM_API_KEY;
  const envModel = process.env.LLM_MODEL;
  const envEndpoint = process.env.LLM_ENDPOINT_URL;

  // Start with defaults
  const settings: SettingsData = {
    provider: 'ollama',
    endpointUrl: 'http://localhost:11434/v1',
    modelName: 'qwen2.5-coder:14b',
    apiKey: '',
  };

  // Layer env vars
  if (envProvider) settings.provider = envProvider;
  if (envApiKey) settings.apiKey = envApiKey;
  if (envModel) settings.modelName = envModel;
  if (envEndpoint) settings.endpointUrl = envEndpoint;

  // Layer client-sent settings (highest priority)
  if (bodySettings?.provider) settings.provider = bodySettings.provider;
  if (bodySettings?.apiKey) settings.apiKey = bodySettings.apiKey;
  if (bodySettings?.modelName) settings.modelName = bodySettings.modelName;
  if (bodySettings?.endpointUrl) settings.endpointUrl = bodySettings.endpointUrl;

  return settings;
}

// Generate a random 27-character alphanumeric ID
function generateId(): string {
  const chars = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz';
  let result = '';
  for (let i = 0; i < 27; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return result;
}

// Parse workflow response from the LLM
function parseWorkflowResponse(response: string): WorkflowResult {
  let explanation = '';
  const steps: string[] = [];
  let json: any = {};

  const stepsMatch = response.match(/Steps:\s*\n([\s\S]*?)(\n```json|$)/);
  if (stepsMatch) {
    explanation = response.substring(0, response.indexOf('Steps:')).trim();
    const stepsText = stepsMatch[1];
    for (const line of stepsText.split('\n')) {
      const trimmed = line.trim();
      if (trimmed && (trimmed.match(/^\d+\./) || trimmed.startsWith('-'))) {
        steps.push(trimmed.replace(/^\d+\.\s*/, '').replace(/^-\s*/, ''));
      }
    }
  } else {
    const paragraphs = response.split('\n\n');
    explanation = paragraphs[0] || 'Workflow generated successfully.';
  }

  const jsonMatch = response.match(/```json\s*\n([\s\S]*?)\n```/);
  if (jsonMatch) {
    try {
      json = JSON.parse(jsonMatch[1]);
    } catch {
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
          categories: ['category_01QR2K8FMZQ7K4pLnY3wMeR6jHzFgTsC1rN'],
        },
        categories: {
          category_01QR2K8FMZQ7K4pLnY3wMeR6jHzFgTsC1rN: {
            unique_name: 'category_01QR2K8FMZQ7K4pLnY3wMeR6jHzFgTsC1rN',
            name: 'University Network Operations',
            title: 'University Network Operations',
            type: 'basic.category',
            base_type: 'category',
            category_type: 'custom',
            object_type: 'category',
          },
        },
        targets: {},
      };
    }
  }

  return { explanation, steps, json, raw: response };
}

// --- Provider-specific LLM callers ---

async function callOpenAICompatible(
  settings: SettingsData,
  messages: { role: string; content: string }[]
): Promise<string> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  };
  if (settings.apiKey) {
    headers['Authorization'] = `Bearer ${settings.apiKey}`;
  }

  const response = await fetch(`${settings.endpointUrl}/chat/completions`, {
    method: 'POST',
    headers,
    body: JSON.stringify({
      model: settings.modelName,
      messages,
      temperature: 0.1,
      max_tokens: 4000,
    }),
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`${settings.provider} API error ${response.status}: ${errorText}`);
  }

  const data = await response.json();
  return data.choices?.[0]?.message?.content || '';
}

async function callAnthropic(
  settings: SettingsData,
  messages: { role: string; content: string }[]
): Promise<string> {
  if (!settings.apiKey) {
    throw new Error('Anthropic API key is required');
  }

  // Separate system message from conversation messages
  const systemMessage = messages.find((m) => m.role === 'system')?.content || '';
  const conversationMessages = messages
    .filter((m) => m.role !== 'system')
    .map((m) => ({
      role: m.role as 'user' | 'assistant',
      content: m.content,
    }));

  const response = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': settings.apiKey,
      'anthropic-version': '2023-06-01',
    },
    body: JSON.stringify({
      model: settings.modelName,
      max_tokens: 4096,
      system: systemMessage,
      messages: conversationMessages,
      temperature: 0.1,
    }),
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`Anthropic API error ${response.status}: ${errorText}`);
  }

  const data = await response.json();
  // Anthropic returns content as an array of blocks
  const textBlock = data.content?.find((b: any) => b.type === 'text');
  return textBlock?.text || '';
}

// --- Main handler ---

export async function POST(request: NextRequest) {
  try {
    const { message, history, settings: bodySettings }: GenerateRequest =
      await request.json();

    if (!message?.trim()) {
      return NextResponse.json({ error: 'Message is required' }, { status: 400 });
    }

    const settings = resolveSettings(bodySettings);

    // Build conversation messages
    const messages = [
      { role: 'system', content: SYSTEM_PROMPT },
      ...history.slice(-4).map((h) => ({
        role: h.role === 'user' ? 'user' : 'assistant',
        content: h.content,
      })),
      { role: 'user', content: message },
    ];

    let aiResponse: string;

    if (settings.provider === 'anthropic') {
      aiResponse = await callAnthropic(settings, messages);
    } else {
      // 'ollama' and 'openai' both use the OpenAI-compatible endpoint
      aiResponse = await callOpenAICompatible(settings, messages);
    }

    if (!aiResponse) {
      return NextResponse.json(
        { error: 'Empty response from AI service' },
        { status: 500 }
      );
    }

    const workflowResult = parseWorkflowResponse(aiResponse);
    return NextResponse.json(workflowResult);
  } catch (error) {
    console.error('Generate workflow error:', error);
    const msg =
      error instanceof Error ? error.message : 'Unknown error';
    return NextResponse.json(
      { error: `Failed to generate workflow: ${msg}` },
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
