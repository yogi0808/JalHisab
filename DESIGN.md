---
name: Hydro Utilitarian
colors:
  surface: '#f8f9ff'
  surface-dim: '#cbdbf5'
  surface-bright: '#f8f9ff'
  surface-container-lowest: '#ffffff'
  surface-container-low: '#eff4ff'
  surface-container: '#e5eeff'
  surface-container-high: '#dce9ff'
  surface-container-highest: '#d3e4fe'
  on-surface: '#0b1c30'
  on-surface-variant: '#3f4850'
  inverse-surface: '#213145'
  inverse-on-surface: '#eaf1ff'
  outline: '#707881'
  outline-variant: '#bfc7d2'
  surface-tint: '#006398'
  primary: '#006194'
  on-primary: '#ffffff'
  primary-container: '#007bb9'
  on-primary-container: '#fdfcff'
  inverse-primary: '#93ccff'
  secondary: '#00687a'
  on-secondary: '#ffffff'
  secondary-container: '#57dffe'
  on-secondary-container: '#006172'
  tertiary: '#006947'
  on-tertiary: '#ffffff'
  tertiary-container: '#00855b'
  on-tertiary-container: '#f5fff6'
  error: '#ba1a1a'
  on-error: '#ffffff'
  error-container: '#ffdad6'
  on-error-container: '#93000a'
  primary-fixed: '#cce5ff'
  primary-fixed-dim: '#93ccff'
  on-primary-fixed: '#001d31'
  on-primary-fixed-variant: '#004b73'
  secondary-fixed: '#acedff'
  secondary-fixed-dim: '#4cd7f6'
  on-secondary-fixed: '#001f26'
  on-secondary-fixed-variant: '#004e5c'
  tertiary-fixed: '#6ffbbe'
  tertiary-fixed-dim: '#4edea3'
  on-tertiary-fixed: '#002113'
  on-tertiary-fixed-variant: '#005236'
  background: '#f8f9ff'
  on-background: '#0b1c30'
  surface-variant: '#d3e4fe'
typography:
  headline-xl:
    fontFamily: Plus Jakarta Sans
    fontSize: 32px
    fontWeight: '700'
    lineHeight: 40px
    letterSpacing: -0.02em
  headline-xl-mobile:
    fontFamily: Plus Jakarta Sans
    fontSize: 26px
    fontWeight: '700'
    lineHeight: 34px
    letterSpacing: -0.01em
  headline-lg:
    fontFamily: Plus Jakarta Sans
    fontSize: 24px
    fontWeight: '700'
    lineHeight: 32px
    letterSpacing: -0.02em
  headline-md:
    fontFamily: Plus Jakarta Sans
    fontSize: 20px
    fontWeight: '600'
    lineHeight: 28px
    letterSpacing: -0.01em
  headline-sm:
    fontFamily: Plus Jakarta Sans
    fontSize: 16px
    fontWeight: '600'
    lineHeight: 24px
  body-lg:
    fontFamily: Inter
    fontSize: 16px
    fontWeight: '400'
    lineHeight: 24px
  body-md:
    fontFamily: Inter
    fontSize: 14px
    fontWeight: '400'
    lineHeight: 20px
  body-sm:
    fontFamily: Inter
    fontSize: 12px
    fontWeight: '400'
    lineHeight: 16px
  label-lg:
    fontFamily: Inter
    fontSize: 14px
    fontWeight: '600'
    lineHeight: 20px
    letterSpacing: 0.01em
  label-md:
    fontFamily: Inter
    fontSize: 12px
    fontWeight: '600'
    lineHeight: 16px
    letterSpacing: 0.02em
  label-sm:
    fontFamily: Inter
    fontSize: 11px
    fontWeight: '700'
    lineHeight: 14px
    letterSpacing: 0.04em
  numeric-metric:
    fontFamily: Plus Jakarta Sans
    fontSize: 28px
    fontWeight: '800'
    lineHeight: 32px
    letterSpacing: -0.03em
rounded:
  sm: 0.25rem
  DEFAULT: 0.5rem
  md: 0.75rem
  lg: 1rem
  xl: 1.5rem
  full: 9999px
spacing:
  gutter: 1rem
  gutter-tablet: 1.5rem
  gutter-desktop: 2rem
  margin: 1rem
  margin-tablet: 1.5rem
  margin-desktop: 2.5rem
  space-xs: 0.25rem
  space-sm: 0.5rem
  space-md: 0.75rem
  space-lg: 1.25rem
  space-xl: 2rem
---

## Brand & Style
The design system establishes a high-performance, utilitarian mobile experience engineered for circular inventory tracking and doorstep water jar logistics. It serves two interconnected cohorts: operational delivery drivers working under direct sunlight or harsh conditions, and residential or commercial customers managing refill subscriptions.

The aesthetic blends **Modern Utilitarianism** with clean **Hydro-Industrial Ergonomics**. Interfaces emphasize legibility, operational speed, and undeniable feedback:
- High tactile clarity: tap targets are generous, thumb-accessible, and mechanically distinct.
- Instant situational awareness: inventory inflows (full 20L canisters delivered) and outflows (empty jars retrieved) are immediately discernible through dedicated color-coded mechanics.
- Precision logistics: tabular figures and mono-spaced alignment eliminate numerical misinterpretations during field audits.

## Colors
The palette leverages a fresh, hydraulic atmosphere anchored by functional slate neutrals and definitive operational status colors:

- **Primary (`#0284C7`)**: Hydro Blue. Used for core interactive states, master actions, delivery confirmations, and branded navigation anchors.
- **Secondary (`#06B6D4`)**: Fresh Cyan. Used for telemetry badges, water quality metrics, batch indicators, and secondary contextual highlights.
- **Tertiary (`#10B981`)**: Full Can Inflow (+). Signals positive canister handoffs, verified stock increments, and collected payments.
- **Operational Amber (`#F59E0B`) / Empty Can Neutral (`#64748B`)**: Signals empty jar returns (-), container security deposit balances, and reconciliation warnings.
- **Backgrounds**: Pure White (`#FFFFFF`) on card tiers layered over an ultra-crisp slate canvas (`#F8FAFC`), bordered with subtle slate dividers (`#E2E8F0`) to ensure sunlight readability on field devices.

## Typography
The system couples the bold geometry of **Plus Jakarta Sans** for headlines and high-impact jar counters with **Inter** for dense transactional UI, delivery rosters, and passbooks.

- **Tabular Figures**: All numeric data across bottle tallies, deposits, and ledger accounts require OpenType feature `'tnum' on` to prevent column shifting during live route updates.
- **Micro Badging**: Small uppercase labels (`label-sm`) carry wide tracking for instant status identification under high glare.
- **Hierarchy Enforcers**: Key inventory deltas utilize `numeric-metric` to allow one-glance count verification during physically demanding drop-offs.

## Layout & Spacing
Built on a continuous 4px grid system optimized for thumb-driven handheld operations. 

- **Grid Architecture**: Mobile viewports utilize an edge-to-edge 4-column layout with 16px margins and gutters. Desktop/tablet back-office consoles expand to 12 columns with standard 24px gutters.
- **Ergonomic Safe Regions**: Primary dispatch and route triggers reside in a fixed bottom sticky tray spanning the lower 72px zone of handheld viewports.
- **Density Rules**: Delivery tables and inventory tallies enforce compact vertical spacing (`space-sm` to `space-md`) to minimize scroll travel while handling physical goods.

## Elevation & Depth
Elevation emphasizes rugged utility without excessive blur or synthetic skeuomorphism:

- **Level 0 (Floor)**: Canvas background `#F8FAFC`.
- **Level 1 (Card & Row Panels)**: Pure `#FFFFFF` surfaces bounded by crisp hairline strokes (`1px solid #E2E8F0`). Flat presentation minimizes battery consumption and optimizes screen readability under outdoor lighting.
- **Level 2 (Persistent Dock & Overlays)**: Surface `#FFFFFF` elevated with a directional shadow: `0 4px 16px -2px rgba(15, 23, 42, 0.08)`. Used exclusively for bottom action trays, floating route buttons, and active drop-off counters.
- **Level 3 (Modals & Sheet Drawers)**: Heavy containment backdrop `#0F172A` at 45% alpha, holding floating panels with `0 12px 32px -4px rgba(15, 23, 42, 0.16)`.

## Shapes
A balanced radius approach (`roundedness: 2`) grounds interface elements with stable 8px base corners, transitioning to 16px on structural container cards (`rounded-lg`).

- **Base Components**: Inputs, stepper units, and list tiles employ an 8px radius for a clean, durable aesthetic.
- **Status & Can Count Chips**: Full pill forms (9999px) distinguish continuous inventory tallies and tag items from interactive cards.
- **Primary Buttons**: 12px outer radius provides a comfortable, tactile target for driver thumbs.

## Components

### Steppers & Counter Tiles
- **Dual Jar Counter Tile**: Two-column interactive panel for deliveries. Left partition displays Delivered (+ Full Jars) backed with light emerald tint (`#ECFDF5`), bold emerald count, and large (+) step trigger. Right partition displays Empty Return (- Empty Jars) in slate tint (`#F1F5F9`) with (-) step trigger. Minimum touch target for steppers is 52x52px.

### Badges & Can Chips
- **Inventory Badges**: High-contrast, dense pill capsules. Full jars use `#ECFDF5` background with `#047857` text. Empty jars use `#F1F5F9` background with `#334155` text. Outstanding deposit jars display `#FEF3C7` background with `#B45309` text.

### Buttons
- **Primary Action (Confirm Drop/Pay)**: Solid `#0284C7` with white text, minimum height 52px, active scale down to 98% with subtle tactile border.
- **Secondary Action (Scan QR/Call Customer)**: White background, 1.5px border in `#0284C7`, text `#0284C7`.
- **Ghost/Auxiliary**: Transparent background with `#64748B` typography, zero elevation.

### Passbook & Delivery Tables
- **Passbook Rows**: Clean alternating or hair-lined ledger rows. Columns strictly aligned: Date (Left), Full Added (Emerald tabular, centered), Empty Retrieved (Slate tabular, centered), Bottle Balance (Bold tabular, Right). Row height fixed at 48px for rapid scannability.

### Input Fields & Stepper Form Controls
- **Utilitarian Input Box**: `#FFFFFF` background, 1.5px `#CBD5E1` border, transitioning to 2px `#0284C7` on focus. Numeric keypads are enabled by default for address PIN codes and quantity overrides.

### Cards & Route Stops
- **Route Stop Card**: `#FFFFFF` surface, 1px `#E2E8F0` border, containing delivery stop sequence number in a circular `#0284C7` badge, recipient name, address snippet, and instant action trigger (Call / Navigate).