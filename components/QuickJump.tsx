'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';

/** Top-bar search: filters the pages this user can open and jumps to the first match. */
export default function QuickJump({
  items,
  placeholder
}: {
  items: { href: string; label: string }[];
  placeholder: string;
}) {
  const [q, setQ] = useState('');
  const [open, setOpen] = useState(false);
  const router = useRouter();
  const input = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        input.current?.focus();
      }
      if (e.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const matches = useMemo(() => {
    const term = q.trim().toLowerCase();
    if (!term) return [];
    return items.filter((i) => i.label.toLowerCase().includes(term)).slice(0, 6);
  }, [q, items]);

  const go = (href: string) => {
    setOpen(false);
    setQ('');
    router.push(href);
  };

  return (
    <div className="searchbox">
      <span className="lens">
        <svg width="15" height="15" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
          <circle cx="7" cy="7" r="4.3" />
          <path d="M10.4 10.4L14 14" strokeLinecap="round" />
        </svg>
      </span>
      <input
        ref={input}
        value={q}
        placeholder={placeholder}
        aria-label={placeholder}
        onChange={(e) => {
          setQ(e.target.value);
          setOpen(true);
        }}
        onFocus={() => setOpen(true)}
        onBlur={() => setTimeout(() => setOpen(false), 160)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' && matches.length > 0) {
            e.preventDefault();
            go(matches[0].href);
          }
        }}
      />
      <span className="kbd">⌘K</span>
      {open && q.trim() ? (
        <div className="jump">
          {matches.length === 0 ? (
            <div style={{ padding: '8px 10px', fontSize: 12, color: '#8b9bb0' }}>No page matches that.</div>
          ) : (
            matches.map((m) => (
              <a
                key={m.href}
                href={m.href}
                onMouseDown={(e) => {
                  e.preventDefault();
                  go(m.href);
                }}
              >
                {m.label}
              </a>
            ))
          )}
        </div>
      ) : null}
    </div>
  );
}
