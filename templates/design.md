# design.md — Brillance Interest Calculator Design System

## Overview
A warm, editorial, refined design system inspired by premium financial tools and Scandinavian print design.
The palette is rooted in warm off-whites and deep browns — never harsh blacks or pure whites.

---

## Color Palette

```
--background:     #F7F5F3   (warm parchment background)
--surface:        #ffffff   (card / panel surface)
--surface-2:      #F0EDE9   (subtle secondary surface, hover states)
--primary:        #37322F   (deep espresso — all primary text, buttons, borders)
--text-primary:   #37322F
--text-secondary: rgba(55,50,47,0.70)
--text-muted:     rgba(55,50,47,0.45)
--border:         rgba(55,50,47,0.12)
--border-strong:  rgba(55,50,47,0.20)
--accent-green:   #0F6E56   (positive / profit)
--accent-blue:    #185FA5   (info / projection)
--accent-amber:   #92400E   (warning / note)
--accent-rose:    #BE123C   (negative / loss)
```

---

## Typography

```
--font-sans:  'Inter', ui-sans-serif, system-ui
--font-serif: 'Instrument Serif', ui-serif

Display / hero headings: font-serif, weight 400 (italic available)
Section headings:        font-sans, weight 600, tracking-tight
Labels / UI:             font-sans, weight 500, size 11–13px
Body / descriptions:     font-sans, weight 400, size 14–16px
Numbers / data:          font-sans, weight 500–600, tabular-nums
```

### Type Scale
| Token     | Size   | Weight | Usage                     |
|-----------|--------|--------|---------------------------|
| display   | 72–80px| 400    | Hero headlines (serif)    |
| h1        | 48–52px| 600    | Section titles            |
| h2        | 32–36px| 600    | Card titles               |
| h3        | 20–24px| 600    | Subsections               |
| body-lg   | 16–18px| 400    | Lead text / descriptions  |
| body      | 14px   | 400    | Default body              |
| small     | 12–13px| 500    | Labels, metadata          |
| micro     | 11px   | 500–600| Uppercase labels, badges  |

---

## Spacing & Layout

```
Max content width:   1060px
Page padding (lg):   0 (use vertical lines as boundaries)
Page padding (sm):   16–24px
Section padding:     64–96px vertical
Card padding:        20–24px
Gap between cards:   12–16px
Border radius:
  sm: 4–6px
  md: 8px
  lg: 10–12px
  pill: 99px
```

### Grid System
- 2-column bento grid for feature sections
- 3-column pricing grid
- Left + right decorative side panels (48px) with hatched diagonal pattern
- Vertical rule lines at content boundaries (1px + 1px white shadow)

---

## Elevation & Shadows

```
level-0: no shadow (flat, border only)
level-1: 0 1px 2px rgba(55,50,47,0.04)           (cards, light)
level-2: 0 2px 8px rgba(55,50,47,0.08)           (dropdowns, popovers)
level-3: 0 4px 16px rgba(55,50,47,0.12)          (modals, overlays)
inset:   0 0 0 2.5px rgba(255,255,255,0.08) inset (dark buttons)
ring:    0 0 0 3px rgba(55,50,47,0.08)            (focus states)
```

---

## Components

### Navigation Bar
- Floating pill nav, max-width 700px, centered
- bg: #F7F5F3 + backdrop-blur-sm
- Shadow: 0 0 0 2px white
- Border-radius: 50px
- Items: Logo (left) + nav links (center) + CTA button (right)
- CTA: white pill, 1px border, subtle shadow

### Badge
- Pill shape, border-radius: 90px
- bg: white, border: rgba(2,6,23,0.08)
- Shadow: 0 0 0 4px rgba(55,50,47,0.05) (outer ring)
- 14px icon + 12px text
- Used for section labels above headings

### Metric Card
- bg: white, border: var(--border), border-radius: 8px
- Padding: 16px
- Label: 12px uppercase + 5% letter-spacing, color: text-muted
- Value: 20–24px, font-weight: 500
- Sub-label: 11px, text-muted

### Feature Card (active)
- bg: white, inset box-shadow: 0 0 0 0.75px #E0DEDB
- Progress bar at top: 2px, bg: rgba(50,45,43,0.08), active fill: #322D2B
- Title: 14px, font-weight: 600, color: #49423D
- Description: 13px, font-weight: 400, leading: 22px, color: #605A57

### Data Table
- Header: 11px, uppercase, weight 600, letter-spacing: 0.06em, color: text-muted
- Rows: 13px, padding 9px 12px, border-bottom: 1px rgba(55,50,47,0.06)
- Hover: bg rgba(55,50,47,0.02)
- Highlight row: bg rgba(15,110,86,0.04), text accent-green, weight 500

### Input
- bg: white, border: 1px var(--border-strong), border-radius: 8px
- Padding: 10px 14px, font-size: 14px
- Focus: border-color: primary, box-shadow: ring
- Placeholder: text-muted

### Button Primary
- bg: #37322F, text: white, border-radius: 99px
- Padding: 10px 20px, font-size: 13px, weight: 500
- Inset shadow: 0 0 0 2.5px rgba(255,255,255,0.08)
- Gradient overlay: linear-gradient(to bottom, rgba(255,255,255,0.20), rgba(0,0,0,0.10))

### Button Secondary
- bg: white, border: 1px var(--border-strong), border-radius: 99px
- Hover: bg surface-2

### Range Slider
- Track: bg var(--border-strong), height: 2px
- Thumb: bg primary, 16px diameter, no border
- Active track fill: bg primary

### Chart (Recharts)
- Grid lines: rgba(55,50,47,0.06), dashed or thin solid
- Axis text: 11px Inter, text-muted
- Bar fill: #37322F or #B5D4F4 (light) / #185FA5 (active)
- Line: #0F6E56 (green), dashed for projections
- Tooltip: white bg, 1px border, 8px radius, 4px shadow

---

## Decorative Patterns

### Side Hatching
- 48px wide panels flanking main content
- Diagonal lines at -45deg, 0.5px, spacing 16px
- Color: rgba(3,7,18,0.08)
- Paired with shadow-white for subtle depth

### Vertical Rule Lines
- 1px lines at content edges
- Color: rgba(55,50,47,0.12)
- Shadow: 1px 0 0 white (left) / -1px 0 0 white (right)
- Full height, z-0 (below content)

### Grid Crosshatch
- Used in logo/trust grids
- Border: rgba(227,226,225,0.5)
- Alternating column/row borders create subtle grid

---

## Motion & Animation

### Principles
- Ease: cubic-bezier(0.4, 0, 0.2, 1)
- Duration: 150ms (micro), 300ms (transitions), 500ms (reveals)
- Never animate more than 2 properties simultaneously

### Key Animations
```css
fadeInUp:    opacity 0→1 + translateY 10px→0, 350ms
progressBar: scaleX 0→1 on active card, 5s linear
blurSwap:    filter blur(4px)→0 + opacity 0→1, 500ms (pricing toggle)
cardReveal:  staggered fadeInUp on page load, 50ms delay between items
```

---

## Page Structure

```
<Nav>          — floating pill, sticky top
<Hero>         — serif headline + CTA + dashboard preview
<FeatureCards> — 3-column tabs with progress bar + image switcher
<SocialProof>  — badge + stats headline
<LogoGrid>     — 2×4 company logo grid with decorative borders
<BentoGrid>    — 2×2 feature cards (SmartSimple, WorkInSync, Integration, Numbers)
<Docs>         — feature cards + image preview
<Testimonials> — photo + quote + navigation arrows
<Pricing>      — toggle (monthly/annually) + 3 plan cards
<FAQ>          — left header + right accordion
<CTA>          — full-width centered action section
<Footer>       — brand + nav columns + bottom pattern strip
```

---

## Calculator-Specific Patterns

### Calculator Layout
- Left panel: inputs (principal, rate, periods, deposit schedule)
- Right panel: live metrics (daily, monthly, yearly earnings)
- Full width below: amortization table + chart

### Input Groups
- Label above input, 12px, weight 500
- Helper text below, 11px, text-muted
- Prefix/suffix decorators (₦, %, /yr) in muted text

### Results Metrics Row
- 4-column grid on desktop, 2-column on mobile
- Each metric card: label + large value + delta badge
- Delta: +/- prefix, colored green/red accordingly

### Amortization Table
- Columns: Date | Principal | Daily Interest | Cumulative | Notes
- Sticky header on scroll
- "Deposit" rows: highlighted in accent-blue
- "Period end" rows: highlighted in accent-green with ★ icon
- Paginated: 30 rows per page, page controls at bottom

### Deposit Schedule Builder
- List of planned deposits: date + amount + add/remove controls
- Drag handle icon on left
- Subtotal at bottom

### Chart Panel
- Bar chart (principal growth) + Line chart (cumulative interest) on dual axis
- Recharts ComposedChart
- Legend: colored dots + labels, 12px
- Hover tooltip: white card with date + all metrics

---

## Responsive Breakpoints

```
sm:  640px
md:  768px
lg:  1024px
xl:  1280px
```

### Mobile Adaptations
- Nav: logo + hamburger (hide links)
- Hero headline: 28–36px (vs 80px desktop)
- Feature cards: stack vertically
- Bento grid: 1 column
- Pricing: 1 column scroll
- Calculator: inputs above results (full width)
- Table: horizontal scroll container
- Sidebar decorations: hidden below lg

---

## Iconography
- Source: Lucide React (consistent stroke width: 1.5px)
- Size: 14px (inline), 16px (button), 20px (featured), 24px (nav)
- Color: inherits text color or explicit var
- Never filled icons (except status indicators)

---

## Accessibility
- All inputs have associated labels
- Focus ring: box-shadow ring 3px rgba(55,50,47,0.08)
- Color contrast ratios: text-primary on background ≥ 7:1
- Table headers use `<th scope="col">`
- Charts have aria-label descriptions
- Buttons have accessible names

---

## File Structure (Vite + React Router)
```
src/
  components/
    layout/
      Nav.tsx
      Layout.tsx
      SideDeco.tsx
    ui/
      Badge.tsx
      MetricCard.tsx
      Button.tsx
      Input.tsx
      Slider.tsx
      Table.tsx
    calculator/
      CalculatorForm.tsx
      ResultsMetrics.tsx
      AmortizationTable.tsx
      DepositSchedule.tsx
      GrowthChart.tsx
      ProjectionChart.tsx
  pages/
    Home.tsx           (landing page)
    Calculator.tsx     (main calculator)
    Projections.tsx    (long-term projections)
    Compare.tsx        (compare scenarios)
  lib/
    calculations.ts    (all financial math)
    formatters.ts      (number/date formatting)
    types.ts
  index.css
  main.tsx
  App.tsx
```

---

## Key Financial Formulas

```typescript
// Daily interest
dailyInterest = (principal * annualRate) / 365

// Monthly interest (approx)
monthlyInterest = principal * annualRate / 12

// Compound growth (monthly compounding)
futureValue = principal * (1 + annualRate/12)^months

// Time to target (solving for n months)
n = log(targetPrincipal / currentPrincipal) / log(1 + annualRate/12)

// With regular deposits (annuity formula)
FV = P*(1+r)^n + PMT * ((1+r)^n - 1) / r
  where r = annualRate/12, P = principal, PMT = monthly deposit, n = months
```
