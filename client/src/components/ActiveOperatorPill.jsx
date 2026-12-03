import { Check, Pencil, UserCheck, X } from 'lucide-react';
import { useState } from 'react';

export default function ActiveOperatorPill({ operatorName, onChangeOperator }) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(operatorName);

  const handleSave = (e) => {
    e.preventDefault();
    onChangeOperator(draft);
    setEditing(false);
  };

  if (editing) {
    return (
      <form
        onSubmit={handleSave}
        className="inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-white/10 px-3 py-1 backdrop-blur-sm"
      >
        <UserCheck className="h-3.5 w-3.5 shrink-0 text-[#FF4D1C]" />
        <input
          type="text"
          maxLength={60}
          autoFocus
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          aria-label="Active operator name"
          className="w-36 bg-transparent text-xs font-semibold text-white placeholder:text-slate-400 focus:outline-none"
        />
        <button
          type="submit"
          className="rounded-full bg-emerald-500/25 p-1 text-emerald-300 hover:bg-emerald-500/40"
          aria-label="Save operator name"
        >
          <Check className="h-3 w-3" />
        </button>
        <button
          type="button"
          onClick={() => {
            setDraft(operatorName);
            setEditing(false);
          }}
          className="rounded-full bg-white/10 p-1 text-slate-300 hover:bg-white/20"
          aria-label="Cancel operator edit"
        >
          <X className="h-3 w-3" />
        </button>
      </form>
    );
  }

  return (
    <button
      type="button"
      onClick={() => {
        setDraft(operatorName);
        setEditing(true);
      }}
      title="Click to change active operator name (persists for this session)"
      className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3.5 py-1.5 text-xs text-white transition hover:border-[#FF4D1C]/60 hover:bg-white/15"
    >
      <UserCheck className="h-3.5 w-3.5 shrink-0 text-emerald-400" />
      <span className="text-slate-300">Active Operator:</span>
      <strong className="font-semibold text-white">{operatorName}</strong>
      <Pencil className="h-3 w-3 text-[#FF8A68]" />
    </button>
  );
}
