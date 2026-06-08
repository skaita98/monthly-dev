'use client';

import { useState, useEffect, useRef } from 'react';
import { intentionsApi } from '../lib/api';

function getWeekLabel() {
  const today = new Date();
  const day = today.getDay();
  const diff = day === 0 ? -6 : 1 - day;
  const mon = new Date(today);
  mon.setDate(today.getDate() + diff);
  const sun = new Date(mon);
  sun.setDate(mon.getDate() + 6);
  const fmt = d => d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
  return `${fmt(mon)} – ${fmt(sun)}`;
}

export default function WeeklyIntention() {
  const [intention, setIntention] = useState('');
  const [draft, setDraft] = useState('');
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(true);
  const textareaRef = useRef(null);
  const weekLabel = getWeekLabel();
  const cacheKey = `intention_${weekLabel}`;

  useEffect(() => {
    // Show cached intention instantly
    try {
      const cached = localStorage.getItem(cacheKey);
      if (cached) { setIntention(cached); setDraft(cached); setLoading(false); }
    } catch {}

    // Refresh in background
    intentionsApi.getCurrent()
      .then(data => {
        const text = data?.intention?.intention || '';
        setIntention(text);
        setDraft(text);
        try { localStorage.setItem(cacheKey, text); } catch {}
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (editing && textareaRef.current) {
      textareaRef.current.focus();
      textareaRef.current.selectionStart = textareaRef.current.value.length;
    }
  }, [editing]);

  async function handleSave() {
    if (draft.trim() === intention) { setEditing(false); return; }
    setSaving(true);
    try {
      await intentionsApi.setCurrent(draft.trim());
      setIntention(draft.trim());
      try { localStorage.setItem(cacheKey, draft.trim()); } catch {}
      setEditing(false);
    } catch {
      // keep editing open on error
    } finally {
      setSaving(false);
    }
  }

  function handleKeyDown(e) {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSave(); }
    if (e.key === 'Escape') { setDraft(intention); setEditing(false); }
  }

  return (
    <div className="bg-dark-800 rounded-xl border border-dark-600 overflow-hidden">
      <div className="flex items-center justify-between px-4 pt-3 pb-2">
        <div className="flex items-center gap-2">
          <span className="text-base">🎯</span>
          <span className="text-xs font-semibold text-gold-500 font-body uppercase tracking-wider">
            This Week&apos;s Intention
          </span>
        </div>
        <span className="text-[10px] text-gray-600 font-body">{weekLabel}</span>
      </div>

      {loading ? (
        <div className="px-4 pb-3">
          <div className="h-4 bg-dark-600 rounded animate-pulse w-3/4" />
        </div>
      ) : editing ? (
        <div className="px-4 pb-3 space-y-2">
          <textarea
            ref={textareaRef}
            value={draft}
            onChange={e => setDraft(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="What do you want to focus on this week?"
            maxLength={140}
            rows={2}
            className="w-full bg-dark-700 border border-dark-500 focus:border-gold-500/60
              rounded-xl px-3 py-2.5 text-sm text-gray-200 placeholder-gray-600
              resize-none focus:outline-none transition-colors font-body"
          />
          <div className="flex items-center justify-between">
            <span className="text-[10px] text-gray-600 font-body">{draft.length}/140 · Enter to save · Esc to cancel</span>
            <div className="flex gap-2">
              <button
                onClick={() => { setDraft(intention); setEditing(false); }}
                className="text-xs text-gray-500 hover:text-gray-300 font-body px-2 py-1 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleSave}
                disabled={saving || !draft.trim()}
                className="text-xs bg-gold-500 text-dark-900 font-semibold px-3 py-1 rounded-lg
                  disabled:opacity-50 active:scale-95 transition-all font-body"
              >
                {saving ? 'Saving…' : 'Save'}
              </button>
            </div>
          </div>
        </div>
      ) : (
        <button
          onClick={() => { setDraft(intention); setEditing(true); }}
          className="w-full text-left px-4 pb-4 group"
        >
          {intention ? (
            <p className="text-sm text-gray-300 font-body italic leading-relaxed
              group-hover:text-gray-100 transition-colors">
              &ldquo;{intention}&rdquo;
            </p>
          ) : (
            <p className="text-sm text-gray-600 font-body italic
              group-hover:text-gray-400 transition-colors">
              Tap to set your intention for this week…
            </p>
          )}
          <span className="text-[10px] text-gray-600 group-hover:text-gray-500 mt-1.5 block transition-colors font-body">
            {intention ? 'Tap to edit' : ''}
          </span>
        </button>
      )}
    </div>
  );
}
