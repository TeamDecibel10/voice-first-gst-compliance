---
name: GST Assist Wireframe
colors:
  surface: '#f7f9ff'
  surface-dim: '#d7dadf'
  surface-bright: '#f7f9ff'
  surface-container-lowest: '#ffffff'
  surface-container-low: '#f1f4f9'
  surface-container: '#ebeef3'
  surface-container-high: '#e5e8ee'
  surface-container-highest: '#e0e3e8'
  on-surface: '#181c20'
  on-surface-variant: '#45464d'
  inverse-surface: '#2d3135'
  inverse-on-surface: '#eef1f6'
  outline: '#76777d'
  outline-variant: '#c6c6cd'
  surface-tint: '#565e74'
  primary: '#000000'
  on-primary: '#ffffff'
  primary-container: '#131b2e'
  on-primary-container: '#7c839b'
  inverse-primary: '#bec6e0'
  secondary: '#515f74'
  on-secondary: '#ffffff'
  secondary-container: '#d5e3fc'
  on-secondary-container: '#57657a'
  tertiary: '#000000'
  on-tertiary: '#ffffff'
  tertiary-container: '#271901'
  on-tertiary-container: '#98805d'
  error: '#ba1a1a'
  on-error: '#ffffff'
  error-container: '#ffdad6'
  on-error-container: '#93000a'
  primary-fixed: '#dae2fd'
  primary-fixed-dim: '#bec6e0'
  on-primary-fixed: '#131b2e'
  on-primary-fixed-variant: '#3f465c'
  secondary-fixed: '#d5e3fc'
  secondary-fixed-dim: '#b9c7df'
  on-secondary-fixed: '#0d1c2e'
  on-secondary-fixed-variant: '#3a485b'
  tertiary-fixed: '#fcdeb5'
  tertiary-fixed-dim: '#dec29a'
  on-tertiary-fixed: '#271901'
  on-tertiary-fixed-variant: '#574425'
  background: '#f7f9ff'
  on-background: '#181c20'
  surface-variant: '#e0e3e8'
typography:
  headline-lg:
    fontFamily: Inter
    fontSize: 30px
    fontWeight: '700'
    lineHeight: 38px
  headline-lg-mobile:
    fontFamily: Inter
    fontSize: 24px
    fontWeight: '700'
    lineHeight: 32px
  headline-md:
    fontFamily: Inter
    fontSize: 22px
    fontWeight: '600'
    lineHeight: 28px
  headline-md-mobile:
    fontFamily: Inter
    fontSize: 20px
    fontWeight: '600'
    lineHeight: 26px
  title-lg:
    fontFamily: Inter
    fontSize: 18px
    fontWeight: '600'
    lineHeight: 24px
  title-md:
    fontFamily: Inter
    fontSize: 16px
    fontWeight: '600'
    lineHeight: 22px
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
    fontWeight: '500'
    lineHeight: 16px
  label-lg:
    fontFamily: Inter
    fontSize: 16px
    fontWeight: '600'
    lineHeight: 20px
  label-md:
    fontFamily: Inter
    fontSize: 14px
    fontWeight: '600'
    lineHeight: 18px
  label-sm:
    fontFamily: Inter
    fontSize: 12px
    fontWeight: '600'
    lineHeight: 16px
    letterSpacing: 0.5px
  display-currency:
    fontFamily: Inter
    fontSize: 32px
    fontWeight: '700'
    lineHeight: 40px
rounded:
  sm: 0.25rem
  DEFAULT: 0.5rem
  md: 0.75rem
  lg: 1rem
  xl: 1.5rem
  full: 9999px
spacing:
  gutter: 1rem
  margin: 1rem
  gutter-tablet: 1.5rem
  margin-tablet: 1.5rem
  space-xs: 0.25rem
  space-sm: 0.5rem
  space-md: 1rem
  space-lg: 1.5rem
  space-xl: 2rem
---

## Brand & Style

The design system is structured for Indian micro-entrepreneurs, kirana proprietors, small retailers, and wholesale traders who require an unencumbered, high-utility business and tax management tool. The aesthetic combines pure wireframe minimalism with Android-native ergonomics: high contrast, zero ornamental noise, immediate legibility under intense outdoor light, and foolproof interactive affordances.

The design movement blends **Structural Wireframe Minimalism** with **Android-Native Utility**:
- **Utilitarian Clarity**: Stark white and tonal-slate scaffolding ensures focus stays entirely on critical arithmetic, invoice line items, and GST compliance milestones.
- **Physical Legibility**: High optical-contrast ratios for shopkeepers operating small smartphone screens in fast-paced retail counter settings.
- **Intuitive Touch Feedback**: Generous physical target sizes eliminate accidental entries, offering confidence through every step of financial filing.

## Colors

The palette employs a wireframe-first philosophy using functional neutrals and an authoritative deep slate core to communicate trust, stability, and legal certainty.

- **Primary Action (`#0F172A`)**: Deep Slate/Navy. Used for primary CTAs, active selections, confirmed stepper paths, and high-priority interactions.
- **Secondary (`#475569`)**: Muted Slate. Used for secondary toggles, outline frames, auxiliary icons, and non-blocking actions.
- **Neutral Core (`#212529` / `#1A1A1A`)**: High-contrast charcoal/black strictly reserved for numerical data, invoice values, and primary headings to maintain WCAG AAA compliance.
- **Surfaces & Containers**: 
  - Base Canvas: `#FFFFFF`
  - Subtle Containers: `#F8F9FA`
  - Inactive / Filled Inputs: `#F1F3F5`
  - Structural Canvas Outlines & Inactive Borders: `#DEE2E6` and `#CED4DA`
- **Functional Accents (Monochrome-Aligned)**:
  - Error/Warning: Defined using high-contrast thick outlines (`#0F172A` with structured caution iconography) rather than relying solely on color hue.

## Typography

Inter was selected for its tall x-height, open apertures, and hyper-legible numerals, critical for zero-error tallying of rupee values, GSTIN sequences, and ledger balances.

- **Numerals**: Tabular figure adjustments are standard across tables, invoice summaries, and tax breakdown cards to prevent alignment shifts during dynamic calculation.
- **Hierarchy for Non-English First Users**: Bold weights (`600` and `700`) are used intentionally for titles and field labels, establishing an immediate scan path for users navigating Hindi/regional translated versions.
- **Scale Restraint**: Type scales remain tightly clamped between 12px and 30px to maintain consistent density and avoid line-wrapping on common 360dp-wide Android devices.

## Layout & Spacing

The layout model is optimized strictly for mobile portrait displays (360dp to 412dp viewport widths) with clean single-column fluid stacking and responsive lateral margins.

- **Screen Margins**: Fixed at 16px (`1rem`) on mobile devices, ensuring full use of screen real estate without touching outer device bezels.
- **Vertical Rhythm**: A strict 4px/8px incremental rhythm is enforced. Stacked input groups maintain a consistent 16px (`space-md`) separation. Primary bottom navigation bars and floating action wrappers retain a standard 24px bottom buffer to clear system gestures.
- **Reflow Rules**: Multi-column data layouts collapse to 1-column vertically stacked key-value pairs on mobile viewports. On tablet/foldable counter terminals (>= 600dp), a dual-pane master-detail pattern activates with 24px margins.

## Elevation & Depth

To preserve the wireframe paradigm and prevent muddy display outputs on budget LCD screens, depth is achieved exclusively through **structural outlines and tonal canvas layering**, eliminating blur-based drop shadows.

- **Surface Tiers**:
  - `Level 0` (Base Canvas): Pure `#FFFFFF`.
  - `Level 1` (Grouped Content / Background Cards): Surface filled with `#F8F9FA` or `#F1F3F5` bounded by a 1px solid `#DEE2E6` border.
  - `Level 2` (Interactive / Active Cards): `#FFFFFF` base enclosed in a high-contrast 2px solid `#0F172A` border.
  - `Level 3` (Sticky Footers & Sheets): Elevated using a 1px solid top border (`#CED4DA`) with no ambient box-shadow, anchoring directly to the bottom navigation bar.
- **Contrast Ratios**: Every surface-to-border step complies with a minimum 3:1 interface contrast requirement.

## Shapes

The interface embraces a functional semi-rounded visual language (`roundedness: 2`, 8px base radius). This geometry provides a modern tactile feel while preserving squareness for document and invoice previews.

- **Standard Elements (Buttons, Inputs, Cards)**: 8px border-radius (`0.5rem`).
- **Surface Panels & Bottom Sheets (`rounded-lg`)**: 16px border-radius (`1rem`) applied exclusively to top-left and top-right corners.
- **Voice Action Mic & Badges (`rounded-full`)**: Complete circular geometry for voice activation buttons and status pills to set them apart from rectangular data modules.

## Components

### Buttons & Touch Targets
- **Primary Action Button**: Minimum height of 52px (scaled up to 56px for primary sticky footers). Background `#0F172A`, text `#FFFFFF`, label weight `600`. Rounded to 8px.
- **Secondary / Ghost Button**: Minimum height 52px. Background transparent or `#F8F9FA`, 1.5px border in `#0F172A` or `#CED4DA`, label `#0F172A`.
- **Full Width Rule**: All primary workflow completion actions ('Continue', 'File Return', 'Save Bill') must span 100% width on mobile screens.

### Form Inputs & Text Fields
- **Container**: Minimum height of 52px. Filled background `#F8F9FA`, with a 1px border `#CED4DA`.
- **Focused State**: Background `#FFFFFF`, 2px solid border `#0F172A`.
- **Labels**: Persistent title-md/body-sm positioned above the input field (not floating placeholders) to ensure shopkeepers never lose context when typing numbers.
- **Prefixes/Affixes**: Dedicated currency indicators (₹) locked inside the input left boundary in high-contrast charcoal (`#212529`).

### Radio Selection Cards (Tax Rates & Business Types)
- **Base State**: Container filled with `#FFFFFF`, 1px border `#DEE2E6`, interior radio circle unfilled.
- **Selected State**: Container filled with `#F8F9FA`, 2px solid border `#0F172A`. The radio indicator features a solid `#0F172A` filled center disk.

### Voice Input (Mic Action Button)
- **Primary Voice Trigger**: Floating or input-affixed circular button (min 48x48px, up to 56x56px when prominent). Background `#0F172A`, icon `#FFFFFF`.
- **Listening State**: Inverted background `#F1F3F5` with a high-contrast pulsing border of 2px `#0F172A` to clearly denote active audio capture.

### Progress Stepper ('Step 2 of 7')
- **Structure**: Horizontally segmented wireframe bar placed directly beneath the top app bar.
- **Indicator**: Active and completed segments are represented as solid 4px high bars in `#0F172A`; upcoming steps use `#E9ECEF`.
- **Context Label**: Compact headline counter (e.g., "Step 2 of 7: Business Details") rendered in `label-sm` (`#475569`) with tabular numeral support.

### Cards & Ledger Blocks
- **Invoice Card**: Border 1px `#DEE2E6`, padding `16px`, background `#FFFFFF`. Line items separated by 1px dashed dividers (`#CED4DA`). Summary total highlighted via bold high-contrast `display-currency` text.