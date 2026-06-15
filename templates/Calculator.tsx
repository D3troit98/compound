// pages/Calculator.tsx
import { useState, useMemo } from 'react'
import {
  BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, ComposedChart, Area
} from 'recharts'
import { Plus, Trash2, Download, RefreshCw } from 'lucide-react'
import { MetricCard, Input, Slider, Button, Badge, SideDeco } from '../components/ui'
import {
  dailyInterest, monthlyInterest, generateProjection,
  fmtCurrency, fmtShort, DEFAULT_ANNUAL_RATE, requiredMonthlyDeposit,
  monthsToTarget
} from '../lib/calculations'

interface DepositRow {
  id: number
  month: number // 0-indexed offset from now
  label: string
  amount: number
}

const MONTHS = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec']
const now = new Date()

function monthLabel(offset: number) {
  const d = new Date(now.getFullYear(), now.getMonth() + offset, 1)
  return `${MONTHS[d.getMonth()]} ${d.getFullYear()}`
}

const CustomTooltip = ({ active, payload, label }: any) => {
  if (!active || !payload?.length) return null
  return (
    <div style={{ background: 'white', border: '1px solid rgba(55,50,47,0.12)', borderRadius: 8, padding: '10px 14px', boxShadow: '0 4px 12px rgba(55,50,47,0.1)' }}>
      <p style={{ fontSize: 11, fontWeight: 600, color: 'rgba(55,50,47,0.45)', marginBottom: 6, textTransform: 'uppercase', letterSpacing: '0.05em' }}>{label}</p>
      {payload.map((p: any) => (
        <p key={p.name} style={{ fontSize: 13, fontWeight: 500, color: p.color || '#37322F', margin: '2px 0' }}>
          {p.name}: ₦{fmtCurrency(p.value)}
        </p>
      ))}
    </div>
  )
}

export default function Calculator() {
  const [principal, setPrincipal] = useState('2402417.87')
  const [annualRate, setAnnualRate] = useState((DEFAULT_ANNUAL_RATE * 100).toFixed(2))
  const [targetDaily, setTargetDaily] = useState(2500)
  const [projMonths, setProjMonths] = useState(12)
  const [deposits, setDeposits] = useState<DepositRow[]>([
    { id: 1, month: 1, label: monthLabel(1), amount: 700000 },
    { id: 2, month: 2, label: monthLabel(2), amount: 100000 },
    { id: 3, month: 3, label: monthLabel(3), amount: 100000 },
  ])
  const [tablePage, setTablePage] = useState(0)
  const ROWS_PER_PAGE = 24

  const p = parseFloat(principal.replace(/,/g, '')) || 0
  const r = parseFloat(annualRate) / 100 || DEFAULT_ANNUAL_RATE

  const daily = dailyInterest(p, r)
  const monthly = monthlyInterest(p, r)
  const yearly = p * r

  // Required deposit to hit target in projMonths
  const reqDeposit = requiredMonthlyDeposit(p, r, targetDaily, projMonths)
  const mthsToHit = monthsToTarget(p, r, reqDeposit, targetDaily)

  // Build deposit map
  const depositMap = useMemo(() => {
    const map: { month: number; amount: number }[] = []
    deposits.forEach(d => {
      const ex = map.find(m => m.month === d.month)
      if (ex) ex.amount += d.amount
      else map.push({ month: d.month, amount: d.amount })
    })
    return map
  }, [deposits])

  // Projection rows
  const projection = useMemo(
    () => generateProjection(p, r, depositMap, projMonths),
    [p, r, depositMap, projMonths]
  )

  // Chart data
  const chartData = projection.map(row => ({
    name: row.label.split(' ')[0].slice(0, 3) + ' ' + row.label.split(' ')[1].slice(2),
    principal: Math.round(row.principal / 1000),
    daily: Math.round(row.dailyInterest),
    monthly: Math.round(row.monthlyInterest),
    cumulative: Math.round(row.cumulativeInterest),
  }))

  const addDeposit = () => {
    setDeposits(prev => [...prev, { id: Date.now(), month: prev.length + 1, label: monthLabel(prev.length + 1), amount: 100000 }])
  }
  const removeDeposit = (id: number) => setDeposits(prev => prev.filter(d => d.id !== id))
  const updateDeposit = (id: number, field: 'month' | 'amount', val: number) => {
    setDeposits(prev => prev.map(d => d.id === id ? { ...d, [field]: val, label: field === 'month' ? monthLabel(val) : d.label } : d))
  }

  const totalDeposits = deposits.reduce((s, d) => s + d.amount, 0)
  const lastRow = projection[projection.length - 1]
  const finalPrincipal = lastRow ? lastRow.principal + lastRow.monthlyInterest : p
  const finalDaily = dailyInterest(finalPrincipal, r)

  // Paginated table
  const pagedRows = projection.slice(tablePage * ROWS_PER_PAGE, (tablePage + 1) * ROWS_PER_PAGE)
  const totalPages = Math.ceil(projection.length / ROWS_PER_PAGE)

  return (
    <div style={{ paddingTop: 72, minHeight: '100vh' }}>
      <div style={{ maxWidth: 1060, margin: '0 auto', position: 'relative' }}>
        <div style={{ position: 'absolute', left: 0, top: 0, width: 1, height: '100%', background: 'rgba(55,50,47,0.12)', boxShadow: '1px 0 0 white', zIndex: 0 }} />
        <div style={{ position: 'absolute', right: 0, top: 0, width: 1, height: '100%', background: 'rgba(55,50,47,0.12)', boxShadow: '-1px 0 0 white', zIndex: 0 }} />

        {/* Page header */}
        <div style={{ padding: '40px 32px 32px', borderBottom: '1px solid rgba(55,50,47,0.12)', position: 'relative', zIndex: 1 }}>
          <Badge>Interest Calculator</Badge>
          <h1 style={{ fontFamily: "'Instrument Serif', serif", fontSize: 'clamp(28px, 4vw, 48px)', color: '#37322F', marginTop: 12, letterSpacing: '-0.01em' }}>
            Calculate your earnings
          </h1>
          <p style={{ fontSize: 14, color: 'rgba(55,50,47,0.65)', marginTop: 6 }}>
            Enter your investment details and model growth with custom deposit schedules.
          </p>
        </div>

        {/* Main layout: inputs + results */}
        <div style={{ display: 'flex', gap: 0, borderBottom: '1px solid rgba(55,50,47,0.12)', position: 'relative', zIndex: 1 }}>
          {/* Left: inputs */}
          <div style={{ width: 320, flexShrink: 0, borderRight: '1px solid rgba(55,50,47,0.12)', padding: 24, display: 'flex', flexDirection: 'column', gap: 24 }}>
            <div>
              <p style={{ fontSize: 11, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.06em', color: 'rgba(55,50,47,0.45)', marginBottom: 14 }}>Investment Details</p>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                <Input
                  label="Current Principal"
                  prefix="₦"
                  value={principal}
                  onChange={setPrincipal}
                  type="text"
                  placeholder="2,402,417.87"
                  helper="Your current invested balance"
                />
                <Input
                  label="Annual Interest Rate"
                  suffix="%"
                  value={annualRate}
                  onChange={setAnnualRate}
                  type="number"
                  step={0.01}
                  placeholder="15.68"
                  helper="Your investment's annual rate"
                />
              </div>
            </div>

            <div style={{ height: 1, background: 'rgba(55,50,47,0.08)' }} />

            {/* Deposit schedule */}
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
                <p style={{ fontSize: 11, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.06em', color: 'rgba(55,50,47,0.45)', margin: 0 }}>Deposit Schedule</p>
                <button onClick={addDeposit} style={{ display: 'flex', alignItems: 'center', gap: 4, background: 'none', border: 'none', cursor: 'pointer', fontSize: 12, fontWeight: 500, color: '#37322F', padding: '4px 8px', borderRadius: 6, background: 'rgba(55,50,47,0.06)' }}>
                  <Plus size={12} /> Add
                </button>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {deposits.map(dep => (
                  <div key={dep.id} style={{ display: 'flex', gap: 8, alignItems: 'flex-end' }}>
                    <div style={{ flex: 1 }}>
                      <label style={{ fontSize: 11, fontWeight: 500, color: 'rgba(55,50,47,0.55)', display: 'block', marginBottom: 3 }}>Month</label>
                      <select
                        value={dep.month}
                        onChange={e => updateDeposit(dep.id, 'month', Number(e.target.value))}
                        style={{ width: '100%', padding: '8px 10px', border: '1px solid rgba(55,50,47,0.20)', borderRadius: 6, fontSize: 12, fontFamily: 'inherit', background: 'white', color: '#37322F', outline: 'none' }}
                      >
                        {Array.from({ length: 24 }, (_, i) => i + 1).map(m => (
                          <option key={m} value={m}>{monthLabel(m)}</option>
                        ))}
                      </select>
                    </div>
                    <div style={{ flex: 1.2 }}>
                      <label style={{ fontSize: 11, fontWeight: 500, color: 'rgba(55,50,47,0.55)', display: 'block', marginBottom: 3 }}>Amount (₦)</label>
                      <input
                        type="number"
                        value={dep.amount}
                        onChange={e => updateDeposit(dep.id, 'amount', Number(e.target.value))}
                        style={{ width: '100%', padding: '8px 10px', border: '1px solid rgba(55,50,47,0.20)', borderRadius: 6, fontSize: 12, fontFamily: 'inherit', background: 'white', color: '#37322F', outline: 'none' }}
                      />
                    </div>
                    <button onClick={() => removeDeposit(dep.id)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'rgba(55,50,47,0.35)', padding: '8px 4px', flexShrink: 0 }}>
                      <Trash2 size={13} />
                    </button>
                  </div>
                ))}
                {deposits.length === 0 && (
                  <p style={{ fontSize: 12, color: 'rgba(55,50,47,0.40)', textAlign: 'center', padding: '12px 0' }}>No deposits scheduled</p>
                )}
              </div>
              <div style={{ marginTop: 10, padding: '8px 10px', background: 'rgba(55,50,47,0.04)', borderRadius: 6, display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ fontSize: 12, color: 'rgba(55,50,47,0.55)' }}>Total deposits</span>
                <span style={{ fontSize: 12, fontWeight: 600, color: '#37322F' }}>₦{fmtCurrency(totalDeposits, 0)}</span>
              </div>
            </div>

            <div style={{ height: 1, background: 'rgba(55,50,47,0.08)' }} />

            {/* Target planner */}
            <div>
              <p style={{ fontSize: 11, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.06em', color: 'rgba(55,50,47,0.45)', marginBottom: 14 }}>Target Planner</p>
              <Slider
                label="Daily income target"
                min={500} max={20000} step={500}
                value={targetDaily}
                onChange={setTargetDaily}
                displayValue={`₦${fmtCurrency(targetDaily, 0)}`}
                helper="How much you want to earn per day"
              />
              <div style={{ marginTop: 12, padding: '10px 12px', background: 'rgba(15,110,86,0.06)', border: '1px solid rgba(15,110,86,0.15)', borderRadius: 8 }}>
                <p style={{ fontSize: 11, color: '#0F6E56', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em', margin: '0 0 4px' }}>Required principal</p>
                <p style={{ fontSize: 16, fontWeight: 600, color: '#0F6E56', margin: '0 0 4px', fontVariantNumeric: 'tabular-nums' }}>₦{fmtShort((targetDaily * 365) / r).replace('₦', '')}</p>
                {reqDeposit > 0 && (
                  <p style={{ fontSize: 11, color: 'rgba(15,110,86,0.80)', margin: 0 }}>
                    Or deposit ₦{fmtCurrency(reqDeposit, 0)}/mo for {projMonths} months
                  </p>
                )}
              </div>
            </div>

            <div style={{ height: 1, background: 'rgba(55,50,47,0.08)' }} />

            <Slider
              label="Projection period"
              min={3} max={60} step={3}
              value={projMonths}
              onChange={setProjMonths}
              displayValue={`${projMonths} months`}
              helper={`Showing ${projMonths >= 12 ? `${(projMonths/12).toFixed(1)}yr` : `${projMonths}mo`} of growth`}
            />
          </div>

          {/* Right: live results */}
          <div style={{ flex: 1, padding: 24, display: 'flex', flexDirection: 'column', gap: 20 }}>
            {/* Current earnings metrics */}
            <div>
              <p style={{ fontSize: 11, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.06em', color: 'rgba(55,50,47,0.45)', marginBottom: 12 }}>Current Earnings (Today)</p>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: 10 }}>
                <MetricCard label="Daily" value={`₦${fmtCurrency(daily)}`} sub="interest/day" />
                <MetricCard label="Monthly" value={`₦${fmtCurrency(monthly, 0)}`} sub="interest/month" />
                <MetricCard label="Yearly" value={`₦${fmtShort(yearly)}`} sub="interest/year" />
                <MetricCard label="Rate" value={`${(r * 100).toFixed(2)}%`} sub="annual rate" />
              </div>
            </div>

            {/* After deposits metrics */}
            <div>
              <p style={{ fontSize: 11, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.06em', color: 'rgba(55,50,47,0.45)', marginBottom: 12 }}>After {projMonths} Months</p>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: 10 }}>
                <MetricCard
                  label="Final Principal"
                  value={fmtShort(finalPrincipal)}
                  delta={`+${fmtShort(finalPrincipal - p)}`}
                  highlight="blue"
                />
                <MetricCard
                  label="Daily Earnings"
                  value={`₦${fmtCurrency(finalDaily)}`}
                  delta={`+₦${fmtCurrency(finalDaily - daily)}`}
                  highlight="green"
                />
                <MetricCard
                  label="Total Interest"
                  value={fmtShort(lastRow?.cumulativeInterest ?? 0)}
                  sub="earned over period"
                />
                <MetricCard
                  label="Total Deposited"
                  value={fmtShort(totalDeposits)}
                  sub="your contributions"
                />
              </div>
            </div>

            {/* Chart: Principal Growth */}
            <div style={{ background: 'white', border: '1px solid rgba(55,50,47,0.12)', borderRadius: 10, padding: '16px 16px 8px', flex: 1, minHeight: 240 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
                <div>
                  <p style={{ fontSize: 12, fontWeight: 600, color: '#37322F', margin: 0 }}>Principal Growth</p>
                  <p style={{ fontSize: 11, color: 'rgba(55,50,47,0.45)', margin: 0 }}>Monthly principal (₦000s)</p>
                </div>
                <div style={{ display: 'flex', gap: 12, fontSize: 11, color: 'rgba(55,50,47,0.55)' }}>
                  <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}><span style={{ width: 8, height: 8, borderRadius: 2, background: '#B5D4F4', display: 'inline-block' }} />Principal</span>
                  <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}><span style={{ width: 8, height: 2, background: '#0F6E56', display: 'inline-block' }} />Daily</span>
                </div>
              </div>
              <ResponsiveContainer width="100%" height={180}>
                <ComposedChart data={chartData} margin={{ top: 0, right: 0, bottom: 0, left: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(55,50,47,0.06)" />
                  <XAxis dataKey="name" tick={{ fontSize: 10, fill: 'rgba(55,50,47,0.45)' }} axisLine={false} tickLine={false} interval="preserveStartEnd" />
                  <YAxis yAxisId="principal" orientation="left" tick={{ fontSize: 10, fill: 'rgba(55,50,47,0.45)' }} axisLine={false} tickLine={false} tickFormatter={v => `${v}k`} />
                  <YAxis yAxisId="daily" orientation="right" tick={{ fontSize: 10, fill: 'rgba(55,50,47,0.45)' }} axisLine={false} tickLine={false} tickFormatter={v => `₦${v}`} />
                  <Tooltip content={<CustomTooltip />} />
                  <Bar yAxisId="principal" dataKey="principal" name="Principal (₦k)" fill="#B5D4F4" radius={[2,2,0,0]} />
                  <Line yAxisId="daily" dataKey="daily" name="Daily interest (₦)" stroke="#0F6E56" strokeWidth={2} dot={false} strokeDasharray="4 2" />
                </ComposedChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* Cumulative interest chart */}
        <div style={{ padding: 24, borderBottom: '1px solid rgba(55,50,47,0.12)', position: 'relative', zIndex: 1 }}>
          <p style={{ fontSize: 12, fontWeight: 600, color: '#37322F', margin: '0 0 4px' }}>Cumulative Interest Earned</p>
          <p style={{ fontSize: 11, color: 'rgba(55,50,47,0.45)', margin: '0 0 16px' }}>Total interest accumulated month by month</p>
          <div style={{ background: 'white', border: '1px solid rgba(55,50,47,0.12)', borderRadius: 10, padding: '16px 16px 8px' }}>
            <ResponsiveContainer width="100%" height={160}>
              <BarChart data={chartData} margin={{ top: 0, right: 0, bottom: 0, left: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(55,50,47,0.06)" />
                <XAxis dataKey="name" tick={{ fontSize: 10, fill: 'rgba(55,50,47,0.45)' }} axisLine={false} tickLine={false} interval="preserveStartEnd" />
                <YAxis tick={{ fontSize: 10, fill: 'rgba(55,50,47,0.45)' }} axisLine={false} tickLine={false} tickFormatter={v => fmtShort(v * 1000).replace('₦','') + 'k'} />
                <Tooltip content={<CustomTooltip />} />
                <Bar dataKey="monthly" name="Monthly interest (₦)" fill="#37322F" opacity={0.8} radius={[2,2,0,0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Projection Table */}
        <div style={{ padding: 24, position: 'relative', zIndex: 1 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
            <div>
              <p style={{ fontSize: 12, fontWeight: 600, color: '#37322F', margin: 0 }}>Monthly Projection Table</p>
              <p style={{ fontSize: 11, color: 'rgba(55,50,47,0.45)', margin: 0 }}>Showing {projection.length} months</p>
            </div>
          </div>

          <div style={{ background: 'white', border: '1px solid rgba(55,50,47,0.12)', borderRadius: 10, overflow: 'hidden' }}>
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
                <thead>
                  <tr style={{ borderBottom: '1px solid rgba(55,50,47,0.10)' }}>
                    {['Month', 'Opening Principal', 'Deposit', 'Interest Earned', 'Closing Principal', 'Daily Rate', 'Cumulative'].map(h => (
                      <th key={h} style={{ textAlign: 'left', padding: '10px 14px', fontSize: 11, fontWeight: 600, letterSpacing: '0.05em', textTransform: 'uppercase', color: 'rgba(55,50,47,0.45)', whiteSpace: 'nowrap' }}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {pagedRows.map((row, i) => {
                    const hasDeposit = depositMap.find(d => d.month === projection.indexOf(row))?.amount
                    const isTarget = row.dailyInterest >= targetDaily
                    return (
                      <tr key={row.month} style={{ borderBottom: '1px solid rgba(55,50,47,0.05)', background: hasDeposit ? 'rgba(24,95,165,0.03)' : isTarget ? 'rgba(15,110,86,0.04)' : undefined }}>
                        <td style={{ padding: '9px 14px', fontWeight: 500, color: '#37322F', whiteSpace: 'nowrap' }}>
                          {row.label}
                          {hasDeposit ? <span style={{ marginLeft: 6, fontSize: 10, padding: '1px 5px', background: 'rgba(24,95,165,0.12)', color: '#185FA5', borderRadius: 4 }}>+deposit</span> : null}
                          {isTarget ? <span style={{ marginLeft: 6, fontSize: 10, padding: '1px 5px', background: 'rgba(15,110,86,0.12)', color: '#0F6E56', borderRadius: 4 }}>★ target</span> : null}
                        </td>
                        <td style={{ padding: '9px 14px', fontVariantNumeric: 'tabular-nums' }}>₦{fmtCurrency(row.principal, 0)}</td>
                        <td style={{ padding: '9px 14px', fontVariantNumeric: 'tabular-nums', color: hasDeposit ? '#185FA5' : 'rgba(55,50,47,0.35)', fontWeight: hasDeposit ? 500 : 400 }}>
                          {hasDeposit ? `+₦${fmtCurrency(hasDeposit, 0)}` : '—'}
                        </td>
                        <td style={{ padding: '9px 14px', fontVariantNumeric: 'tabular-nums', color: '#0F6E56', fontWeight: 500 }}>₦{fmtCurrency(row.monthlyInterest, 0)}</td>
                        <td style={{ padding: '9px 14px', fontVariantNumeric: 'tabular-nums', fontWeight: 500 }}>₦{fmtCurrency(row.principal + row.monthlyInterest, 0)}</td>
                        <td style={{ padding: '9px 14px', fontVariantNumeric: 'tabular-nums', color: isTarget ? '#0F6E56' : '#37322F' }}>₦{fmtCurrency(row.dailyInterest)}</td>
                        <td style={{ padding: '9px 14px', fontVariantNumeric: 'tabular-nums', color: 'rgba(55,50,47,0.70)' }}>₦{fmtCurrency(row.cumulativeInterest, 0)}</td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
              <div style={{ padding: '12px 16px', borderTop: '1px solid rgba(55,50,47,0.08)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: 12, color: 'rgba(55,50,47,0.45)' }}>
                  Showing {tablePage * ROWS_PER_PAGE + 1}–{Math.min((tablePage + 1) * ROWS_PER_PAGE, projection.length)} of {projection.length}
                </span>
                <div style={{ display: 'flex', gap: 6 }}>
                  <button
                    onClick={() => setTablePage(p => Math.max(0, p - 1))}
                    disabled={tablePage === 0}
                    style={{ padding: '5px 12px', background: 'white', border: '1px solid rgba(55,50,47,0.15)', borderRadius: 6, fontSize: 12, cursor: tablePage === 0 ? 'default' : 'pointer', opacity: tablePage === 0 ? 0.4 : 1 }}
                  >Previous</button>
                  {Array.from({ length: totalPages }, (_, i) => (
                    <button
                      key={i}
                      onClick={() => setTablePage(i)}
                      style={{ width: 28, height: 28, background: i === tablePage ? '#37322F' : 'white', color: i === tablePage ? 'white' : '#37322F', border: '1px solid rgba(55,50,47,0.15)', borderRadius: 6, fontSize: 12, cursor: 'pointer' }}
                    >{i + 1}</button>
                  ))}
                  <button
                    onClick={() => setTablePage(p => Math.min(totalPages - 1, p + 1))}
                    disabled={tablePage === totalPages - 1}
                    style={{ padding: '5px 12px', background: 'white', border: '1px solid rgba(55,50,47,0.15)', borderRadius: 6, fontSize: 12, cursor: tablePage === totalPages - 1 ? 'default' : 'pointer', opacity: tablePage === totalPages - 1 ? 0.4 : 1 }}
                  >Next</button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
