---
name: Jhun Bart Macirin portfolio
description: A dot-matrix display that shows automation running
colors:
  ground: "#000000"
  ink: "#ffffff"
  body: "#b9b9bb"
  quiet: "#8f8f93"
  panel: "#1a1a1c"
  control: "#28282a"
  rule: "#37373a"
  sheet-ground: "#ffffff"
  sheet-ink: "#0b0b0c"
  sheet-body: "#48484c"
  sheet-quiet: "#68686d"
  sheet-panel: "#f1f1f2"
  sheet-control: "#e6e6e8"
  sheet-rule: "#d3d3d6"
typography:
  display:
    fontFamily: "Doto, DotGothic16, monospace"
    fontSize: "clamp(39px, 6.3vw, 94px)"
    fontWeight: 900
    lineHeight: 0.96
    letterSpacing: "-0.04em"
  headline:
    fontFamily: "Doto, DotGothic16, monospace"
    fontSize: "clamp(38px, 5.4vw, 80px)"
    fontWeight: 900
    lineHeight: 1
    letterSpacing: "-0.04em"
  title:
    fontFamily: "Geist, Segoe UI, sans-serif"
    fontSize: "clamp(25px, 2.3vw, 34px)"
    fontWeight: 600
    lineHeight: 1.15
    letterSpacing: "-0.025em"
  body:
    fontFamily: "Geist, Segoe UI, sans-serif"
    fontSize: "17px"
    fontWeight: 400
    lineHeight: 1.6
rounded:
  tile: "16px"
  node: "20px"
  frame: "24px"
  panel: "28px"
  pill: "48px"
components:
  button-primary:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.ground}"
    rounded: "{rounded.pill}"
    padding: "0 26px"
    height: "48px"
  button:
    backgroundColor: "{colors.control}"
    textColor: "{colors.ink}"
    rounded: "{rounded.pill}"
    padding: "0 26px"
    height: "48px"
---

# Design System: Jhun Bart Macirin portfolio

## Overview

**Creative North Star: "The Running Display"**

The page behaves like a dot-matrix display on a black field. Headings and the portrait are made of round dots. Controls are solid pills. The look comes from `ai-runtime.html`, the reference Jhun chose.

**Key Characteristics:**
- Monochrome interface. Screenshots, certificates and photos carry the only colour.
- White sheets take over whole sections: the AI work and the contact close.
- Motion shows something happening: a run, a rearrangement, a portrait assembling.

## Colors

Neutral only. `.sheet` swaps the same token names to their light values, so components work on both grounds.

**The Real Colour Rule.** Do not add an accent colour. If a section needs colour, show real work.

## Typography

**Display:** Doto with rounded dots, for h1 and h2 only. **Text:** Geist for everything else, including h3. Body lines stay under 70 characters.

## Layout

Content width is 88% up to 1360px. Breakpoints: 1000px (menu button, single columns) and 740px (portrait above the headline). Sections are separated by 84 to 152px.

## Elevation & Depth

Flat. Only the floating navigation has a shadow, `0 6px 20px rgb(0 0 0 / .28)`, because it passes over content.

## Shapes

Pills for controls, 16 to 28px radii for surfaces, circles for icon buttons. Dashed outlines mean "not used in this run".

## Components

- **Navigation:** white pill, current section marked with three dots.
- **Dot portrait:** `assets/dots.js` draws `assets/portrait.js`. Regenerate with `node scripts/portrait.mjs`. Dots stretch on drag, ripple on tap, and pour into an icon that matches the button being hovered. Never redraw the face itself.
- **Sample run:** message pills, six nodes and a moving packet. Always labelled as sample data.
- **Shape lanes:** circle, triangle and square travel on one synced timeline for connect, run and check. It loops in view, and scrolling pushes it forward or back.
- **Tool grid:** four 2 by 2 tiles in focus, rearranged with Anime.js Layout. Rotates on its own and steps with scroll. It holds while the list is hovered or focused by keyboard.
- **Expandable rows:** native `details`, one rule above, plus and minus drawn in CSS.

## Do's and Don'ts

### Do:
- **Do** keep content visible without JavaScript, and still under reduced motion.
- **Do** let repeating motion hold on hover and keyboard focus, and stop when offscreen or under reduced motion.

### Don't:
- **Don't** put small labels or numbers above headings.
- **Don't** set body text or h3 in Doto.
- **Don't** present sample runs as client results.
