'use client';

import { useState, useRef, useEffect } from 'react';
import { VoiceInput } from '@/components/VoiceInput';
import { WorkflowCard } from '@/components/WorkflowCard';
import { Settings } from '@/components/Settings';
import { ToastContainer } from '@/components/Toast';
import { ExamplePrompts } from '@/components/ExamplePrompts';
import { TemplateGallery } from '@/components/TemplateGallery';
import { RefinementChips } from '@/components/RefinementChips';
import { WorkflowTemplate } from '@/components/templates-data';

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

export default function Home() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [showTemplates, setShowTemplates] = useState(false);
  const [workflow, setWorkflow] = useState<WorkflowResult | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, workflow, isLoading]);

  const addMessage = (content: string, role: 'user' | 'ai') => {
    const message: Message = {
      id: Math.random().toString(36).substring(7),
      content,
      role,
      timestamp: new Date()
    };
    setMessages(prev => [...prev, message]);
  };

  const sendMessage = async (overrideInput?: string) => {
    const userMessage = (overrideInput ?? input).trim();
    if (!userMessage || isLoading) return;

    setInput('');
    addMessage(userMessage, 'user');
    setIsLoading(true);
    setWorkflow(null);

    try {
      const response = await fetch('/api/generate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          message: userMessage,
          history: messages.slice(-6),
        }),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data: WorkflowResult = await response.json();

      addMessage(data.explanation, 'ai');
      setWorkflow(data);
    } catch (error) {
      console.error('Error generating workflow:', error);
      addMessage(
        'Sorry, I encountered an error generating the workflow. Please check that the AI service is running and try again.',
        'ai'
      );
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
    setInput(prev => prev + ' ' + text);
  };

  const handleExampleSelect = (prompt: string) => {
    sendMessage(prompt);
  };

  const handleTemplateSelect = (template: WorkflowTemplate) => {
    setShowTemplates(false);
    // Build a synthetic workflow result from the template
    const wf = template.json?.workflow as any;
    const steps = (wf?.actions || []).map((a: any) => a.title || a.name || 'Action');
    const explanation = wf?.properties?.description || template.description;

    const result: WorkflowResult = {
      explanation,
      steps,
      json: template.json,
      raw: JSON.stringify(template.json, null, 2),
    };

    addMessage(`Load template: ${template.title}`, 'user');
    addMessage(explanation, 'ai');
    setWorkflow(result);
  };

  const handleRefinement = (prompt: string) => {
    sendMessage(prompt);
  };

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
          <div className="flex items-center gap-2">
            {/* Template Gallery button */}
            <button
              onClick={() => setShowTemplates(true)}
              className="p-2 hover:bg-slate-800 rounded-md transition-colors text-slate-400 hover:text-cyan-400"
              aria-label="Template Gallery"
              title="Template Gallery"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
              </svg>
            </button>
            {/* Settings button */}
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
          <div className="text-center text-slate-400 mt-12">
            <div className="text-6xl mb-4">🤖</div>
            <h2 className="text-2xl font-semibold text-white mb-2">Welcome to Meraki Workflow Builder</h2>
            <p className="max-w-2xl mx-auto leading-relaxed mb-2">
              Describe what you want your Meraki network to do in plain English, and I&apos;ll generate a complete workflow JSON file.
            </p>
            <p className="text-sm text-slate-500 mb-2">Try one of these examples:</p>
            <ExamplePrompts onSelect={handleExampleSelect} />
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
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-cyan-400"></div>
                <span className="text-slate-300">Generating workflow...</span>
              </div>
            </div>
          </div>
        )}

        {/* Workflow Card + Refinement Chips */}
        {workflow && (
          <div className="mt-6">
            <WorkflowCard workflow={workflow} />
            <RefinementChips onSelect={handleRefinement} />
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
              onKeyPress={handleKeyPress}
              placeholder="Describe what you want your Meraki network to do..."
              rows={1}
              className="w-full resize-none bg-slate-800 border border-slate-600 rounded-lg p-3 pr-12 text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-cyan-500 focus:border-transparent"
              style={{ minHeight: '48px', maxHeight: '120px' }}
            />
            <VoiceInput onVoiceInput={handleVoiceInput} />
          </div>
          <button
            onClick={() => sendMessage()}
            disabled={isLoading || !input.trim()}
            className="px-6 py-3 bg-cyan-600 hover:bg-cyan-700 disabled:bg-slate-600 disabled:cursor-not-allowed text-white rounded-lg transition-colors"
          >
            Send
          </button>
        </div>
      </div>

      {/* Settings Modal */}
      {showSettings && (
        <Settings onClose={() => setShowSettings(false)} />
      )}

      {/* Template Gallery Modal */}
      {showTemplates && (
        <TemplateGallery
          onSelect={handleTemplateSelect}
          onClose={() => setShowTemplates(false)}
        />
      )}
    </div>
  );
}
