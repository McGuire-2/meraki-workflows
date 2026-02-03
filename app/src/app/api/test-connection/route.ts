import { NextRequest, NextResponse } from 'next/server';

interface TestConnectionRequest {
  endpointUrl: string;
  modelName: string;
  apiKey: string;
  provider: 'ollama' | 'openai';
}

export async function POST(request: NextRequest) {
  try {
    const { endpointUrl, modelName, apiKey, provider }: TestConnectionRequest = await request.json();
    
    if (!endpointUrl || !modelName) {
      return NextResponse.json(
        { error: 'Endpoint URL and model name are required' },
        { status: 400 }
      );
    }

    if (provider === 'openai' && !apiKey) {
      return NextResponse.json(
        { error: 'API key is required for OpenAI-compatible providers' },
        { status: 400 }
      );
    }

    // Test with a simple request
    const testMessage = 'Respond with just "OK" to test the connection.';
    
    const response = await fetch(`${endpointUrl}/chat/completions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(provider === 'openai' && apiKey 
          ? { 'Authorization': `Bearer ${apiKey}` }
          : {}
        )
      },
      body: JSON.stringify({
        model: modelName,
        messages: [
          { role: 'user', content: testMessage }
        ],
        max_tokens: 10,
        temperature: 0
      })
    });

    if (!response.ok) {
      const errorText = await response.text();
      return NextResponse.json(
        { error: `Connection failed: ${response.status} ${errorText}` },
        { status: response.status }
      );
    }

    const data = await response.json();
    
    if (!data.choices || !data.choices[0]) {
      return NextResponse.json(
        { error: 'Invalid response format from AI service' },
        { status: 500 }
      );
    }

    return NextResponse.json({ 
      success: true, 
      message: 'Connection successful',
      response: data.choices[0].message?.content || 'No response content'
    });

  } catch (error) {
    console.error('Test connection error:', error);
    return NextResponse.json(
      { error: `Connection test failed: ${error instanceof Error ? error.message : 'Unknown error'}` },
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