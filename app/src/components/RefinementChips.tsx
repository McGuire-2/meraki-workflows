'use client';

interface RefinementChipsProps {
  onSelect: (prompt: string) => void;
}

const suggestions = [
  { label: 'Add error handling', icon: '🛡️' },
  { label: 'Add a Webex Teams notification', icon: '💬' },
  { label: 'Add rate limiting', icon: '⏱️' },
  { label: 'Add logging', icon: '📝' },
  { label: 'Schedule this to run daily at 2am', icon: '🕐' },
  { label: 'Add a rollback step on failure', icon: '↩️' },
];

export function RefinementChips({ onSelect }: RefinementChipsProps) {
  return (
    <div className="mt-4">
      <p className="text-xs text-slate-500 mb-2 font-medium uppercase tracking-wide">Refine this workflow</p>
      <div className="flex flex-wrap gap-2">
        {suggestions.map((s, i) => (
          <button
            key={i}
            onClick={() => onSelect(s.label)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-slate-800 border border-slate-700 hover:border-cyan-500/50 hover:bg-slate-700 text-slate-300 hover:text-white text-xs rounded-full transition-all active:scale-95"
          >
            <span>{s.icon}</span>
            <span>{s.label}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
