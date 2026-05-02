// components/ui.tsx — Shared UI primitives

import React from 'react'

// ── Badge ────────────────────────────────────────────────────────────────────
export function Badge({ children, icon }: { children: React.ReactNode; icon?: React.ReactNode }) {
  return (
    <div
      style={{
        display: 'inline-flex', alignItems: 'center', gap: 6,
        padding: '5px 12px',
        background: 'white',
        border: '1px solid rgba(2,6,23,0.08)',
        borderRadius: 90,
        fontSize: 11, fontWeight: 500,
        color: '#37322F',
        boxShadow: '0 0 0 3px rgba(55,50,47,0.04)',
      }}
    >
      {icon && <span style={{ width: 14, height: 14, display: 'flex', alignItems: 'center' }}>{icon}</span>}
      {children}
    </div>
  )
}

// ── MetricCard ───────────────────────────────────────────────────────────────
export function MetricCard({
  label, value, sub, delta, highlight
}: {
  label: string
  value: string
  sub?: string
  delta?: string
  highlight?: 'green' | 'blue' | 'amber'
}) {
  const colors = { green: '#0F6E56', blue: '#185FA5', amber: '#92400E' }
  const bgs = { green: 'rgba(15,110,86,0.06)', blue: 'rgba(24,95,165,0.06)', amber: 'rgba(146,64,14,0.06)' }

  return (
    <div style={{
      background: highlight ? bgs[highlight] : 'white',
      border: `1px solid ${highlight ? colors[highlight] + '30' : 'rgba(55,50,47,0.12)'}`,
      borderRadius: 8, padding: '14px 16px',
    }}>
      <p style={{ fontSize: 11, fontWeight: 600, letterSpacing: '0.05em', textTransform: 'uppercase', color: 'rgba(55,50,47,0.45)', margin: '0 0 6px' }}>{label}</p>
      <p style={{ fontSize: 22, fontWeight: 500, color: highlight ? colors[highlight] : '#37322F', margin: 0, fontVariantNumeric: 'tabular-nums' }}>{value}</p>
      {(sub || delta) && (
        <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 4 }}>
          {delta && <span style={{ fontSize: 11, fontWeight: 600, color: delta.startsWith('+') ? '#0F6E56' : delta.startsWith('-') ? '#BE123C' : 'rgba(55,50,47,0.45)' }}>{delta}</span>}
          {sub && <span style={{ fontSize: 11, color: 'rgba(55,50,47,0.45)' }}>{sub}</span>}
        </div>
      )}
    </div>
  )
}

// ── Button ───────────────────────────────────────────────────────────────────
export function Button({
  children, onClick, variant = 'primary', size = 'md', type = 'button', disabled
}: {
  children: React.ReactNode
  onClick?: () => void
  variant?: 'primary' | 'secondary' | 'ghost'
  size?: 'sm' | 'md' | 'lg'
  type?: 'button' | 'submit'
  disabled?: boolean
}) {
  const base: React.CSSProperties = {
    display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: 6,
    fontFamily: 'inherit', fontWeight: 500, cursor: disabled ? 'not-allowed' : 'pointer',
    border: 'none', borderRadius: 99, transition: 'all 0.15s', opacity: disabled ? 0.5 : 1,
  }
  const sizes = { sm: '7px 14px', md: '10px 20px', lg: '12px 28px' }
  const fz = { sm: 12, md: 13, lg: 14 }

  const styles: Record<string, React.CSSProperties> = {
    primary: { ...base, padding: sizes[size], fontSize: fz[size], background: '#37322F', color: 'white', boxShadow: '0 0 0 2.5px rgba(255,255,255,0.08) inset, 0 1px 2px rgba(55,50,47,0.12)' },
    secondary: { ...base, padding: sizes[size], fontSize: fz[size], background: 'white', color: '#37322F', border: '1px solid rgba(55,50,47,0.20)' },
    ghost: { ...base, padding: sizes[size], fontSize: fz[size], background: 'transparent', color: 'rgba(55,50,47,0.70)' },
  }

  return (
    <button type={type} onClick={onClick} disabled={disabled} style={styles[variant]}>
      {children}
    </button>
  )
}

// ── Input ────────────────────────────────────────────────────────────────────
export function Input({
  label, helper, prefix, suffix, value, onChange, type = 'text', placeholder, min, max, step
}: {
  label?: string
  helper?: string
  prefix?: string
  suffix?: string
  value: string | number
  onChange: (v: string) => void
  type?: string
  placeholder?: string
  min?: number
  max?: number
  step?: number
}) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
      {label && <label style={{ fontSize: 12, fontWeight: 500, color: '#37322F' }}>{label}</label>}
      <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
        {prefix && (
          <span style={{ position: 'absolute', left: 12, fontSize: 14, fontWeight: 500, color: 'rgba(55,50,47,0.45)', pointerEvents: 'none' }}>{prefix}</span>
        )}
        <input
          type={type}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          min={min} max={max} step={step}
          style={{
            width: '100%',
            padding: `10px ${suffix ? '40px' : '14px'} 10px ${prefix ? '30px' : '14px'}`,
            background: 'white',
            border: '1px solid rgba(55,50,47,0.20)',
            borderRadius: 8,
            fontFamily: 'inherit',
            fontSize: 14,
            color: '#37322F',
            outline: 'none',
          }}
          onFocus={(e) => {
            e.target.style.borderColor = '#37322F'
            e.target.style.boxShadow = '0 0 0 3px rgba(55,50,47,0.08)'
          }}
          onBlur={(e) => {
            e.target.style.borderColor = 'rgba(55,50,47,0.20)'
            e.target.style.boxShadow = 'none'
          }}
        />
        {suffix && (
          <span style={{ position: 'absolute', right: 12, fontSize: 13, color: 'rgba(55,50,47,0.45)', pointerEvents: 'none' }}>{suffix}</span>
        )}
      </div>
      {helper && <span style={{ fontSize: 11, color: 'rgba(55,50,47,0.45)' }}>{helper}</span>}
    </div>
  )
}

// ── Slider ───────────────────────────────────────────────────────────────────
export function Slider({
  label, min, max, step = 1, value, onChange, displayValue, helper
}: {
  label: string
  min: number
  max: number
  step?: number
  value: number
  onChange: (v: number) => void
  displayValue?: string
  helper?: string
}) {
  const pct = ((value - min) / (max - min)) * 100
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <label style={{ fontSize: 12, fontWeight: 500, color: '#37322F' }}>{label}</label>
        <span style={{ fontSize: 13, fontWeight: 600, color: '#37322F', fontVariantNumeric: 'tabular-nums' }}>{displayValue ?? value}</span>
      </div>
      <div style={{ position: 'relative', height: 20, display: 'flex', alignItems: 'center' }}>
        <div style={{ position: 'absolute', left: 0, right: 0, height: 2, background: 'rgba(55,50,47,0.12)', borderRadius: 1 }} />
        <div style={{ position: 'absolute', left: 0, width: `${pct}%`, height: 2, background: '#37322F', borderRadius: 1 }} />
        <input
          type="range" min={min} max={max} step={step} value={value}
          onChange={(e) => onChange(Number(e.target.value))}
          style={{ position: 'absolute', width: '100%', opacity: 0, cursor: 'pointer', height: 20 }}
        />
        <div style={{ position: 'absolute', left: `${pct}%`, transform: 'translateX(-50%)', width: 14, height: 14, background: '#37322F', borderRadius: '50%', border: '2px solid white', boxShadow: '0 1px 3px rgba(55,50,47,0.3)', pointerEvents: 'none' }} />
      </div>
      {helper && <span style={{ fontSize: 11, color: 'rgba(55,50,47,0.45)' }}>{helper}</span>}
    </div>
  )
}

// ── SectionHeader ────────────────────────────────────────────────────────────
export function SectionHeader({ badge, title, description }: { badge?: string; title: string; description?: string }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12, textAlign: 'center', padding: '48px 24px' }}>
      {badge && <Badge>{badge}</Badge>}
      <h2 style={{ fontFamily: "'Inter', sans-serif", fontSize: 'clamp(28px, 4vw, 48px)', fontWeight: 600, color: '#49423D', letterSpacing: '-0.03em', lineHeight: 1.15 }}>{title}</h2>
      {description && <p style={{ fontSize: 16, color: '#605A57', maxWidth: 480, lineHeight: 1.6 }}>{description}</p>}
    </div>
  )
}

// ── Divider ──────────────────────────────────────────────────────────────────
export function Divider() {
  return <div style={{ width: '100%', height: 1, background: 'rgba(55,50,47,0.12)' }} />
}

// ── SideDeco ─────────────────────────────────────────────────────────────────
export function SideDeco({ side = 'left' }: { side?: 'left' | 'right' }) {
  return (
    <div style={{ width: 48, flexShrink: 0, alignSelf: 'stretch', position: 'relative', overflow: 'hidden' }}>
      <div style={{ position: 'absolute', left: -58, top: -120, width: 162, display: 'flex', flexDirection: 'column' }}>
        {Array.from({ length: 300 }).map((_, i) => (
          <div key={i} style={{ alignSelf: 'stretch', height: 16, transform: 'rotate(-45deg)', transformOrigin: 'top left', outline: '0.5px solid rgba(3,7,18,0.08)', outlineOffset: '-0.25px' }} />
        ))}
      </div>
    </div>
  )
}
