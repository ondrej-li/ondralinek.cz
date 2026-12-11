# Subdomain Reuse Guide — Precision Engineering Spec Sheet

Subdomains (`ai.ondralinek.cz`, `kcna.ondralinek.cz`, `go.ondralinek.cz`, `me.ondralinek.cz`, etc.) can adopt the same design system with minimal per-site markup by reusing:

1. **Stylesheet**: `assets/css/spec.css`
   - Self-contained, zero external dependencies, all tokens defined on `:root`.
   - Provides `.spec-telemetry`, `.spec-header`, `.spec-sheet`, `.spec-section`, `.spec-tick`, `.spec-bar`, `.spec-hero`, `.spec-console`, `.console-output`, `.spec-table` (with mobile card stacking), `.spec-grid-2x2`, and `.spec-footer`.
2. **Shared Hugo Partials**: `layouts/partials/spec/`
   - `spec/telemetry.html` — Top Utility Telemetry Bar
   - `spec/header.html` — Brand + bracketed monospace navigation bar
   - `spec/console.html` — Optional inline `/` command bar + collapsible dark output drawer
   - `spec/footer.html` — Bottom compliance/copyright strip
3. **Interactive Command Bar (optional)**: `assets/js/console.js`
   - Progressive enhancement (<120 lines, zero dependencies, `textContent`-only).
   - Reads a `<script type="application/json" id="spec-manifest">` payload emitted by the page template.

## Minimal Subdomain Page Skeleton

```html
<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>ai.ondralinek.cz — AI &amp; Systems Notes</title>
  <link rel="stylesheet" href="/css/spec.css">
</head>
<body>
  <!-- Include layouts/partials/spec/telemetry.html -->
  <!-- Include layouts/partials/spec/header.html -->
  <main id="main">
    <div class="spec-wrap spec-sheet">
      <section class="spec-section spec-tick">
        <header class="spec-bar"><span>SUBDOMAIN // CONTENT</span></header>
        <!-- Page content -->
      </section>
    </div>
  </main>
  <!-- Include layouts/partials/spec/footer.html -->
</body>
</html>
```
