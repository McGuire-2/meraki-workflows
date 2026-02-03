'use client';

import { useState } from 'react';

interface WorkflowResult {
  explanation: string;
  steps: string[];
  json: any;
  raw: string;
}

interface WorkflowCardProps {
  workflow: WorkflowResult;
}

export function WorkflowCard({ workflow }: WorkflowCardProps) {
  const [expandedSection, setExpandedSection] = useState<'overview' | 'steps' | 'json'>('overview');

  const downloadWorkflow = () => {
    const workflowName = workflow.json?.workflow?.name || 'meraki-workflow';
    const blob = new Blob([JSON.stringify(workflow.json, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${workflowName}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const copyToClipboard = async () => {
    try {
      await navigator.clipboard.writeText(JSON.stringify(workflow.json, null, 2));
      // Could add a toast notification here
      alert('Workflow JSON copied to clipboard!');
    } catch (err) {
      console.error('Failed to copy:', err);
      alert('Failed to copy to clipboard');
    }
  };

  const formatJsonForDisplay = (obj: any): string => {
    return JSON.stringify(obj, null, 2);
  };

  const getStepIcon = (stepText: string): string => {
    const lower = stepText.toLowerCase();
    if (lower.includes('get') || lower.includes('retrieve') || lower.includes('fetch')) return '📥';
    if (lower.includes('reboot') || lower.includes('restart')) return '🔄';
    if (lower.includes('filter') || lower.includes('process')) return '🔍';
    if (lower.includes('update') || lower.includes('modify') || lower.includes('change')) return '✏️';
    if (lower.includes('send') || lower.includes('post') || lower.includes('create')) return '📤';
    if (lower.includes('check') || lower.includes('validate') || lower.includes('verify')) return '✅';
    if (lower.includes('error') || lower.includes('fail')) return '❌';
    if (lower.includes('sleep') || lower.includes('wait') || lower.includes('delay')) return '⏱️';
    if (lower.includes('loop') || lower.includes('iterate')) return '🔁';
    return '🔧';
  };

  return (
    <div className="bg-slate-800 rounded-lg border border-slate-700 overflow-hidden">
      {/* Header */}
      <div className="bg-slate-700 px-6 py-4 border-b border-slate-600">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-lg font-semibold text-white">
              {workflow.json?.workflow?.title || 'Generated Workflow'}
            </h3>
            <p className="text-sm text-slate-300 mt-1">
              {workflow.json?.workflow?.name || 'workflow-generated'}
            </p>
          </div>
          <div className="flex space-x-2">
            <button
              onClick={copyToClipboard}
              className="px-4 py-2 bg-slate-600 hover:bg-slate-500 text-white text-sm rounded transition-colors"
              title="Copy JSON to clipboard"
            >
              📋 Copy
            </button>
            <button
              onClick={downloadWorkflow}
              className="px-4 py-2 bg-cyan-600 hover:bg-cyan-700 text-white text-sm rounded transition-colors"
              title="Download JSON file"
            >
              💾 Download
            </button>
          </div>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="flex bg-slate-800 border-b border-slate-600">
        {(['overview', 'steps', 'json'] as const).map((section) => (
          <button
            key={section}
            onClick={() => setExpandedSection(section)}
            className={`px-6 py-3 text-sm font-medium transition-colors border-b-2 ${
              expandedSection === section
                ? 'text-cyan-400 border-cyan-400'
                : 'text-slate-400 border-transparent hover:text-white'
            }`}
          >
            {section === 'overview' && '📋 Overview'}
            {section === 'steps' && '📝 Steps'}
            {section === 'json' && '💻 JSON'}
          </button>
        ))}
      </div>

      {/* Content */}
      <div className="p-6">
        {expandedSection === 'overview' && (
          <div className="prose prose-slate prose-invert max-w-none">
            <div className="whitespace-pre-wrap text-slate-200 leading-relaxed">
              {workflow.explanation}
            </div>
          </div>
        )}

        {expandedSection === 'steps' && (
          <div className="space-y-3">
            {workflow.steps.map((step, index) => (
              <div key={index} className="flex items-start space-x-3">
                <div className="flex-shrink-0 w-8 h-8 bg-slate-700 rounded-full flex items-center justify-center text-sm font-medium text-white">
                  {index + 1}
                </div>
                <div className="flex-1 flex items-center space-x-3">
                  <span className="text-xl">{getStepIcon(step)}</span>
                  <p className="text-slate-200">{step}</p>
                </div>
              </div>
            ))}
            {workflow.steps.length === 0 && (
              <p className="text-slate-400 text-center py-4">
                No steps were parsed from the workflow response.
              </p>
            )}
          </div>
        )}

        {expandedSection === 'json' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-sm text-slate-400">
                {Object.keys(workflow.json || {}).length} top-level properties
              </span>
              <div className="flex space-x-2">
                <button
                  onClick={copyToClipboard}
                  className="text-xs px-2 py-1 bg-slate-700 hover:bg-slate-600 text-white rounded transition-colors"
                >
                  Copy JSON
                </button>
                <button
                  onClick={downloadWorkflow}
                  className="text-xs px-2 py-1 bg-cyan-600 hover:bg-cyan-700 text-white rounded transition-colors"
                >
                  Download
                </button>
              </div>
            </div>
            <pre className="bg-slate-900 p-4 rounded-lg overflow-x-auto text-sm border border-slate-600">
              <code className="text-slate-200">
                {formatJsonForDisplay(workflow.json)}
              </code>
            </pre>
          </div>
        )}
      </div>
    </div>
  );
}