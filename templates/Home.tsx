// pages/Home.tsx
import { useNavigate } from 'react-router-dom'
import { TrendingUp, Calculator, BarChart3, Target, ArrowRight, Zap } from 'lucide-react'
import { Badge, SideDeco, Divider } from '../components/ui'
import { fmtShort, DEFAULT_ANNUAL_RATE } from '../lib/calculations'

function FeatureTile({ icon, title, desc }: { icon: React.ReactNode; title: string; desc: string }) {
  return (
    <div style={{ padding: '28px 24px', display: 'flex', flexDirection: 'column', gap: 12 }}>
      <div style={{ width: 36, height: 36, background: 'rgba(55,50,47,0.06)', borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#37322F' }}>
        {icon}
      </div>
      <div>
        <h3 style={{ fontSize: 14, fontWeight: 600, color: '#37322F', margin: '0 0 6px' }}>{title}</h3>
        <p style={{ fontSize: 13, color: 'rgba(55,50,47,0.65)', lineHeight: 1.6, margin: 0 }}>{desc}</p>
      </div>
    </div>
  )
}

function StatCard({ value, label }: { value: string; label: string }) {
  return (
    <div style={{ textAlign: 'center', padding: '24px 16px' }}>
      <div style={{ fontFamily: "'Instrument Serif', serif", fontSize: 'clamp(32px, 5vw, 56px)', color: '#37322F', lineHeight: 1, marginBottom: 8 }}>{value}</div>
      <div style={{ fontSize: 13, color: 'rgba(55,50,47,0.55)', fontWeight: 500 }}>{label}</div>
    </div>
  )
}

export default function Home() {
  const navigate = useNavigate()
  const exampleRate = (DEFAULT_ANNUAL_RATE * 100).toFixed(1)

  return (
    <div style={{ paddingTop: 72, minHeight: '100vh' }}>
      {/* Vertical lines */}
      <div style={{ maxWidth: 1060, margin: '0 auto', position: 'relative' }}>
        <div style={{ position: 'absolute', left: 0, top: 0, width: 1, height: '100%', background: 'rgba(55,50,47,0.12)', boxShadow: '1px 0 0 white', zIndex: 0 }} />
        <div style={{ position: 'absolute', right: 0, top: 0, width: 1, height: '100%', background: 'rgba(55,50,47,0.12)', boxShadow: '-1px 0 0 white', zIndex: 0 }} />

        {/* Hero */}
        <div style={{ padding: 'clamp(48px, 8vw, 120px) 24px clamp(32px, 5vw, 80px)', textAlign: 'center', borderBottom: '1px solid rgba(55,50,47,0.12)', position: 'relative', zIndex: 1 }}>
          <Badge icon={<Zap size={11} />}>Interest Calculator</Badge>
          <h1 style={{ fontFamily: "'Instrument Serif', serif", fontSize: 'clamp(36px, 7vw, 80px)', fontWeight: 400, color: '#37322F', lineHeight: 1.1, margin: '20px 0 16px', maxWidth: 720, marginLeft: 'auto', marginRight: 'auto' }}>
            Watch your money<br />
            <span style={{ fontStyle: 'italic', color: 'rgba(55,50,47,0.70)' }}>grow every day</span>
          </h1>
          <p style={{ fontSize: 'clamp(15px, 2vw, 18px)', color: 'rgba(55,50,47,0.70)', maxWidth: 480, margin: '0 auto 32px', lineHeight: 1.6, fontWeight: 500 }}>
            Model your investment growth, plan deposits, and see exactly when you'll hit your daily interest targets.
          </p>
          <div style={{ display: 'flex', gap: 10, justifyContent: 'center', flexWrap: 'wrap' }}>
            <button
              onClick={() => navigate('/calculator')}
              style={{ display: 'inline-flex', alignItems: 'center', gap: 8, padding: '12px 24px', background: '#37322F', color: 'white', border: 'none', borderRadius: 99, fontSize: 14, fontWeight: 500, cursor: 'pointer', boxShadow: '0 0 0 2.5px rgba(255,255,255,0.08) inset' }}
            >
              Open Calculator <ArrowRight size={14} />
            </button>
            <button
              onClick={() => navigate('/projections')}
              style={{ display: 'inline-flex', alignItems: 'center', gap: 8, padding: '12px 24px', background: 'white', color: '#37322F', border: '1px solid rgba(55,50,47,0.20)', borderRadius: 99, fontSize: 14, fontWeight: 500, cursor: 'pointer' }}
            >
              View Projections
            </button>
          </div>
        </div>

        {/* Stats row */}
        <div style={{ display: 'flex', justifyContent: 'center', borderBottom: '1px solid rgba(55,50,47,0.12)', position: 'relative', zIndex: 1, flexWrap: 'wrap' }}>
          <SideDeco />
          <div style={{ flex: 1, display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', borderLeft: '1px solid rgba(55,50,47,0.12)', borderRight: '1px solid rgba(55,50,47,0.12)' }}>
            <div style={{ borderRight: '1px solid rgba(55,50,47,0.12)' }}><StatCard value="₦2.4M" label="Example starting principal" /></div>
            <div style={{ borderRight: '1px solid rgba(55,50,47,0.12)' }}><StatCard value={`${exampleRate}%`} label="Annual interest rate (AXA)" /></div>
            <div style={{ borderRight: '1px solid rgba(55,50,47,0.12)' }}><StatCard value="₦1,032" label="Daily interest earnings" /></div>
            <div><StatCard value="∞" label="Possible scenarios to model" /></div>
          </div>
          <SideDeco side="right" />
        </div>

        {/* Features bento */}
        <div style={{ borderBottom: '1px solid rgba(55,50,47,0.12)', position: 'relative', zIndex: 1 }}>
          <div style={{ padding: '48px 24px 16px', textAlign: 'center', borderBottom: '1px solid rgba(55,50,47,0.12)' }}>
            <Badge>Features</Badge>
            <h2 style={{ fontFamily: "'Inter', sans-serif", fontSize: 'clamp(24px, 3vw, 40px)', fontWeight: 600, color: '#49423D', marginTop: 12, letterSpacing: '-0.03em' }}>Everything you need to plan</h2>
            <p style={{ fontSize: 15, color: '#605A57', marginTop: 8 }}>From daily interest to decade-long projections</p>
          </div>

          <div style={{ display: 'flex' }}>
            <SideDeco />
            <div style={{ flex: 1, display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', borderLeft: '1px solid rgba(55,50,47,0.12)', borderRight: '1px solid rgba(55,50,47,0.12)' }}>
              {[
                { icon: <Calculator size={16} />, title: 'Daily Interest Calculator', desc: 'Enter your principal and rate to see exactly how much you earn each day, month, and year.' },
                { icon: <TrendingUp size={16} />, title: 'Growth Projections', desc: 'Model your portfolio over months and years with custom deposit schedules and compounding.' },
                { icon: <Target size={16} />, title: 'Target Planner', desc: 'Set a daily income goal and find out exactly how much to deposit and when to hit it.' },
                { icon: <BarChart3 size={16} />, title: 'Scenario Comparison', desc: 'Compare multiple investment strategies side-by-side with charts and tables.' },
              ].map((f, i) => (
                <div key={i} style={{ borderRight: i < 3 ? '1px solid rgba(55,50,47,0.12)' : 'none', borderBottom: '1px solid rgba(55,50,47,0.12)' }}>
                  <FeatureTile {...f} />
                </div>
              ))}
            </div>
            <SideDeco side="right" />
          </div>
        </div>

        {/* Quick start CTA */}
        <div style={{ padding: '64px 24px', textAlign: 'center', position: 'relative', zIndex: 1 }}>
          <h2 style={{ fontFamily: "'Instrument Serif', serif", fontSize: 'clamp(28px, 4vw, 48px)', color: '#37322F', marginBottom: 12, fontStyle: 'italic' }}>
            Ready to calculate?
          </h2>
          <p style={{ fontSize: 15, color: 'rgba(55,50,47,0.65)', marginBottom: 28, maxWidth: 380, margin: '0 auto 28px' }}>
            Start with your current principal and annual rate — results update instantly.
          </p>
          <button
            onClick={() => navigate('/calculator')}
            style={{ display: 'inline-flex', alignItems: 'center', gap: 8, padding: '12px 28px', background: '#37322F', color: 'white', border: 'none', borderRadius: 99, fontSize: 14, fontWeight: 500, cursor: 'pointer' }}
          >
            Start calculating <ArrowRight size={14} />
          </button>
        </div>
      </div>
    </div>
  )
}
