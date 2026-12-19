import { DICT, getLocale, translate } from '@/lib/i18n';

export function Alert({ ok, err }: { ok?: string; err?: string }) {
  return (
    <>
      {ok ? <div className="alert ok">✓ {ok}</div> : null}
      {err ? <div className="alert err">✕ {err}</div> : null}
    </>
  );
}

export function Stat({ k, v, d }: { k: string; v: React.ReactNode; d?: string }) {
  return (
    <div className="stat">
      <div className="k">{k}</div>
      <div className="v">{v}</div>
      {d ? <div className="d">{d}</div> : null}
    </div>
  );
}

const BADGE: Record<string, string> = {
  PAID: 'ok',
  COMPLETED: 'ok',
  RESOLVED: 'ok',
  DONE: 'ok',
  VERIFIED: 'ok',
  WAITING: 'info',
  BOOKED: 'info',
  CALLED: 'warn',
  SERVING: 'warn',
  IN_PROGRESS: 'warn',
  IN_REVIEW: 'warn',
  PENDING: 'warn',
  ESCALATED: 'bad',
  OPEN: 'bad',
  FAILED: 'bad',
  CANCELLED: 'mute',
  CLOSED: 'mute',
  PLANNED: 'mute',
  REFUNDED: 'mute'
};

export function Badge({ value, text }: { value: string; text?: string }) {
  // Status labels are translated here, so every page gets the right language for free.
  const key = 'status.' + value;
  const label = text ?? (DICT[key] ? translate(getLocale(), key) : value.replace('_', ' '));
  return <span className={'badge ' + (BADGE[value] ?? 'mute')}>{label}</span>;
}

export function Stars({ n }: { n: number }) {
  return (
    <span className="stars" title={n + ' / 5'}>
      {'★'.repeat(Math.round(n))}
      <span style={{ color: '#d7dde7' }}>{'★'.repeat(Math.max(0, 5 - Math.round(n)))}</span>
    </span>
  );
}

export function Bar({ label, value, max }: { label: string; value: number; max: number }) {
  const w = max ? Math.round((value / max) * 100) : 0;
  return (
    <div className="barline">
      <span className="muted">{label}</span>
      <span className="bar">
        <span style={{ width: w + '%' }} />
      </span>
      <span className="n">{value}</span>
    </div>
  );
}

export function Empty({ children }: { children: React.ReactNode }) {
  return <div className="empty">{children}</div>;
}

export function Eyebrow({ children }: { children: React.ReactNode }) {
  return <div className="eyebrow">{children}</div>;
}

/** The five Patient-Centered Care dimensions, FR15.2, as the spine of a dashboard. */
export function PccCompass({
  items,
  big
}: {
  items: { label: string; value: number }[];
  big?: boolean;
}) {
  return (
    <div className={'compass' + (big ? ' big' : '')}>
      {items.map((i) => (
        <div className="compass-row" key={i.label}>
          <span className="name">{i.label}</span>
          <span className="track">
            <span style={{ width: Math.max(2, (i.value / 5) * 100) + '%' }} />
          </span>
          <span className="val">{i.value ? i.value.toFixed(1) : '—'}</span>
        </div>
      ))}
    </div>
  );
}

export function CareLoop({
  steps
}: {
  steps: { n: string; title: string; detail: string; value: React.ReactNode }[];
}) {
  return (
    <div className="loop">
      {steps.map((s) => (
        <div className="loop-step" key={s.n}>
          <div className="n">{s.n}</div>
          <div className="t">{s.title}</div>
          <div className="d">{s.detail}</div>
          <div className="v">{s.value}</div>
        </div>
      ))}
    </div>
  );
}
