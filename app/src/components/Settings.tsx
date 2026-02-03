'use client';

import { useState, useEffect } from 'react';

interface SettingsProps {
  onClose: () => void;
}

interface SettingsData {
  endpointUrl: string;
  modelName: string;
  apiKey: string;
  provider: 'ollama' | 'openai';
}

export function Settings({ onClose }: SettingsProps) {
  const [settings, setSettings] = useState<SettingsData>({
    endpointUrl: 'http://localhost:11434/v1',
    modelName: 'qwen2.5-coder:14b',
    apiKey: '',
    provider: 'ollama',
  });

  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    // Load settings from localStorage
    const savedSettings = localStorage.getItem('meraki-workflow-builder-settings');
    if (savedSettings) {
      try {
        const parsed = JSON.parse(savedSettings);
        setSettings(prev => ({ ...prev, ...parsed }));
      } catch (error) {
        console.error('Error parsing saved settings:', error);
      }
    }
  }, []);

  const handleProviderChange = (provider: 'ollama' | 'openai') => {
    setSettings(prev => ({
      ...prev,
      provider,
      endpointUrl: provider === 'ollama' 
        ? 'http://localhost:11434/v1' 
        : 'https://api.openai.com/v1',
      modelName: provider === 'ollama' 
        ? 'qwen2.5-coder:14b' 
        : 'gpt-4',
    }));
  };

  const handleSave = async () => {
    setIsSaving(true);
    try {
      localStorage.setItem('meraki-workflow-builder-settings', JSON.stringify(settings));
      await new Promise(resolve => setTimeout(resolve, 500)); // Brief delay for UX
      onClose();
    } catch (error) {
      console.error('Error saving settings:', error);
      alert('Failed to save settings');
    } finally {
      setIsSaving(false);
    }
  };

  const testConnection = async () => {
    try {
      setIsSaving(true);
      const response = await fetch('/api/test-connection', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(settings),
      });

      if (response.ok) {
        alert('Connection successful!');
      } else {
        const error = await response.text();
        alert(`Connection failed: ${error}`);
      }
    } catch (error) {
      console.error('Test connection error:', error);
      alert('Connection test failed. Check console for details.');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-slate-800 rounded-lg p-6 w-full max-w-md mx-4 border border-slate-700">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-bold text-white">Settings</h2>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-white transition-colors"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <div className="space-y-6">
          {/* Provider Selection */}
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-2">
              AI Provider
            </label>
            <div className="flex space-x-4">
              <label className="flex items-center">
                <input
                  type="radio"
                  checked={settings.provider === 'ollama'}
                  onChange={() => handleProviderChange('ollama')}
                  className="mr-2"
                />
                <span className="text-white">Ollama (Local)</span>
              </label>
              <label className="flex items-center">
                <input
                  type="radio"
                  checked={settings.provider === 'openai'}
                  onChange={() => handleProviderChange('openai')}
                  className="mr-2"
                />
                <span className="text-white">OpenAI Compatible</span>
              </label>
            </div>
          </div>

          {/* Endpoint URL */}
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-2">
              Endpoint URL
            </label>
            <input
              type="url"
              value={settings.endpointUrl}
              onChange={(e) => setSettings(prev => ({ ...prev, endpointUrl: e.target.value }))}
              className="w-full px-3 py-2 bg-slate-700 border border-slate-600 rounded-md text-white focus:outline-none focus:ring-2 focus:ring-cyan-500"
              placeholder="http://localhost:11434/v1"
            />
            <p className="text-xs text-slate-400 mt-1">
              {settings.provider === 'ollama' 
                ? 'Default Ollama endpoint. Change port if needed.'
                : 'OpenAI-compatible API endpoint (e.g., https://api.openai.com/v1)'
              }
            </p>
          </div>

          {/* Model Name */}
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-2">
              Model Name
            </label>
            <input
              type="text"
              value={settings.modelName}
              onChange={(e) => setSettings(prev => ({ ...prev, modelName: e.target.value }))}
              className="w-full px-3 py-2 bg-slate-700 border border-slate-600 rounded-md text-white focus:outline-none focus:ring-2 focus:ring-cyan-500"
              placeholder={settings.provider === 'ollama' ? 'qwen2.5-coder:14b' : 'gpt-4'}
            />
            <p className="text-xs text-slate-400 mt-1">
              {settings.provider === 'ollama' 
                ? 'Model name as it appears in `ollama list`'
                : 'OpenAI model name (gpt-4, gpt-3.5-turbo, etc.)'
              }
            </p>
          </div>

          {/* API Key (only for OpenAI-compatible) */}
          {settings.provider === 'openai' && (
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">
                API Key
              </label>
              <input
                type="password"
                value={settings.apiKey}
                onChange={(e) => setSettings(prev => ({ ...prev, apiKey: e.target.value }))}
                className="w-full px-3 py-2 bg-slate-700 border border-slate-600 rounded-md text-white focus:outline-none focus:ring-2 focus:ring-cyan-500"
                placeholder="sk-..."
              />
              <p className="text-xs text-slate-400 mt-1">
                Your API key. This is stored locally in your browser.
              </p>
            </div>
          )}
        </div>

        {/* Buttons */}
        <div className="flex space-x-3 mt-8">
          <button
            onClick={testConnection}
            disabled={isSaving}
            className="flex-1 px-4 py-2 bg-slate-600 hover:bg-slate-500 disabled:bg-slate-700 text-white rounded transition-colors"
          >
            {isSaving ? 'Testing...' : 'Test Connection'}
          </button>
          <button
            onClick={handleSave}
            disabled={isSaving}
            className="flex-1 px-4 py-2 bg-cyan-600 hover:bg-cyan-700 disabled:bg-cyan-800 text-white rounded transition-colors"
          >
            {isSaving ? 'Saving...' : 'Save'}
          </button>
        </div>

        <div className="mt-4 p-3 bg-slate-700 rounded text-xs text-slate-300">
          <strong>Note:</strong> Make sure your AI service is running and accessible.
          For Ollama, run <code className="bg-slate-600 px-1 rounded">ollama serve</code> first.
        </div>
      </div>
    </div>
  );
}