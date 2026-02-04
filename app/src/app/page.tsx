'use client';

import { useState, useEffect, useRef } from 'react';
import { VoiceInput } from '@/components/VoiceInput';
import { WorkflowCard } from '@/components/WorkflowCard';
import { Settings, loadSettings, type SettingsData } from '@/components/Settings';
import { ToastContainer, toast } from '@/components/Toast';

interface Message {
  id: string;
  content: string;
  role: 'user' | 'ai';
  timestamp: Date;
}

interface WorkflowResult {
  explanation: string;
  steps: string[];
  json: any;
  raw: string;
}

const PROVIDER_LABELS: Record<string, string> = {
  ollama: 'Ollama',
  openai: 'OpenAI',
  anthropic: 'Claude',
};

export default function Home() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [workflow, setWorkflow] = useState<WorkflowResult | null>(null);
  const [activeSettings, setActiveSettings] = useState<SettingsData | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setActiveSettings(loadSettings());
  }, []);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  const addMessage = (content: string, role: 'user' | 'ai') => {
    const message: Message = {
      id: Math.random().toString(36).substring(7),
      content,
      role,
      timestamp: new Date(),
    };
    setMessages((prev) => [...prev, message]);
  };

  const sendMessage = async () => {
    if (!input.trim() || isLoading) return;

    const userMessage = input.trim();
    setInput('');
    addMessage(userMessage, 'user');
    setIsLoading(true);
    setWorkflow(null);

    const settings = loadSettings();

    try {
      const response = await fetch('/api/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: userMessage,
          history: messages.slice(-6),
          settings: {
            provider: settings.provider,
            endpointUrl: settings.endpointUrl,
            modelName: settings.modelName,
            apiKey: settings.apiKey,
          },
        }),
      });

      if (!response.ok) {
        const err = await response.json().catch(() => ({ error: `HTTP ${response.status}` }));
        throw new Error(err.error || `Request failed (${response.status})`);
      }

      const data: WorkflowResult = await response.json();
      addMessage(data.explanation, 'ai');
      setWorkflow(data);
    } catch (error) {
      const msg = error instanceof Error ? error.message : 'Unknown error';
      addMessage(
        `Sorry, I encountered an error generating the workflow. ${msg}`,
        'ai'
      );
      toast(msg, 'error');
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  const handleVoiceInput = (text: string) => {
    setInput((prev) => (prev ? prev + ' ' + text : text));
  };

  const handleSettingsSaved = (s: SettingsData) => {
    setActiveSettings(s);
  };

  const providerLabel = activeSettings
    ? PROVIDER_LABELS[activeSettings.provider] || activeSettings.provider
    : '…';

  return (
    <div className="flex flex-col h-screen bg-slate-950 text-white">
      <ToastContainer />

      {/* Header */}
      <header className="bg-slate-900 border-b border-slate-700 p-4">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-xl font-bold text-cyan-400">Meraki Workflow Builder</h1>
            <p className="text-sm text-slate-400">AI-Powered Network Automation</p>
          </div>
          <div className="flex items-center gap-3">
            {/* Provider badge */}
            <div className="hidden sm:flex items-center gap-1.5 text-xs text-slate-400 bg-slate-800 px-3 py-1.5 rounded-full border border-slate-700">
              <span
                className={`inline-block w-2 h-2 rounded-full ${
                  activeSettings?.apiKey || activeSettings?.provider === 'ollama'
                    ? 'bg-emerald-400'
                    : 'bg-amber-400'
                }`}
              />
              <span>{providerLabel}</span>
              {activeSettings?.modelName && (
                <>
                  <span className="text-slate-600">·</span>
                  <span className="text-slate-500 max-w-[120px] truncate">
                    {activeSettings.modelName}
                  </span>
                </>
              )}
            </div>
            <button
              onClick={() => setShowSettings(true)}
              className="p-2 hover:bg-slate-800 rounded-md transition-colors"
              aria-label="Settings"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
              </svg>
            </button>
          </div>
        </div>
      </header>

      {/* Chat Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.length === 0 && (
          <div className="text-center text-slate-400 mt-20">
            <div className="text-6xl mb-4">🤖</div>
            <h2 className="text-2xl font-semibold text-white mb-2">
              Welcome to Meraki Workflow Builder
            </h2>
            <p className="max-w-2xl mx-auto leading-relaxed">
              Describe what you want your Meraki network to do in plain English, and
              I&apos;ll generate a complete workflow JSON file. Try something like
              &ldquo;Reboot all access points in network N_123456789&rdquo; or
              &ldquo;Update the guest WiFi password to NewPass123&rdquo;.
            </p>
          </div>
        )}

        {messages.map((message) => (
          <div
            key={message.id}
            className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            <div
              className={`max-w-3xl rounded-lg p-4 ${
                message.role === 'user'
                  ? 'bg-cyan-600 text-white'
                  : 'bg-slate-800 text-slate-100'
              }`}
            >
              <div className="whitespace-pre-wrap">{message.content}</div>
              <div className="text-xs mt-2 opacity-70">
                {message.timestamp.toLocaleTimeString()}
              </div>
            </div>
          </div>
        ))}

        {isLoading && (
          <div className="flex justify-start">
            <div className="bg-slate-800 rounded-lg p-4 max-w-xs">
              <div className="flex items-center space-x-2">
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-cyan-400" />
                <span className="text-slate-300">Generating workflow…</span>
              </div>
            </div>
          </div>
        )}

        {workflow && (
          <div className="mt-6">
            <WorkflowCard workflow={workflow} />
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Input Area */}
      <div className="border-t border-slate-700 p-4 bg-slate-900">
        <div className="flex space-x-2">
          <div className="flex-1 relative">
            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyPress}
              placeholder="Describe what you want your Meraki network to do..."
              rows={1}
              className="w-full resize-none bg-slate-800 border border-slate-600 rounded-lg p-3 pr-12 text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-cyan-500 focus:border-transparent"
              style={{ minHeight: '48px', maxHeight: '120px' }}
            />
            <VoiceInput onVoiceInput={handleVoiceInput} />
          </div>
          <button
            onClick={sendMessage}
            disabled={isLoading || !input.trim()}
            className="px-6 py-3 bg-cyan-600 hover:bg-cyan-700 disabled:bg-slate-600 disabled:cursor-not-allowed text-white rounded-lg transition-colors"
          >
            Send
          </button>
        </div>
      </div>

      {/* Settings Modal */}
      {showSettings && (
        <Settings
          onClose={() => setShowSettings(false)}
          onSaved={handleSettingsSaved}
        />
      )}
    </div>
  );
}
