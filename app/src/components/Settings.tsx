'use client';

import { useState, useEffect } from 'react';
import { toast } from '@/components/Toast';

export type Provider = 'ollama' | 'openai' | 'anthropic';

export interface SettingsData {
  endpointUrl: string;
  modelName: string;
  apiKey: string;
  provider: Provider;
}

interface SettingsProps {
  onClose: () => void;
  onSaved?: (settings: SettingsData) => void;
}

const STORAGE_KEY = 'meraki-workflow-builder-settings';

const PROVIDER_DEFAULTS: Record<Provider, { endpointUrl: string; modelName: string }> = {
  ollama: { endpointUrl: 'http://localhost:11434/v1', modelName: 'qwen2.5-coder:14b' },
  openai: { endpointUrl: 'https://api.openai.com/v1', modelName: 'gpt-4' },
  anthropic: { endpointUrl: '', modelName: 'claude-sonnet-4-20250514' },
};

export function loadSettings(): SettingsData {
  if (typeof window === 'undefined') {
    return { ...PROVIDER_DEFAULTS.ollama, apiKey: '', provider: 'ollama' };
  }
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      return {
        endpointUrl: parsed.endpointUrl || PROVIDER_DEFAULTS.ollama.endpointUrl,
        modelName: parsed.modelName || PROVIDER_DEFAULTS.ollama.modelName,
        apiKey: parsed.apiKey || '',
        provider: parsed.provider || 'ollama',
      };
    }
  } catch {}
  return { ...PROVIDER_DEFAULTS.ollama, apiKey: '', provider: 'ollama' };
}

export function Settings({ onClose, onSaved }: SettingsProps) {
  const [settings, setSettings] = useState<SettingsData>({
    endpointUrl: 'http://localhost:11434/v1',
    modelName: 'qwen2.5-coder:14b',
    apiKey: '',
    provider: 'ollama',
  });
  const [isTesting, setIsTesting] = useState(false);

  useEffect(() => {
    setSettings(loadSettings());
  }, []);

  const handleProviderChange = (provider: Provider) => {
    const defaults = PROVIDER_DEFAULTS[provider];
    setSettings((prev) => ({
      ...prev,
      provider,
      endpointUrl: defaults.endpointUrl,
      modelName: defaults.modelName,
    }));
  };

  const handleSave = () => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
      toast('Settings saved', 'success');
      onSaved?.(settings);
      onClose();
    } catch {
      toast('Failed to save settings', 'error');
    }
  };

  const testConnection = async () => {
    setIsTesting(true);
    try {
      const response = await fetch('/api/test-connection', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(settings),
      });

      if (response.ok) {
        toast('Connection successful!', 'success');
      } else {
        const data = await response.json().catch(() => null);
        toast(data?.error || `Connection failed (${response.status})`, 'error');
      }
    } catch (error) {
      toast('Connection test failed — check console', 'error');
      console.error('Test connection error:', error);
    } finally {
      setIsTesting(false);
    }
  };

  const needsApiKey = settings.provider === 'openai' || settings.provider === 'anthropic';
  const needsEndpoint = settings.provider !== 'anthropic';

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50">
      <div className="bg-slate-800 rounded-xl p-6 w-full max-w-md mx-4 border border-slate-700 shadow-2xl">
        {/* Header */}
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

        <div className="space-y-5">
          {/* Provider Selection */}
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-3">
              AI Provider
            </label>
            <div className="grid grid-cols-3 gap-2">
              {([
                { id: 'ollama' as Provider, label: 'Ollama', sub: 'Local' },
                { id: 'openai' as Provider, label: 'OpenAI', sub: 'Compatible' },
                { id: 'anthropic' as Provider, label: 'Anthropic', sub: 'Claude' },
              ]).map(({ id, label, sub }) => (
                <button
                  key={id}
                  onClick={() => handleProviderChange(id)}
                  className={`px-3 py-2.5 rounded-lg text-sm font-medium transition-all border ${
                    settings.provider === id
                      ? 'bg-cyan-600 border-cyan-500 text-white shadow-lg shadow-cyan-600/20'
                      : 'bg-slate-700 border-slate-600 text-slate-300 hover:bg-slate-600'
                  }`}
                >
                  <div>{label}</div>
                  <div className={`text-xs mt-0.5 ${settings.provider === id ? 'text-cyan-200' : 'text-slate-400'}`}>
                    {sub}
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Endpoint URL (not for Anthropic) */}
          {needsEndpoint && (
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">
                Endpoint URL
              </label>
              <input
                type="url"
                value={settings.endpointUrl}
                onChange={(e) => setSettings((prev) => ({ ...prev, endpointUrl: e.target.value }))}
                className="w-full px-3 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-cyan-500"
                placeholder={PROVIDER_DEFAULTS[settings.provider].endpointUrl || 'https://...'}
              />
              <p className="text-xs text-slate-400 mt-1">
                {settings.provider === 'ollama'
                  ? 'Default Ollama endpoint. Change port if needed.'
                  : 'OpenAI-compatible API endpoint'}
              </p>
            </div>
          )}

          {/* Model Name */}
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-2">
              Model
            </label>
            <input
              type="text"
              value={settings.modelName}
              onChange={(e) => setSettings((prev) => ({ ...prev, modelName: e.target.value }))}
              className="w-full px-3 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-cyan-500"
              placeholder={PROVIDER_DEFAULTS[settings.provider].modelName}
            />
            <p className="text-xs text-slate-400 mt-1">
              {settings.provider === 'ollama' && 'Model name as shown in `ollama list`'}
              {settings.provider === 'openai' && 'e.g. gpt-4, gpt-4o, gpt-3.5-turbo'}
              {settings.provider === 'anthropic' && 'e.g. claude-sonnet-4-20250514, claude-opus-4-20250514'}
            </p>
          </div>

          {/* API Key */}
          {needsApiKey && (
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">
                API Key
              </label>
              <input
                type="password"
                value={settings.apiKey}
                onChange={(e) => setSettings((prev) => ({ ...prev, apiKey: e.target.value }))}
                className="w-full px-3 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-cyan-500"
                placeholder={settings.provider === 'anthropic' ? 'sk-ant-...' : 'sk-...'}
              />
              <p className="text-xs text-slate-400 mt-1">
                Stored locally in your browser. Never sent to our servers.
              </p>
            </div>
          )}
        </div>

        {/* Buttons */}
        <div className="flex space-x-3 mt-8">
          <button
            onClick={testConnection}
            disabled={isTesting}
            className="flex-1 px-4 py-2.5 bg-slate-600 hover:bg-slate-500 disabled:bg-slate-700 disabled:text-slate-500 text-white rounded-lg transition-colors text-sm font-medium"
          >
            {isTesting ? (
              <span className="flex items-center justify-center gap-2">
                <span className="animate-spin h-3.5 w-3.5 border-2 border-white/30 border-t-white rounded-full inline-block" />
                Testing…
              </span>
            ) : (
              'Test Connection'
            )}
          </button>
          <button
            onClick={handleSave}
            className="flex-1 px-4 py-2.5 bg-cyan-600 hover:bg-cyan-700 text-white rounded-lg transition-colors text-sm font-medium"
          >
            Save
          </button>
        </div>

        {/* Info note */}
        <div className="mt-4 p-3 bg-slate-700/50 rounded-lg text-xs text-slate-400 leading-relaxed">
          {settings.provider === 'ollama' && (
            <>Make sure Ollama is running: <code className="bg-slate-600 px-1 rounded">ollama serve</code></>
          )}
          {settings.provider === 'openai' && (
            <>Works with OpenAI, Azure OpenAI, or any compatible API.</>
          )}
          {settings.provider === 'anthropic' && (
            <>Uses the Anthropic Messages API directly. No endpoint URL needed.</>
          )}
        </div>
      </div>
    </div>
  );
}
