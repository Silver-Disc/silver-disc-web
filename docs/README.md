# Silver Disc — Shatter component

Standalone, framework-independent responsive laptop/phone demo. No founder-page dependencies. 767px media breakpoint, five rotating examples, random initial example and bounded random fracture origins. Current hold: 287.5 ms, lift: 160 ms, fall: 1.02 s.

## Preview
Open index.html through a static HTTP server (or GitHub Pages). Do not open via file:// because modules require HTTP.

## Integrate
Copy the shatter directory into your web project. Load component.css and the Silver Disc typography styles (see index.html). Install html2canvas (1.4.1) or load the CDN script in index.html.

```html
<link rel="stylesheet" href="/shatter/component.css">
<div id="silver-disc-demo"></div>
<script src="https://cdn.jsdelivr.net/npm/html2canvas@1.4.1/dist/html2canvas.min.js"></script>
<script type="module">
import {mountShatter} from '/shatter/component.js';
const demo = mountShatter(document.querySelector('#silver-disc-demo'));
</script>
```

In a framework, mount into a ref after the element exists, pass the imported html2canvas function as {capture: html2canvas}, and call demo.destroy() during unmount. Options: theme ('light' or 'dark'), cases (array of trusted {name,bad,good} HTML strings), capture (html2canvas function). The returned controller exposes insert(), next(), reset(), destroy(). Do not pass untrusted HTML. Styles are scoped to .device-demo; mount owns the host's children.

## Implementation
- component.js: mounting, controls, caching, resize handling
- renderer.js: glass fracture, bounded canvas, physics
- capture.js: pre-crops object-fit images into their actual displayed proportions for capture; falls back gracefully on failed capture
- examples.js: original responsive layouts and externally hosted Unsplash photos
- component.css: device media query and design styling
- index.html: independent preview

Photo sources require CORS and internet access; self-host optimized assets before production. Canvas 2D perspective is still approximate. Visual browser testing is recommended on iOS Safari, Android Chrome and desktop. If capture fails or reduced motion is enabled, the clean view appears without shattering.

## GitHub Pages
This branch is a standalone preview. In Settings → Pages, choose Deploy from a branch, doing-crack, /docs. The component source and preview are in docs/. Do not change an existing production Pages source without coordinating with the site owner.
