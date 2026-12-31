# RYSA GUIDE PRO

An independent, offline toolkit for short-form video editors. Includes a standalone browser companion and an experimental native Premiere UXP panel.

**Keep important captions, logos, faces and graphics clear of platform controls.** Preview a 9:16 safe area over your own still frame, then export a transparent overlay. No sign-in, server, tracking, dependencies or subscription.

## Premiere native panel (v0.2 experimental)

See [premiere-uxp/README.md](premiere-uxp/README.md) for installation and safety notes. It adds four guide modes, a gold/cyan visual system and a transparent timeline overlay. Requires Adobe UXP Developer Tool and live host testing before stable release.

## Start

Download this repository as a ZIP, extract it and open **index.html** in Chrome, Edge, Firefox or Safari. No installation is required.

1. Choose Instagram Reels ads, YouTube Shorts, TikTok or Custom.
2. Choose a resolution (1080 × 1920, 2160 × 3840, or custom) and adjust the four margins.
3. Optionally load a local image to check your composition.
4. Download the transparent PNG, SVG or experimental Premiere guide template.

### Adobe Premiere Pro / DaVinci Resolve

Import the exported PNG or SVG (PNG is the most broadly compatible option). Put it on a dedicated track above the edit, match it to the sequence dimensions, and extend its duration. **Disable/delete this guide track before rendering.** The PNG's safe interior is transparent; only the thin colored border and optional unsafe-zone mask are drawn. No preview image is included in the exports.

Premiere also supports custom guide templates. In Program Monitor, use **View → Guide Templates → Manage Guides → Import**. Select the generated `.guides` file; then show guides and select your template. See [Adobe's guide template instructions](https://helpx.adobe.com/premiere/desktop/get-started/source-and-program-monitor-adjustments/save-export-and-import-custom-guides.html).

**Compatibility note:** the `.guides` exporter follows the structure of our existing preset (included in `presets/`). Its JSON structure is tested, but actual import into a current Adobe Premiere version has not yet been verified. PNG works as a plain overlay and does not depend on Premiere's guide schema.

## Preset sources and limitations

| Preset | Top | Bottom | Left | Right | Status |
|---|---:|---:|---:|---:|---|
| Instagram Reels ads | 14% | 35% | 6% | 6% | Based on Meta's published ad guidance |
| YouTube Shorts | 12% | 25% | 6% | 18% | Adjustable working estimate, not an official specification |
| TikTok | 12% | 28% | 6% | 18% | Adjustable working estimate, not an official specification |
| Custom | 10% | 10% | 10% | 10% | User-controlled |

Sources checked 2026-12-31:
- [Meta Reels ad guide](https://business-auth.facebook.com/business/ads-guide/update/video/instagram-reels/outcome-engagement/instagram)
- [Google vertical video ad safe-zone references](https://support.google.com/google-ads/answer/13547298)
- [TikTok in-feed ads specifications and downloadable safe-zone files](https://ads.tiktok.com/resources/help/article/tiktok-auction-in-feed-ads?lang=en)
- [Adobe guide import/export](https://helpx.adobe.com/premiere/desktop/get-started/source-and-program-monitor-adjustments/save-export-and-import-custom-guides.html)

Placement, UI, device aspect ratio, caption length and ad format affect visibility. These guides are **not** a guarantee that every platform will display your content without obstruction. Check the actual preview and a phone before delivery. Use platform-specific ad templates where required.

The `presets/` folder also contains ready-to-import PNG and SVG files at 1080 × 1920.

## Development

The app is plain HTML/CSS/JavaScript, with no package installation or build step. Core geometry and export functions live in `guide-core.js`; the UI lives in `app.js`.

Run tests using Node.js 20 or newer:

```sh
node --test tests/*.test.cjs
```

## Feedback and contributions

Report mismatched guide margins with the platform, placement, device or viewport, version/date and screenshots that contain no personal data. Please don't upload customer footage. Contributions that test different Premiere versions and refine presets based on verifiable public documentation are welcome.

## Status

v0.2.0 developer preview: native UXP panel with 4 guide modes and experimental host integration.

v0.1.0: offline preview, four editable safe-zone presets, local still preview, PNG/SVG and experimental Premiere exports. The project is not affiliated with Adobe, Blackmagic Design, Meta, Google or TikTok. All trademarks belong to their respective owners.
