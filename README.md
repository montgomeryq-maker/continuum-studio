# Continuum Studio

Independent creative experiment by Paul Browning, for Nash's AI Brand Design Lead application. A standalone browser-based, rule-driven creative system. No backend or live model is required. The experiment is not affiliated with Nash.

Brand reference: https://www.nash.ai/brand — official downloadable lockups and sample imagery used for demonstration. Original procedural optical field, custom interface, rule-based campaign copy, audit, and ZIP artwork export.

Host Grotesk and Geist Mono are distributed under the included SIL Open Font License notices. All other Nash marks and imagery remain the property of their respective rights holders. This is an application concept, not approved campaign material.

## V2
Eight art directions, six distinct composition studies, nine coordinated formats, twelve CTA presets plus custom and no CTA. Manual positioning and resizing, safe guides, element locking, undo, targeted geometry correction and local raster Brand Inspector. Export individual full-resolution PNGs or a ZIP of all nine formats, the editable brief JSON and audit report.

The Inspector measures sampled pixel palette proximity, chartreuse distribution and global tonal range. Font recognition, brand mark identification, local text contrast, and semantic interpretation require human review or a future vision AI integration. It is not a certification tool. Print formats are RGB raster concepts, not press-ready files.

## V3
Format-specific portrait, card and backdrop compositions; text-only CTAs on physical designs; live hero preview and synchronized study labels. Recompose updates untouched copy, preserves manual edits and CTA, and offers explicit replacement with Undo. The raster Inspector distinguishes palette proximity from a broad, approximate bright yellow-green signal metric (including lighting and compression variation).


## V3.2
Photography and Illustration are collapsible, thumbnail-based art direction groups, with seven distinct choices in each. All fourteen assets are available locally so artwork rendering, crop adjustment, the gallery, inspection and PNG exports remain same-origin. Image directions use a full-bleed composition by default with feathered, theme-aware contrast behind text; manual art geometry remains editable. The coordinated nine-format gallery is a collapsible “09 Formats” section. Editorial direction removed in V3.2.2; the studio uses Host Grotesk and Geist Mono.

Image sources (used for this independent creative concept, not as a claim of original photography or illustration):
- Photography: the five §11 examples at https://www.nash.ai/brand (courier, warehouse, night van, cyclist, aerial rail).
- Supplemental photography: first-mile drone (https://www.nash.ai/assets/first-meter/drone-package-sunrise.jpg) and overhead fulfillment (https://www.nash.ai/assets/verticals/wholesale.webp), both published on Nash's official homepage.
- Illustration: all seven examples from §12 of https://www.nash.ai/brand (Hopper, Van Eyck, Van Gogh, Turner, Raffaëlli, general store engraving, Venice etching).

## V3.3
Recompose explicitly applies objective and audience to the artwork folio even when edited copy is preserved. Replacement is an immediate, undoable action with a status message. Study and format previews use their native aspect ratios, and the gallery opens the selected artboard. The Inspector fingerprints current artwork so earlier measurements are labeled outdated and cannot be exported until refreshed; independent uploaded images remain valid. Manual positioning is bounded by the artboard and CTA text alignment is editable. Campaign export shows the estimated large-download warning, progress per format and final size. Initial rendering depends on core fonts and lockups only; image options load separately.

## V3.3.1
Removed the redundant hero artwork preview and its duplicate rendering. A compact two-column introduction gives the single live artboard priority; the main artboard loading state and all V3.3 interactions remain unchanged.

### Analytics (V3.3.1)
The existing portfolio GoatCounter account receives the canonical page path `/continuum-studio/` and separate events named `continuum-studio/<action>`. Events cover brief recomposition/replacement, selected direction/study/format, gallery opening, manual-edit entry, disruption and resolution, successful local inspections, and generated exports. Each event is emitted at most once per page load, with GoatCounter's normal session deduplication. Export events mean the file was generated and a browser download was initiated, not that the visitor saved it. No copy, uploaded artwork, file names, measurements, geometry, or personal fields are included. The asynchronous analytics script is nonessential; the studio works if it is blocked.
