'use client';

import { useState, useEffect, useRef } from 'react';

export default function GratitudeNote({ value, onSave, disabled }) {
  const [text, setText] = useState(value || '');
  const [saving, setSaving] = useState(false);
  const timerRef = useRef(null);

  useEffect(() => {
    setText(value || '');
  }, [value]);

  function handleChange(e) {
    const newText = e.target.value;
    setText(newText);

    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(async () => {
      setSaving(true);
      try {
        await onSave(newText);
      } finally {
        setSaving(false);
      }
    }, 1000);
  }

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <label className="text-sm font-medium text-gold-500 font-body flex items-center gap-2">
          ✨ Today&apos;s Gratitude
        </label>
        {saving && <span className="text-xs text-gray-500 animate-pulse">Saving...</span>}
      </div>
      <textarea
        value={text}
        onChange={handleChange}
        disabled={disabled}
        placeholder="What are you grateful for today?"
        rows={3}
        className="w-full bg-dark-700 border border-dark-500 rounded-xl px-4 py-3 text-sm text-gray-200
          placeholder-gray-600 focus:outline-none focus:border-gold-500/50 resize-none
          font-body transition-colors disabled:opacity-50"
      />
    </div>
  );
}
