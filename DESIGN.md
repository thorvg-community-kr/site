# ThorVG Korea Community Design System v4 (Editorial Monochrome)

`src/styles/global.css` is the source of truth. **ThorVG Korea Community** uses a minimalist editorial monochrome interface focused on technical reading, documentation clarity, and flat hairline hierarchy.

## Color Tokens and Themes

All color tokens in `:root` and `:root[data-theme="dark"]` must remain 6-digit `#RRGGBB` hex values so TMath scene theming (`public/tmath/theme.mjs`, `scripts/render-tmath-posters.mjs`) can parse them reliably.

| Role | Light (Default) | Dark |
|---|---|---|
| Primary accent | `--primary: #111111`, `--primary-hover: #333333`, `--primary-press: #000000` | `#F2F2F2`, `#D4D4D4`, `#FFFFFF` |
| Text on primary | `--on-primary: #FFFFFF` | `#0D0D0D` |
| Subtle primary fill | `--primary-subtle: #F3F3F3` | `#1D1D1D` |
| Primary text | `--ink: #111111`, `--ink-reading: #222222` | `#F2F2F2`, `#DCDCDC` |
| Secondary text | `--ink-muted: #555555`, `--ink-subtle: #6E6E6E`, `--ink-faint: #9A9A9A` | `#A3A3A3`, `#8A8A8A`, `#5C5C5C` |
| Canvas | `--canvas: #FFFFFF` | `#0D0D0D` |
| Neutral surfaces | `--surface-1: #FAFAFA`, `--surface-2: #F2F2F2`, `--surface-3: #E6E6E6` | `#141414`, `#1C1C1C`, `#262626` |
| Hairlines & borders | `--hairline: #E5E5E5`, `--hairline-strong: #CCCCCC`, `--control-border: #999999` | `#262626`, `#3D3D3D`, `#6E6E6E` |
| Toggle thumb | `--toggle-thumb: #FFFFFF` | `#0D0D0D` |
| Focus ring | `--ring: #111111` | `#F2F2F2` |

## Logo, Favicon, and Typography

- **Brand mark**: Uses the static transparent monochrome ThorVG silhouette (`public/org-logo.svg`) paired with `Korea Community` in navigation and footer, with no icon frame or animation. Dark mode applies `filter: invert(1)`.
- **Favicon**: Uses a transparent centered `32x32` monochrome adaptive SVG mark (`public/favicon.svg`, no background frame) that flips light/dark via `prefers-color-scheme`, alongside transparent `public/favicon-32x32.png` and `public/apple-touch-icon.png`.
- **Typography**: Standard sans-serif (`Pretendard Variable` with system fallbacks) for headings and body, and `JetBrains Mono` for code, counters, and technical identifiers. Avoid stylized display fonts.
- **Hierarchy & Surfaces**: Establish structure through `1px` hairline borders, monochrome contrast, and aligned `1120px` page containers (`scrollbar-gutter: stable`). Avoid decorative dot grids, card-box clutter, floating shadows on static panels, hover lift animations, and filler badges.
