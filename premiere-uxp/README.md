# RYSA GUIDE PRO — native Premiere development panel

**v0.2.0 experimental.** Original implementation and visual design; no Guideify code, artwork or official platform UI assets are included.

A dockable UXP panel for Premiere Pro 25.6+:
- Social: Instagram/Facebook Reels ad reference, editable reference browser companion, estimated Shorts/TikTok placements, colored safe outline and optional generic UI obstruction markers.
- Compose: thirds, center, golden ratio, fitted logarithmic golden spiral, triangle, diagonals.
- Formats: simultaneous centered crop boundaries for 11 aspect ratios.
- Grid: rows, columns, margins, gutters; RYSA gold/cyan/white/rose/green color choices, opacity and line thickness.
- Apply to an **empty top video track only**; hide, show and remove the plugin-generated clips based on their media path. No ripple edit or source clip change. Save the transparent TGA separately.

## Load with Adobe UXP Developer Tool

1. Install the official [Adobe UXP Developer Tool](https://developer.adobe.com/premiere/uxp/introduction/essentials/dev-tools/) using Creative Cloud.
2. Open Premiere Pro and enable Developer Mode only if comfortable loading this development plugin; follow Adobe's instructions. This is a development build, not a Marketplace-signed installer.
3. In UXP Developer Tool, choose Add Plugin and select this folder's `manifest.json`.
4. Load the plugin and open **RYSA GUIDE PRO** from Premiere's UXP Plugins menu. Dock it beside the other editing panels.
5. First open a throwaway/copy sequence with a clip and add one empty enabled video track above all footage. Choose a guide mode, then Apply. Verify it covers the entire sequence and that the original clips are unchanged. Hide and Show should affect only RYSA guide clips, and Remove should remove those clips without ripple.

**Export warning:** Premiere's documented public UXP API does not document a native Program Monitor guide-creation method. This build uses imported still media on the timeline, not native non-rendering guides. Click **Hide / export safe** and visually confirm that all overlays are gone before exporting. The generated TGA lives in the plugin's data directory; relink or remove the overlay if the plugin is uninstalled. The app never deletes imported source files.

The adapter rejects occupied top tracks, changed sequence size/duration, and absent active projects. It uses documented Premiere APIs and undoable transactions. It does not auto-save your project. If an unexpected result occurs, use Premiere Undo and verify the timeline before proceeding.

## Test status

Pure layout renderer, TGA alpha/channel order, small PNG previews, geometry, and selected host guard behaviors pass Node tests. Host calls have been simulated, **not tested in a live Premiere installation yet**. Verify on a disposable sequence in each target Premiere build before releasing as stable. The existing browser companion and PNG presets remain available in the repository independently of the native panel.

Official Adobe references:
- [UXP first plugin](https://developer.adobe.com/premiere/uxp/plugins/)
- [Manifest](https://developer.adobe.com/premiere/uxp/plugins/concepts/manifest/)
- [Premiere SequenceEditor](https://developer.adobe.com/premiere/uxp/ppro-reference/classes/sequenceeditor)
- [Premiere VideoClipTrackItem](https://developer.adobe.com/premiere/uxp/ppro-reference/classes/videocliptrackitem)
- [Premiere Project](https://developer.adobe.com/premiere/uxp/ppro-reference/classes/project)
- [UXP storage](https://developer.adobe.com/premiere/uxp/resources/recipes/filesystem-operations/)

Unofficial social UI obstruction markers are approximations and vary by placement and app/device version.
