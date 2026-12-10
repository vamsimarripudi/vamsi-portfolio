# Welcome Ritual — Portfolio 4.1

Homepage-only first-visit native dialog, rendered via React portal and using the existing GSAP runtime (SplitText, timelines, magnetic pointer feedback). The actual portfolio is visible behind the animated backdrop, not a duplicate mockup. Original VM asset, responsive mobile sheet, local-time greeting, coordinated light/dark theme and persisted motion preferences. Close, Escape, primary action, backdrop click, and mobile drag handle dismiss; native modal + keyboard loop, focus return and scrollable small-viewport content.

Session flag: vm_welcome_seen_v1 = 1, written only when shown, with an in-memory fallback. It is not an identifier or consent. No new tracking, network request, cookies, audio, server dependencies or forced animation waiting. Direct project/article/other routes remain uninterrupted.

The existing optional analytics choice is deferred while the welcome is active and offered after dismissal. Neither entering nor closing grants analytics consent; pre-existing consent remains unchanged. Dedicated Playwright acceptance covers four responsive sizes, keyboard trapping, Escape, touch handle, reduced/balanced/minimal modes, reload, deep links, theme, local greeting, zero pre-consent traffic, zoom and short viewports. Other browser suites explicitly exercise or isolate the new entrance so their existing assertions remain meaningful.
