'use client';

interface ExamplePromptsProps {
  onSelect: (prompt: string) => void;
}

const prompts = [
  {
    icon: '🔄',
    text: "Reboot all access points tagged 'building-a'",
    color: 'from-cyan-500/10 to-cyan-600/5',
    border: 'border-cyan-500/20 hover:border-cyan-400/50',
  },
  {
    icon: '📡',
    text: "Update the guest WiFi password to 'Welcome2025!'",
    color: 'from-emerald-500/10 to-emerald-600/5',
    border: 'border-emerald-500/20 hover:border-emerald-400/50',
  },
  {
    icon: '🛡️',
    text: 'Block MAC address AA:BB:CC:DD:EE:FF on network N_123',
    color: 'from-rose-500/10 to-rose-600/5',
    border: 'border-rose-500/20 hover:border-rose-400/50',
  },
  {
    icon: '📊',
    text: 'Get a client usage report for the last 7 days',
    color: 'from-amber-500/10 to-amber-600/5',
    border: 'border-amber-500/20 hover:border-amber-400/50',
  },
  {
    icon: '⬆️',
    text: 'Schedule a firmware upgrade for all switches',
    color: 'from-violet-500/10 to-violet-600/5',
    border: 'border-violet-500/20 hover:border-violet-400/50',
  },
  {
    icon: '🚨',
    text: 'Alert me when any AP goes offline for more than 5 minutes',
    color: 'from-orange-500/10 to-orange-600/5',
    border: 'border-orange-500/20 hover:border-orange-400/50',
  },
];

export function ExamplePrompts({ onSelect }: ExamplePromptsProps) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 max-w-4xl mx-auto mt-8 px-2">
      {prompts.map((p, i) => (
        <button
          key={i}
          onClick={() => onSelect(p.text)}
          className={`group text-left p-4 rounded-xl bg-gradient-to-br ${p.color} border ${p.border} transition-all duration-200 hover:scale-[1.02] hover:shadow-lg hover:shadow-cyan-500/5 active:scale-[0.98]`}
        >
          <span className="text-2xl block mb-2">{p.icon}</span>
          <span className="text-sm text-slate-300 group-hover:text-white transition-colors leading-snug">
            {p.text}
          </span>
        </button>
      ))}
    </div>
  );
}
