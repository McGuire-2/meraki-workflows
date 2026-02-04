import { NextRequest, NextResponse } from 'next/server';

interface TestConnectionRequest {
  endpointUrl: string;
  modelName: string;
  apiKey: string;
  provider: 'ollama' | 'openai' | 'anthropic';
}

export async function POST(request: NextRequest) {
  try {
    const { endpointUrl, modelName, apiKey, provider }: TestConnectionRequest =
      await request.json();

    if (!modelName) {
      return NextResponse.json(
        { error: 'Model name is required' },
        { status: 400 }
      );
    }

    if ((provider === 'openai' || provider === 'anthropic') && !apiKey) {
      return NextResponse.json(
        { error: 'API key is required for this provider' },
        { status: 400 }
      );
    }

    if (provider === 'anthropic') {
      // Test Anthropic connection
      const response = await fetch('https://api.anthropic.com/v1/messages', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-api-key': apiKey,
          'anthropic-version': '2023-06-01',
        },
        body: JSON.stringify({
          model: modelName,
          max_tokens: 16,
          messages: [{ role: 'user', content: 'Respond with just "OK".' }],
          temperature: 0,
        }),
      });

      if (!response.ok) {
        const errorText = await response.text();
        return NextResponse.json(
          { error: `Anthropic connection failed: ${response.status} ${errorText}` },
          { status: response.status }
        );
      }

      const data = await response.json();
      const text =
        data.content?.find((b: any) => b.type === 'text')?.text || 'No content';

      return NextResponse.json({
        success: true,
        message: 'Connection successful',
        response: text,
      });
    } else {
      // OpenAI-compatible (Ollama / OpenAI)
      if (!endpointUrl) {
        return NextResponse.json(
          { error: 'Endpoint URL is required' },
          { status: 400 }
        );
      }

      const headers: Record<string, string> = {
        'Content-Type': 'application/json',
      };
      if (provider === 'openai' && apiKey) {
        headers['Authorization'] = `Bearer ${apiKey}`;
      }

      const response = await fetch(`${endpointUrl}/chat/completions`, {
        method: 'POST',
        headers,
        body: JSON.stringify({
          model: modelName,
          messages: [{ role: 'user', content: 'Respond with just "OK".' }],
          max_tokens: 10,
          temperature: 0,
        }),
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
        response: data.choices[0].message?.content || 'No response content',
      });
    }
  } catch (error) {
    console.error('Test connection error:', error);
    return NextResponse.json(
      {
        error: `Connection test failed: ${
          error instanceof Error ? error.message : 'Unknown error'
        }`,
      },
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
