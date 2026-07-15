# Ahmad — Interactive Upwork Intro Dashboard

An interactive personal-brand dashboard built for screen-recorded video introductions. Pure HTML/CSS/JS — no frameworks, no build step, no dependencies.

## Features

- **Live pipeline simulation** — animated leads flow through a funnel; toggle "Before / After" to seal the leaks and watch booked calls climb
- **Flip cards** for client pain points → solutions
- **Animated KPI counters** with tap-to-reveal details
- **Before/after bar chart** and interactive donut chart (pure SVG, no chart libraries)
- **4-step process stepper** with animated audit checklists
- **35+ CRM modal** with staggered chip animations
- Warm, friendly design system with reduced-motion support

## Run it

No server needed. Just open `index.html` in any modern browser.

To host on GitHub Pages: Settings → Pages → deploy from branch → root.

## Customize

| What | Where |
|---|---|
| KPI numbers | `data-count` attributes in `index.html` |
| Bar chart data | `barData` array in `script.js` |
| Donut segments | `donutData` array in `script.js` |
| Process steps | `stepsData` array in `script.js` |
| CRM list | `crms` array in `script.js` |
| Colors | CSS variables in `:root` in `style.css` |

## Files

```
index.html   — structure & content
style.css    — full design system & animations
script.js    — funnel sim, charts, stepper, modal, toasts
```
