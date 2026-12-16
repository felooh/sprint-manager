'use client';

import { AVATAR_COLORS, PRODUCT_BADGE, PRIORITY_BADGE, HEALTH_BADGE } from '@/lib/types';
import { GoalStep } from '@/lib/types';
import { stepLabel } from '@/lib/goals';
import { ReactNode, useEffect, useRef } from 'react';
import { TrendingDown, TrendingUp, X } from 'lucide-react';

export function Badge({ label, className }: { label: string; className?: string }) {
  return (
    <span className={`inline-block text-xs px-2 py-0.5 rounded-full font-medium ${className ?? ''}`}>
      {label}
    </span>
  );
}

export function ProductBadge({ product }: { product: string }) {
  return <Badge label={product} className={PRODUCT_BADGE[product] ?? 'bg-gray-100 text-gray-700'} />;
}

export function PriorityBadge({ priority }: { priority: string }) {
  return <Badge label={priority} className={PRIORITY_BADGE[priority] ?? 'bg-gray-100 text-gray-700'} />;
}

export function HealthBadge({ health, count }: { health: string; count?: number }) {
  return <Badge label={count === undefined ? health : `${health}: ${count}`} className={HEALTH_BADGE[health] ?? 'bg-gray-100 text-gray-700'} />;
}

export function Avatar({ name, index, size = 'md' }: { name: string; index: number; size?: 'sm' | 'md' }) {
  const [bg, tc] = AVATAR_COLORS[index % AVATAR_COLORS.length];
  const initials = name.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase();
  const sz = size === 'sm' ? 'w-6 h-6 text-[10px]' : 'w-9 h-9 text-xs';
  return (
    <div className={`${sz} rounded-full flex items-center justify-center font-semibold flex-shrink-0`} style={{ background: bg, color: tc }}>
      {initials}
    </div>
  );
}

export function Card({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div className={`bg-white border border-gray-200 rounded-xl shadow-sm p-4 ${className ?? ''}`}>
      {children}
    </div>
  );
}

export function MetricCard({ label, value, valueClass }: { label: string; value: number | string; valueClass?: string }) {
  return (
    <div className="bg-gray-50 rounded-lg p-4">
      <div className="text-xs text-gray-500 mb-1">{label}</div>
      <div className={`text-2xl font-semibold ${valueClass ?? 'text-gray-900'}`}>{value}</div>
    </div>
  );
}

export function ProgressBar({ pct, color = 'bg-green-600', size = 'md' }: { pct: number; color?: string; size?: 'sm' | 'md' }) {
  return (
    <div role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} className={`${size === 'sm' ? 'h-1.5' : 'h-2'} bg-gray-100 rounded-full overflow-hidden mt-1.5`}>
      <div className={`h-full ${color} rounded-full transition-all duration-500`} style={{ width: `${pct}%` }} />
    </div>
  );
}

// ── Charts (hand-rolled SVG so the report stays dependency-free) ──────────

export function RadialProgress({ pct, size = 104, stroke = 10 }: { pct: number; size?: number; stroke?: number }) {
  const clamped = Math.min(100, Math.max(0, pct));
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  return (
    <div className="relative flex-shrink-0" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="#f3f4f6" strokeWidth={stroke} />
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="#111827" strokeWidth={stroke} strokeLinecap="round" strokeDasharray={`${(clamped / 100) * c} ${c}`} />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-2xl font-semibold text-gray-900 tabular-nums">{clamped}%</span>
        <span className="text-xs text-gray-500">complete</span>
      </div>
    </div>
  );
}

// A minimal trend line. The 0–100 scale is fixed so lines are comparable
export function Sparkline({ points, className = '' }: { points: number[]; className?: string }) {
  const pts = points.length > 1 ? points : [0, 0];
  const W = 100, H = 32;
  const step = W / (pts.length - 1);
  const y = (v: number) => H - 3 - (Math.min(100, Math.max(0, v)) / 100) * (H - 6);
  const line = pts.map((p, i) => `${i ? 'L' : 'M'}${(i * step).toFixed(2)} ${y(p).toFixed(2)}`).join(' ');
  return (
    <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" className={`block ${className}`} aria-hidden="true">
      <path d={`${line} L ${W} ${H} L 0 ${H} Z`} fill="#111827" opacity={0.06} />
      <path d={line} fill="none" stroke="#111827" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
    </svg>
  );
}

export function TrendChart({ points, from, to }: { points: number[]; from: string; to: string }) {
  const pts = points.length > 1 ? points : [points[0] ?? 0, points[0] ?? 0];
  const W = 640, H = 150, L = 28, R = 8, T = 8, B = 20;
  const iw = W - L - R, ih = H - T - B;
  const x = (i: number) => L + (i / (pts.length - 1)) * iw;
  const y = (v: number) => T + ih - (Math.min(100, Math.max(0, v)) / 100) * ih;
  const line = pts.map((p, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)} ${y(p).toFixed(1)}`).join(' ');
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full" role="img" aria-label={`Overall progress trend, ${from} to ${to}`}>
      {[0, 25, 50, 75, 100].map(g => (
        <g key={g}>
          <line x1={L} x2={W - R} y1={y(g)} y2={y(g)} stroke={g === 0 ? '#e5e7eb' : '#f3f4f6'} />
          <text x={L - 5} y={y(g) + 3} textAnchor="end" fontSize={10} fill="#6b7280">{g}</text>
        </g>
      ))}
      <path d={`${line} L ${x(pts.length - 1).toFixed(1)} ${y(0)} L ${L} ${y(0)} Z`} fill="#111827" opacity={0.05} />
      <path d={line} fill="none" stroke="#111827" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
      <circle cx={x(pts.length - 1)} cy={y(pts[pts.length - 1])} r={3} fill="#111827" />
      <text x={L} y={H - 5} fontSize={10} fill="#6b7280">{from}</text>
      <text x={W - R} y={H - 5} textAnchor="end" fontSize={10} fill="#6b7280">{to}</text>
    </svg>
  );
}

export function DeltaChip({ value }: { value: number }) {
  if (value === 0) return <span className="text-xs text-gray-500 tabular-nums">±0%</span>;
  const Icon = value > 0 ? TrendingUp : TrendingDown;
  return (
    <span className={`inline-flex items-center gap-0.5 text-xs font-medium tabular-nums ${value > 0 ? 'text-green-700' : 'text-red-700'}`}>
      <Icon size={12} /> {value > 0 ? '+' : ''}{value}%
    </span>
  );
}

export function StepBreakdown({ steps }: { steps: GoalStep[] }) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-4 gap-y-2">
      {steps.filter(s => s.enabled).map(s => (
        <div key={s.key} className="min-w-0">
          <div className="flex justify-between gap-2 text-xs text-gray-500">
            <span className="truncate">{stepLabel(s.key)}</span>
            <span className="font-medium text-gray-900 tabular-nums">{s.progress}%</span>
          </div>
          <div className="-mt-0.5"><ProgressBar pct={s.progress} size="sm" color={s.progress === 100 ? 'bg-green-600' : 'bg-slate-500'} /></div>
        </div>
      ))}
    </div>
  );
}

export function Modal({ label, header, footer, width = 'max-w-lg', onClose, children }: {
  label: string;
  header: ReactNode;
  footer: ReactNode;
  width?: string;
  onClose: () => void;
  children: ReactNode;
}) {
  const dialog = useRef<HTMLDivElement>(null);
  const closeRef = useRef(onClose);
  useEffect(() => { closeRef.current = onClose; });

  // Runs once per open: move focus in, keep Tab inside the dialog, and give
  // focus back to whatever opened it when it closes.
  useEffect(() => {
    const opener = document.activeElement as HTMLElement | null;
    dialog.current?.focus();

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') { closeRef.current(); return; }
      if (e.key !== 'Tab' || !dialog.current) return;
      const focusable = Array.from(dialog.current.querySelectorAll<HTMLElement>(
        'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
      )).filter(el => el.offsetParent !== null);
      if (!focusable.length) { e.preventDefault(); return; }
      const first = focusable[0], last = focusable[focusable.length - 1];
      const active = document.activeElement;
      if (e.shiftKey && (active === first || active === dialog.current)) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && active === last) { e.preventDefault(); first.focus(); }
    };
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('keydown', onKey);
      opener?.focus?.();
    };
  }, []);

  return (
    <div className="no-print fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4">
      <div ref={dialog} role="dialog" aria-modal="true" aria-label={label} tabIndex={-1} className={`bg-white rounded-2xl shadow-xl w-full ${width} max-h-[95vh] flex flex-col outline-none`}>
        <div className="flex items-start justify-between gap-3 p-5 border-b border-gray-100">
          <div className="min-w-0">{header}</div>
          <button onClick={onClose} aria-label="Close" className="p-1.5 hover:bg-gray-100 rounded-lg transition-colors flex-shrink-0"><X size={16} /></button>
        </div>
        <div className="flex-1 min-h-0 overflow-y-auto [scrollbar-width:thin]">{children}</div>
        <div className="flex items-center gap-2 p-4 border-t border-gray-100">{footer}</div>
      </div>
    </div>
  );
}

export function SyncBadge({ status }: { status: string }) {
  const map: Record<string, string> = {
    loading: 'bg-blue-50 text-blue-700 border-blue-200',
    syncing: 'bg-blue-50 text-blue-700 border-blue-200',
    ok:      'bg-green-50 text-green-700 border-green-200',
    error:   'bg-red-50 text-red-700 border-red-200',
    idle:    'bg-gray-50 text-gray-500 border-gray-200',
  };
  const label: Record<string, string> = {
    loading: 'Loading...', syncing: 'Saving...', ok: 'Synced ✓', error: 'Sync error', idle: 'Idle',
  };
  return (
    <span className={`text-xs px-2.5 py-1 rounded-full border ${map[status] ?? map.idle}`}>
      {label[status] ?? status}
    </span>
  );
}

export function Spinner() {
  return (
    <div className="flex items-center justify-center gap-3 py-16 text-gray-500">
      <div className="w-5 h-5 border-2 border-gray-200 border-t-gray-500 rounded-full animate-spin" />
      <span className="text-sm">Loading from Google Sheets...</span>
    </div>
  );
}
