/**
 * Neighborly design tokens.
 *
 * The palette keeps the original coral + warm paper feel and adds a "manila"
 * tone used for hardware-store style price tags (the app's signature element).
 * Text colors are tuned to pass WCAG AA on both `paper` and `surface`.
 */

export const Colors = {
  coral: '#FF6B55', // brand fills: primary buttons, active tab, avatars
  coralInk: '#C23C27', // coral used as text / icons on light backgrounds
  coralWash: '#FFE9E3', // soft coral fills (selected chips, banners)

  ink: '#24201B', // primary text
  stone: '#6E665C', // secondary text
  pebble: '#A39A8E', // placeholders, disabled icons

  paper: '#FFF8F0', // app background
  surface: '#FFFFFF', // sheets, inputs, list rows
  line: '#EDE1D3', // hairlines and input borders

  moss: '#2D9F6B', // "available" fills
  mossInk: '#176540', // prices and positive text
  mossWash: '#E4F4EA',

  manila: '#F7E6C4', // price tag paper
  manilaEdge: '#E2C994',

  danger: '#B3261E',
  dangerWash: '#FCE8E6',
  overlay: 'rgba(36, 32, 27, 0.45)',
} as const;

export const Fonts = {
  display: 'BricolageGrotesque_800ExtraBold',
  displayBold: 'BricolageGrotesque_700Bold',
  body: 'Figtree_400Regular',
  bodyMedium: 'Figtree_500Medium',
  bodySemiBold: 'Figtree_600SemiBold',
  bodyBold: 'Figtree_700Bold',
} as const;

/** Modular type scale (ratio ≈ 1.25) with line heights ~1.2 for display, ~1.45 for body. */
export const Type = {
  hero: { fontFamily: Fonts.display, fontSize: 34, lineHeight: 38, letterSpacing: -0.8 },
  title: { fontFamily: Fonts.display, fontSize: 27, lineHeight: 32, letterSpacing: -0.5 },
  heading: { fontFamily: Fonts.displayBold, fontSize: 21, lineHeight: 26, letterSpacing: -0.3 },
  subheading: { fontFamily: Fonts.bodyBold, fontSize: 17, lineHeight: 23 },
  body: { fontFamily: Fonts.body, fontSize: 16, lineHeight: 23 },
  bodyStrong: { fontFamily: Fonts.bodySemiBold, fontSize: 16, lineHeight: 23 },
  small: { fontFamily: Fonts.body, fontSize: 14, lineHeight: 20 },
  smallStrong: { fontFamily: Fonts.bodySemiBold, fontSize: 14, lineHeight: 20 },
  caption: { fontFamily: Fonts.bodyMedium, fontSize: 12, lineHeight: 16 },
} as const;

export const Spacing = {
  xxs: 4,
  xs: 8,
  sm: 12,
  md: 16,
  lg: 20,
  xl: 28,
  xxl: 40,
} as const;

/** Radii are tied to hierarchy: large sheets > cards > controls > chips. */
export const Radius = {
  sheet: 28,
  card: 18,
  control: 14,
  chip: 999,
  thumb: 12,
} as const;

export const Shadow = {
  lifted: {
    shadowColor: '#5A3A1E',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.12,
    shadowRadius: 16,
    elevation: 6,
  },
  resting: {
    shadowColor: '#5A3A1E',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.07,
    shadowRadius: 6,
    elevation: 2,
  },
} as const;
