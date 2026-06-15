// components/Nav.tsx
import { NavLink } from 'react-router-dom'

export default function Nav() {
  return (
    <div style={{ position: 'fixed', top: 0, left: 0, right: 0, zIndex: 50, display: 'flex', justifyContent: 'center', paddingTop: 12 }}>
      <div style={{
        maxWidth: 700, width: '100%', margin: '0 16px',
        height: 44, padding: '6px 8px 6px 16px',
        background: '#F7F5F3', backdropFilter: 'blur(12px)',
        boxShadow: '0 0 0 2px white, 0 2px 8px rgba(55,50,47,0.08)',
        borderRadius: 50,
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
      }}>
        {/* Logo */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
          <span style={{ fontSize: 16, fontWeight: 600, color: '#37322F', letterSpacing: '-0.02em' }}>
            Compound<span style={{ fontFamily: "'Instrument Serif', serif", fontWeight: 400, fontStyle: 'italic' }}>ly</span>
          </span>
          <div style={{ display: 'flex', gap: 16, paddingLeft: 8 }}>
            {[
              { to: '/', label: 'Home' },
              { to: '/calculator', label: 'Calculator' },
              { to: '/projections', label: 'Projections' },
              { to: '/compare', label: 'Compare' },
            ].map(({ to, label }) => (
              <NavLink key={to} to={to} end={to === '/'} style={({ isActive }) => ({
                fontSize: 13, fontWeight: 500, textDecoration: 'none',
                color: isActive ? '#37322F' : 'rgba(55,50,47,0.60)',
                transition: 'color 0.15s',
              })}>
                {label}
              </NavLink>
            ))}
          </div>
        </div>

        {/* CTA */}
        <div style={{
          padding: '6px 14px',
          background: 'white',
          border: '1px solid rgba(55,50,47,0.12)',
          borderRadius: 99,
          fontSize: 13, fontWeight: 500, color: '#37322F',
          boxShadow: '0 1px 2px rgba(55,50,47,0.08)',
          cursor: 'pointer',
        }}>
          Get started
        </div>
      </div>
    </div>
  )
}
