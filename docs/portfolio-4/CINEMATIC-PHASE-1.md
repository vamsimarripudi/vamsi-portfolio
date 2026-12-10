# Cinematic portfolio — implementation phase 1

This branch introduces an isolated warm editorial homepage, a self-contained layered vector scene, independent desktop/mobile layout, GSAP matchMedia and ScrollTrigger, finite atmospheric animation with visibility pause, motion preferences, Uiverse-inspired original CSS interactions, and the published Corner feed. Existing app routing, SEO metadata, contact, analytics, EV survey, Track, legal and Corner backend are retained.

The reference is a flattened screenshot; the current layered landscape is original vector artwork and does not identify any person. The production photographic hero, approved portrait, full internal-page visual overhaul, additional GSAP choreography, browser screenshot comparison and measured performance acceptance remain open. Do not claim the visual matches the reference photograph or that deployment passed without browser/build evidence.

Motion uses the existing GSAP dependency, no new packages or CDN. Existing public feed is read with credentials omitted; errors fall back to the Corner link. Project count is the existing project inventory length, not an invented claim. A public image attachment is used for the latest published story if available; no artificial cover is represented as the actual attachment.

Review: npm ci; npm run build; npm run lint; npm test; verify desktop 1440×900, tablet 820×1180, mobile 390×844, keyboard/reduced-motion/save-data, current Corner post link, contact and protected routes. Test actual scroll, landscape on mobile, large text, dark theme, and seasonal decoration before merge.
