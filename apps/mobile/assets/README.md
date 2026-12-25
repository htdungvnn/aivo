# AIVO brand assets

The original `aivo-icon.svg` comes from the approved Stitch design:

- Project: `15267765262943648802`
- Mobile app icon: `9152d61b80184219a029cd0b243007fc`
- Web horizontal lockup: `ac012e84a16b4fde95c127cfa2c5ca22`

The horizontal SVG is used in `apps/web/src/assets/aivo-logo.svg`. The web favicon uses the original mobile icon SVG.

Native PNG variants derived from `aivo-icon.svg`:

| File in `images/` | Size | Usage |
| --- | --- | --- |
| `aivo-icon.png` | 1024 × 1024 | iOS and fallback app icon; transparent corners flattened onto `#0D0F12` for native icon requirements |
| `aivo-mark.png` | 1024 × 1024 | Original orange mark on transparency, used by Android adaptive icons, splash screen, and the animated in-app logo |
| `aivo-monochrome.png` | 1024 × 1024 | White mark on transparency for Android themed icons |
| `aivo-favicon.png` | 64 × 64 | Expo web favicon |

Keep the source SVG when regenerating platform sizes. Preserve the original mark geometry and brand colors (`#FF6B00` and `#0D0F12`). The operating system applies the native app icon mask.

Other images in this directory remain referenced by the existing example screens, Expo attribution badge, and native tabs. The `@2x` and `@3x` files are density variants and must stay with their base image.
