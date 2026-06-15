// pages/Projections.tsx
import { useState, useMemo } from 'react'
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, ReferenceLine
} from 'recharts'
import { MetricCard, Input, Slider, Badge } from '../components/ui'
import {
  generateProjection, fmtCurrency, fmtShort,
  DEFAULT_ANNUAL_RATE, monthsToTarget
} from '../lib/calculations'

const CustomTooltip = ({ active, payload, label }: any) => {
  if (!active || !payload?.length) return null
  return (
    <div style={{ background: 'white', border: '1px solid rgba(55,50,47,0.12)', borderRadius: 8, padding: '10px 14px', boxShadow: '0 4px 12px rgba(55,50,47,0.1)' }}>
      <p style={{ fontSize: 11, fontWeight: 600, color: 'rgba(55,50,47,0.45)', marginBottom: 6, textTransform: 'uppercase' }}>{label}</p>
      {payload.map((p: any) => (
        <p key={p.name} style={{ fontSize: 13, fontWeight: 500, color: p.color || '#37322F', margin: '2px 0' }}>
          {p.name}: {p.value >= 1000 ? `₦${fmtCurrency(p.value, 0)}` : `₦${fmtCurrency(p.value)}`}
        </p>
      ))}
    </div>
  )
}

export default function Projections() {
  const [principal, setPrincipal] = useState('2402417.87')
  const [rateStr, setRateStr] = useState((DEFAULT_ANNUAL_RATE * 100).toFixed(2))
  const [monthly, setMonthly] = useState(100000)
  const [firstMonth, setFirstMonth] = useState(700000)
  const [target, setTarget] = useState(2500)
  const [years, setYears] = useState(5)

  const p = parseFloat(principal.replace(/,/g, '')) || 0
  const r = parseFloat(rateStr) / 100 || DEFAULT_ANNUAL_RATE
  const n = years * 12

  // No deposits
  const baseProj = useMemo(() => generateProjection(p, r, [], n), [p, r, n])
  // First month + recurring
  const depositProj = useMemo(() => generateProjection(p, r,
    Array.from({ length: n }, (_, i) => ({ month: i, amount: i === 0 ? firstMonth : monthly }))
  , n), [p, r, n, firstMonth, monthly])

  const baseMths = monthsToTarget(p, r, 0, target)
  const depositMths = monthsToTarget(p, r, monthly, target, 600)
  const firstMths = monthsToTarget(p + firstMonth, r, monthly, target, 600)

  const chartData = baseProj.map((row, i) => {
    const dRow = depositProj[i]
    const mo = new Date()
    mo.setMonth(mo.getMonth() + i)
    return {
      name: mo.toLocaleDateString('en-NG', { month: 'short', year: '2-digit' }),
      baseDaily: Math.round(row.dailyInterest),
      depositDaily: Math.round(dRow?.dailyInterest ?? 0),
      basePrincipal: Math.round(row.principal / 1000),
      depositPrincipal: Math.round((dRow?.principal ?? 0) / 1000),
    }
  })

  const last = depositProj[depositProj.length - 1]

  return (
    <div style={{ paddingTop: 72, minHeight: '100vh' }}>
      <div style={{ maxWidth: 1060, margin: '0 auto', position: 'relative' }}>
        <div style={{ position: 'absolute', left: 0, top: 0, width: 1, height: '100%', background: 'rgba(55,50,47,0.12)', boxShadow: '1px 0 0 white', zIndex: 0 }} />
        <div style={{ position: 'absolute', right: 0, top: 0, width: 1, height: '100%', background: 'rgba(55,50,47,0.12)', boxShadow: '-1px 0 0 white', zIndex: 0 }} />

        {/* Header */}
        <div style={{ padding: '40px 32px 32px', borderBottom: '1px solid rgba(55,50,47,0.12)', position: 'relative', zIndex: 1 }}>
          <Badge>Long-term Projections</Badge>
          <h1 style={{ fontFamily: "'Instrument Serif', serif", fontSize: 'clamp(28px, 4vw, 48px)', color: '#37322F', marginTop: 12 }}>
            See the long game
          </h1>
          <p style={{ fontSize: 14, color: 'rgba(55,50,47,0.65)', marginTop: 6 }}>
            Project your wealth growth over years and find your path to passive income goals.
          </p>
        </div>

        {/* Controls row */}
        <div style={{ padding: '24px 32px', borderBottom: '1px solid rgba(55,50,47,0.12)', display: 'flex', gap: 20, flexWrap: 'wrap', position: 'relative', zIndex: 1 }}>
          <div style={{ minWidth: 200, flex: 1 }}>
            <Input label="Starting Principal" prefix="₦" value={principal} onChange={setPrincipal} />
          </div>
          <div style={{ minWidth: 140, flex: 0.6 }}>
            <Input label="Annual Rate" suffix="%" value={rateStr} onChange={setRateStr} type="number" step={0.01} />
          </div>
          <div style={{ minWidth: 180, flex: 0.8 }}>
            <Input label="First Month Deposit" prefix="₦" value={String(firstMonth)} onChange={v => setFirstMonth(Number(v))} type="number" />
          </div>
          <div style={{ minWidth: 180, flex: 0.8 }}>
            <Input label="Monthly Deposit (ongoing)" prefix="₦" value={String(monthly)} onChange={v => setMonthly(Number(v))} type="number" />
          </div>
          <div style={{ minWidth: 200, flex: 1 }}>
            <Slider label="Projection years" min={1} max={20} value={years} onChange={setYears} displayValue={`${years} years`} />
          </div>
          <div style={{ minWidth: 200, flex: 1 }}>
            <Slider label="Daily income target" min={500} max={50000} step={500} value={target} onChange={setTarget} displayValue={`₦${fmtCurrency(target, 0)}`} />
          </div>
        </div>

        {/* Metrics */}
        <div style={{ padding: '24px 32px', borderBottom: '1px solid rgba(55,50,47,0.12)', position: 'relative', zIndex: 1 }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: 10 }}>
            <MetricCard
              label="Final Principal"
              value={fmtShort(last?.principal ?? p)}
              delta={`+${fmtShort((last?.principal ?? p) - p)}`}
              highlight="blue"
            />
            <MetricCard
              label="Final Daily Earnings"
              value={`₦${fmtCurrency(last?.dailyInterest ?? 0)}`}
              delta={last && last.dailyInterest >= target ? '✓ target hit' : undefined}
              highlight={last && last.dailyInterest >= target ? 'green' : undefined}
            />
            <MetricCard
              label="Total Interest"
              value={fmtShort(last?.cumulativeInterest ?? 0)}
              sub={`over ${years} years`}
            />
            <MetricCard
              label="Without deposits"
              value={baseMths ? `${baseMths} months` : 'Never'}
              sub="to hit daily target"
            />
            <MetricCard
              label="With deposits"
              value={firstMths ? `${firstMths} months` : 'Not in period'}
              sub="to hit daily target"
              highlight={firstMths ? 'green' : undefined}
            />
            <MetricCard
              label="Months saved"
              value={baseMths && firstMths ? `${baseMths - firstMths} months` : '—'}
              sub="by depositing"
              highlight={baseMths && firstMths ? 'amber' : undefined}
            />
          </div>
        </div>

        {/* Daily earnings chart */}
        <div style={{ padding: '24px 32px', borderBottom: '1px solid rgba(55,50,47,0.12)', position: 'relative', zIndex: 1 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 16 }}>
            <div>
              <p style={{ fontSize: 14, fontWeight: 600, color: '#37322F', margin: 0 }}>Daily Earnings Over Time</p>
              <p style={{ fontSize: 12, color: 'rgba(55,50,47,0.45)', margin: '2px 0 0' }}>With vs without deposits</p>
            </div>
            <div style={{ display: 'flex', gap: 16, fontSize: 11 }}>
              <span style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
                <span style={{ width: 12, height: 2, background: 'rgba(55,50,47,0.3)', display: 'inline-block', borderTop: '2px dashed rgba(55,50,47,0.4)' }} />
                No deposits
              </span>
              <span style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
                <span style={{ width: 12, height: 2, background: '#0F6E56', display: 'inline-block' }} />
                With deposits
              </span>
            </div>
          </div>
          <div style={{ background: 'white', border: '1px solid rgba(55,50,47,0.12)', borderRadius: 10, padding: '16px 16px 8px' }}>
            <ResponsiveContainer width="100%" height={280}>
              <LineChart data={chartData} margin={{ top: 4, right: 8, bottom: 0, left: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(55,50,47,0.06)" />
                <XAxis dataKey="name" tick={{ fontSize: 10, fill: 'rgba(55,50,47,0.45)' }} axisLine={false} tickLine={false} interval={Math.floor(n / 8)} />
                <YAxis tick={{ fontSize: 10, fill: 'rgba(55,50,47,0.45)' }} axisLine={false} tickLine={false} tickFormatter={v => `₦${v >= 1000 ? (v/1000).toFixed(0)+'k' : v}`} />
                <Tooltip content={<CustomTooltip />} />
                <ReferenceLine y={target} stroke="rgba(15,110,86,0.4)" strokeDasharray="4 4" label={{ value: `Target ₦${fmtCurrency(target,0)}`, position: 'insideTopLeft', fontSize: 10, fill: '#0F6E56' }} />
                <Line dataKey="baseDaily" name="No deposits" stroke="rgba(55,50,47,0.3)" strokeWidth={1.5} strokeDasharray="5 3" dot={false} />
                <Line dataKey="depositDaily" name="With deposits" stroke="#0F6E56" strokeWidth={2} dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Principal growth chart */}
        <div style={{ padding: '24px 32px', position: 'relative', zIndex: 1 }}>
          <p style={{ fontSize: 14, fontWeight: 600, color: '#37322F', margin: '0 0 4px' }}>Principal Growth (₦000s)</p>
          <p style={{ fontSize: 12, color: 'rgba(55,50,47,0.45)', margin: '0 0 16px' }}>How your invested principal grows over time</p>
          <div style={{ background: 'white', border: '1px solid rgba(55,50,47,0.12)', borderRadius: 10, padding: '16px 16px 8px' }}>
            <ResponsiveContainer width="100%" height={200}>
              <LineChart data={chartData} margin={{ top: 4, right: 8, bottom: 0, left: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(55,50,47,0.06)" />
                <XAxis dataKey="name" tick={{ fontSize: 10, fill: 'rgba(55,50,47,0.45)' }} axisLine={false} tickLine={false} interval={Math.floor(n / 8)} />
                <YAxis tick={{ fontSize: 10, fill: 'rgba(55,50,47,0.45)' }} axisLine={false} tickLine={false} tickFormatter={v => `${v}k`} />
                <Tooltip content={<CustomTooltip />} />
                <Line dataKey="basePrincipal" name="No deposits" stroke="rgba(55,50,47,0.25)" strokeWidth={1.5} strokeDasharray="5 3" dot={false} />
                <Line dataKey="depositPrincipal" name="With deposits" stroke="#185FA5" strokeWidth={2} dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Yearly summary table */}
        <div style={{ padding: '0 32px 48px', position: 'relative', zIndex: 1 }}>
          <p style={{ fontSize: 14, fontWeight: 600, color: '#37322F', margin: '0 0 12px' }}>Yearly Summary</p>
          <div style={{ background: 'white', border: '1px solid rgba(55,50,47,0.12)', borderRadius: 10, overflow: 'hidden' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
              <thead>
                <tr style={{ borderBottom: '1px solid rgba(55,50,47,0.10)' }}>
                  {['Year', 'Principal (with deposits)', 'Daily Earnings', 'Annual Interest', 'Cumulative Interest', 'Deposit Year'].map(h => (
                    <th key={h} style={{ textAlign: 'left', padding: '10px 14px', fontSize: 11, fontWeight: 600, letterSpacing: '0.05em', textTransform: 'uppercase', color: 'rgba(55,50,47,0.45)', whiteSpace: 'nowrap' }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {Array.from({ length: years }, (_, yi) => {
                  const row = depositProj[(yi + 1) * 12 - 1] ?? depositProj[depositProj.length - 1]
                  const depThisYear = depositProj.slice(yi * 12, (yi + 1) * 12).reduce((s, r, i) => {
                    const m = yi * 12 + i
                    return s + (Array.from({ length: n }, (_, j) => ({ month: j, amount: j === 0 ? firstMonth : monthly })).find(d => d.month === m)?.amount ?? 0)
                  }, 0)
                  const isTargetYear = row && row.dailyInterest >= target
                  return (
                    <tr key={yi} style={{ borderBottom: '1px solid rgba(55,50,47,0.05)', background: isTargetYear ? 'rgba(15,110,86,0.04)' : undefined }}>
                      <td style={{ padding: '10px 14px', fontWeight: 600, color: '#37322F' }}>
                        Year {yi + 1}
                        {isTargetYear && <span style={{ marginLeft: 6, fontSize: 10, padding: '1px 5px', background: 'rgba(15,110,86,0.12)', color: '#0F6E56', borderRadius: 4 }}>★ target</span>}
                      </td>
                      <td style={{ padding: '10px 14px', fontVariantNumeric: 'tabular-nums' }}>₦{fmtCurrency(row?.principal ?? p, 0)}</td>
                      <td style={{ padding: '10px 14px', fontVariantNumeric: 'tabular-nums', color: isTargetYear ? '#0F6E56' : '#37322F', fontWeight: isTargetYear ? 600 : 400 }}>₦{fmtCurrency(row?.dailyInterest ?? 0)}</td>
                      <td style={{ padding: '10px 14px', fontVariantNumeric: 'tabular-nums', color: '#0F6E56' }}>₦{fmtCurrency((row?.monthlyInterest ?? 0) * 12, 0)}</td>
                      <td style={{ padding: '10px 14px', fontVariantNumeric: 'tabular-nums', color: 'rgba(55,50,47,0.70)' }}>₦{fmtCurrency(row?.cumulativeInterest ?? 0, 0)}</td>
                      <td style={{ padding: '10px 14px', fontVariantNumeric: 'tabular-nums', color: '#185FA5' }}>₦{fmtCurrency(depThisYear, 0)}</td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  )
}
