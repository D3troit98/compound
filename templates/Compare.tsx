// pages/Compare.tsx
import { useState, useMemo } from 'react'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts'
import { MetricCard, Input, Slider, Badge } from '../components/ui'
import {
  generateProjection, fmtCurrency, fmtShort,
  DEFAULT_ANNUAL_RATE, monthsToTarget, dailyInterest
} from '../lib/calculations'

const COLORS = ['#37322F', '#185FA5', '#0F6E56', '#92400E']

interface Scenario {
  id: number
  label: string
  firstDeposit: number
  monthlyDeposit: number
  color: string
}

const CustomTooltip = ({ active, payload, label }: any) => {
  if (!active || !payload?.length) return null
  return (
    <div style={{ background: 'white', border: '1px solid rgba(55,50,47,0.12)', borderRadius: 8, padding: '10px 14px', boxShadow: '0 4px 12px rgba(55,50,47,0.1)' }}>
      <p style={{ fontSize: 11, fontWeight: 600, color: 'rgba(55,50,47,0.45)', marginBottom: 6 }}>{label}</p>
      {payload.map((p: any) => (
        <p key={p.name} style={{ fontSize: 12, color: p.color, margin: '2px 0' }}>
          {p.name}: ₦{fmtCurrency(p.value, 0)}
        </p>
      ))}
    </div>
  )
}

export default function Compare() {
  const [principal, setPrincipal] = useState('2402417.87')
  const [rateStr, setRateStr] = useState((DEFAULT_ANNUAL_RATE * 100).toFixed(2))
  const [target, setTarget] = useState(2500)
  const [months, setMonths] = useState(24)
  const [scenarios, setScenarios] = useState<Scenario[]>([
    { id: 1, label: 'No deposits', firstDeposit: 0, monthlyDeposit: 0, color: COLORS[0] },
    { id: 2, label: '+₦700k then ₦100k/mo', firstDeposit: 700000, monthlyDeposit: 100000, color: COLORS[1] },
    { id: 3, label: '+₦700k then ₦220k/mo', firstDeposit: 700000, monthlyDeposit: 220000, color: COLORS[2] },
  ])

  const p = parseFloat(principal.replace(/,/g, '')) || 0
  const r = parseFloat(rateStr) / 100 || DEFAULT_ANNUAL_RATE

  const results = useMemo(() => scenarios.map(s => {
    const deposits = Array.from({ length: months }, (_, i) => ({
      month: i,
      amount: i === 0 ? s.firstDeposit : s.monthlyDeposit,
    }))
    const rows = generateProjection(p, r, deposits, months)
    const last = rows[rows.length - 1]
    const finalP = last.principal + last.monthlyInterest
    const totalDep = s.firstDeposit + s.monthlyDeposit * (months - 1)
    const mths = monthsToTarget(p, r, s.monthlyDeposit, target, 600)
    return {
      ...s,
      rows,
      finalPrincipal: finalP,
      finalDaily: dailyInterest(finalP, r),
      totalInterest: last.cumulativeInterest,
      totalDeposited: totalDep,
      monthsToTarget: mths,
      hitTarget: dailyInterest(finalP, r) >= target,
    }
  }), [scenarios, p, r, months, target])

  const chartData = Array.from({ length: months }, (_, i) => {
    const d: any = {
      name: (() => {
        const dt = new Date(); dt.setMonth(dt.getMonth() + i)
        return dt.toLocaleDateString('en-NG', { month: 'short', year: '2-digit' })
      })(),
    }
    results.forEach(s => {
      d[s.label] = Math.round(s.rows[i]?.dailyInterest ?? 0)
    })
    return d
  })

  const addScenario = () => {
    if (scenarios.length >= 4) return
    setScenarios(prev => [...prev, { id: Date.now(), label: `Scenario ${prev.length + 1}`, firstDeposit: 0, monthlyDeposit: 0, color: COLORS[prev.length] }])
  }
  const removeScenario = (id: number) => setScenarios(prev => prev.filter(s => s.id !== id))
  const updateScenario = (id: number, field: keyof Scenario, val: any) => {
    setScenarios(prev => prev.map(s => s.id === id ? { ...s, [field]: val } : s))
  }

  return (
    <div style={{ paddingTop: 72, minHeight: '100vh' }}>
      <div style={{ maxWidth: 1060, margin: '0 auto', position: 'relative' }}>
        <div style={{ position: 'absolute', left: 0, top: 0, width: 1, height: '100%', background: 'rgba(55,50,47,0.12)', boxShadow: '1px 0 0 white', zIndex: 0 }} />
        <div style={{ position: 'absolute', right: 0, top: 0, width: 1, height: '100%', background: 'rgba(55,50,47,0.12)', boxShadow: '-1px 0 0 white', zIndex: 0 }} />

        {/* Header */}
        <div style={{ padding: '40px 32px 32px', borderBottom: '1px solid rgba(55,50,47,0.12)', position: 'relative', zIndex: 1 }}>
          <Badge>Scenario Comparison</Badge>
          <h1 style={{ fontFamily: "'Instrument Serif', serif", fontSize: 'clamp(28px, 4vw, 48px)', color: '#37322F', marginTop: 12 }}>
            Compare strategies
          </h1>
          <p style={{ fontSize: 14, color: 'rgba(55,50,47,0.65)', marginTop: 6 }}>
            Run up to 4 scenarios side-by-side to find your optimal deposit strategy.
          </p>
        </div>

        {/* Global controls */}
        <div style={{ padding: '20px 32px', borderBottom: '1px solid rgba(55,50,47,0.12)', display: 'flex', gap: 16, flexWrap: 'wrap', position: 'relative', zIndex: 1 }}>
          <div style={{ flex: 1, minWidth: 200 }}>
            <Input label="Principal" prefix="₦" value={principal} onChange={setPrincipal} />
          </div>
          <div style={{ flex: 0.5, minWidth: 130 }}>
            <Input label="Annual Rate" suffix="%" value={rateStr} onChange={setRateStr} type="number" step={0.01} />
          </div>
          <div style={{ flex: 0.8, minWidth: 180 }}>
            <Slider label="Daily target" min={500} max={20000} step={500} value={target} onChange={setTarget} displayValue={`₦${fmtCurrency(target, 0)}`} />
          </div>
          <div style={{ flex: 0.8, minWidth: 160 }}>
            <Slider label="Months to compare" min={6} max={60} step={6} value={months} onChange={setMonths} displayValue={`${months} months`} />
          </div>
        </div>

        {/* Scenario builders */}
        <div style={{ padding: '20px 32px', borderBottom: '1px solid rgba(55,50,47,0.12)', position: 'relative', zIndex: 1 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
            <p style={{ fontSize: 11, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.06em', color: 'rgba(55,50,47,0.45)', margin: 0 }}>Scenarios</p>
            {scenarios.length < 4 && (
              <button onClick={addScenario} style={{ fontSize: 12, fontWeight: 500, color: '#37322F', background: 'rgba(55,50,47,0.06)', border: 'none', borderRadius: 6, padding: '5px 12px', cursor: 'pointer' }}>
                + Add scenario
              </button>
            )}
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', gap: 12 }}>
            {scenarios.map(s => (
              <div key={s.id} style={{ background: 'white', border: `1px solid ${s.color}30`, borderLeft: `3px solid ${s.color}`, borderRadius: 8, padding: 14 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 12 }}>
                  <input
                    value={s.label}
                    onChange={e => updateScenario(s.id, 'label', e.target.value)}
                    style={{ fontSize: 13, fontWeight: 600, color: '#37322F', border: 'none', outline: 'none', background: 'transparent', flex: 1, fontFamily: 'inherit' }}
                  />
                  {scenarios.length > 1 && (
                    <button onClick={() => removeScenario(s.id)} style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: 16, color: 'rgba(55,50,47,0.3)', padding: 0 }}>×</button>
                  )}
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                  <div>
                    <label style={{ fontSize: 11, fontWeight: 500, color: 'rgba(55,50,47,0.55)', display: 'block', marginBottom: 3 }}>First month deposit (₦)</label>
                    <input
                      type="number"
                      value={s.firstDeposit}
                      onChange={e => updateScenario(s.id, 'firstDeposit', Number(e.target.value))}
                      style={{ width: '100%', padding: '7px 10px', border: '1px solid rgba(55,50,47,0.15)', borderRadius: 6, fontSize: 12, fontFamily: 'inherit', background: 'white', outline: 'none' }}
                    />
                  </div>
                  <div>
                    <label style={{ fontSize: 11, fontWeight: 500, color: 'rgba(55,50,47,0.55)', display: 'block', marginBottom: 3 }}>Recurring monthly deposit (₦)</label>
                    <input
                      type="number"
                      value={s.monthlyDeposit}
                      onChange={e => updateScenario(s.id, 'monthlyDeposit', Number(e.target.value))}
                      style={{ width: '100%', padding: '7px 10px', border: '1px solid rgba(55,50,47,0.15)', borderRadius: 6, fontSize: 12, fontFamily: 'inherit', background: 'white', outline: 'none' }}
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Results cards */}
        <div style={{ padding: '24px 32px', borderBottom: '1px solid rgba(55,50,47,0.12)', position: 'relative', zIndex: 1 }}>
          <p style={{ fontSize: 11, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.06em', color: 'rgba(55,50,47,0.45)', margin: '0 0 14px' }}>Results after {months} months</p>
          <div style={{ display: 'grid', gridTemplateColumns: `repeat(${scenarios.length}, 1fr)`, gap: 12 }}>
            {results.map(res => (
              <div key={res.id} style={{ background: 'white', border: `1px solid ${res.color}25`, borderTop: `3px solid ${res.color}`, borderRadius: 8, padding: 16 }}>
                <p style={{ fontSize: 12, fontWeight: 700, color: res.color, margin: '0 0 14px', letterSpacing: '-0.01em' }}>{res.label}</p>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                  {[
                    { l: 'Final Principal', v: fmtShort(res.finalPrincipal) },
                    { l: 'Daily Earnings', v: `₦${fmtCurrency(res.finalDaily)}` },
                    { l: 'Total Interest', v: fmtShort(res.totalInterest) },
                    { l: 'Total Deposited', v: fmtShort(res.totalDeposited) },
                    { l: 'Months to target', v: res.monthsToTarget ? `${res.monthsToTarget} mo` : 'Never' },
                  ].map(({ l, v }) => (
                    <div key={l} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span style={{ fontSize: 11, color: 'rgba(55,50,47,0.50)' }}>{l}</span>
                      <span style={{ fontSize: 13, fontWeight: 600, color: l === 'Daily Earnings' && res.hitTarget ? '#0F6E56' : '#37322F', fontVariantNumeric: 'tabular-nums' }}>{v}</span>
                    </div>
                  ))}
                </div>
                {res.hitTarget && (
                  <div style={{ marginTop: 12, padding: '6px 10px', background: 'rgba(15,110,86,0.08)', borderRadius: 6, fontSize: 11, color: '#0F6E56', fontWeight: 600, textAlign: 'center' }}>
                    ★ Hits ₦{fmtCurrency(target, 0)}/day target
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Chart */}
        <div style={{ padding: '24px 32px', position: 'relative', zIndex: 1 }}>
          <p style={{ fontSize: 14, fontWeight: 600, color: '#37322F', margin: '0 0 4px' }}>Daily Earnings Comparison</p>
          <p style={{ fontSize: 12, color: 'rgba(55,50,47,0.45)', margin: '0 0 16px' }}>₦ earned per day, month by month</p>
          <div style={{ background: 'white', border: '1px solid rgba(55,50,47,0.12)', borderRadius: 10, padding: '16px 16px 8px' }}>
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={chartData} margin={{ top: 4, right: 8, bottom: 0, left: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(55,50,47,0.06)" />
                <XAxis dataKey="name" tick={{ fontSize: 10, fill: 'rgba(55,50,47,0.45)' }} axisLine={false} tickLine={false} interval={Math.floor(months / 8)} />
                <YAxis tick={{ fontSize: 10, fill: 'rgba(55,50,47,0.45)' }} axisLine={false} tickLine={false} tickFormatter={v => `₦${v}`} />
                <Tooltip content={<CustomTooltip />} />
                <Legend wrapperStyle={{ fontSize: 11, paddingTop: 8 }} />
                {scenarios.map(s => (
                  <Bar key={s.id} dataKey={s.label} fill={s.color} opacity={0.85} radius={[2,2,0,0]} />
                ))}
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Summary table */}
          <div style={{ marginTop: 20, background: 'white', border: '1px solid rgba(55,50,47,0.12)', borderRadius: 10, overflow: 'hidden' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
              <thead>
                <tr style={{ borderBottom: '1px solid rgba(55,50,47,0.10)' }}>
                  <th style={{ textAlign: 'left', padding: '10px 14px', fontSize: 11, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em', color: 'rgba(55,50,47,0.45)' }}>Scenario</th>
                  <th style={{ textAlign: 'right', padding: '10px 14px', fontSize: 11, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em', color: 'rgba(55,50,47,0.45)' }}>Deposited</th>
                  <th style={{ textAlign: 'right', padding: '10px 14px', fontSize: 11, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em', color: 'rgba(55,50,47,0.45)' }}>Interest Earned</th>
                  <th style={{ textAlign: 'right', padding: '10px 14px', fontSize: 11, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em', color: 'rgba(55,50,47,0.45)' }}>Final Daily</th>
                  <th style={{ textAlign: 'right', padding: '10px 14px', fontSize: 11, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em', color: 'rgba(55,50,47,0.45)' }}>ROI</th>
                </tr>
              </thead>
              <tbody>
                {results.map(res => (
                  <tr key={res.id} style={{ borderBottom: '1px solid rgba(55,50,47,0.05)' }}>
                    <td style={{ padding: '10px 14px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <div style={{ width: 8, height: 8, borderRadius: 2, background: res.color, flexShrink: 0 }} />
                        <span style={{ fontWeight: 500 }}>{res.label}</span>
                      </div>
                    </td>
                    <td style={{ padding: '10px 14px', textAlign: 'right', fontVariantNumeric: 'tabular-nums' }}>₦{fmtCurrency(res.totalDeposited, 0)}</td>
                    <td style={{ padding: '10px 14px', textAlign: 'right', fontVariantNumeric: 'tabular-nums', color: '#0F6E56', fontWeight: 500 }}>₦{fmtCurrency(res.totalInterest, 0)}</td>
                    <td style={{ padding: '10px 14px', textAlign: 'right', fontVariantNumeric: 'tabular-nums', color: res.hitTarget ? '#0F6E56' : '#37322F', fontWeight: res.hitTarget ? 600 : 400 }}>₦{fmtCurrency(res.finalDaily)}</td>
                    <td style={{ padding: '10px 14px', textAlign: 'right', fontVariantNumeric: 'tabular-nums', fontWeight: 500 }}>
                      {res.totalDeposited > 0 ? `${((res.totalInterest / res.totalDeposited) * 100).toFixed(0)}%` : '—'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  )
}
