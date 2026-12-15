<a href="https://yarijlopez.com/">
  <picture>
    <source media="(prefers-reduced-motion: reduce)" srcset="./assets/static/yari-judith.png">
    <img src="./assets/animated/yari-judith.gif" width="100%" alt="Yari Judith López Ruiz · Software engineering. Open portfolio">
  </picture>
</a>

<p align="center">
  <a href="https://yarijlopez.com/"><strong>yarijlopez.com ↗</strong></a> ·
  <a href="https://yarijlopez.com/cv/yari-judith-lopez-en.pdf">CV (PDF)</a> ·
  <a href="./README.es.md">Español</a>
</p>

I build web applications for finance and project management with **TypeScript and PHP**. I’m also building **NOUS**, a desktop app for coordinating AI agents and reviewing their proposed code changes.

## Selected projects

<a href="https://yarijlopez.com/projects/fincore/"><img align="right" width="25%" src="./assets/static/fincore.webp" alt="FINCORE"></a>

### [FINCORE ↗](https://yarijlopez.com/projects/fincore/)

FINCORE tracks income, expenses and payments. I built an Excel importer that flags errors by row and keeps valid confirmations when someone uploads a corrected file.

`Laravel` `React` `TypeScript` `PostgreSQL`

<br clear="right">

<a href="https://yarijlopez.com/projects/nlts-project-control/"><img align="right" width="25%" src="./assets/static/nlts.webp" alt="NLTS Project Control"></a>

### [NLTS Project Control ↗](https://yarijlopez.com/projects/nlts-project-control/)

To help teams plan deliverables and track time, I built a dashboard with status filters, adapted the Gantt chart for mobile and added batch time entry across multiple dates.

`Next.js` `React` `TypeScript` `Drizzle ORM`

<br clear="right">

**[Engineering lab ↗](https://yarijlopez.com/lab/)** · Use sample data to see what happens when you change an invoice amount or exceed the daily limit for time entries.

## How I work

**Architecture** · I’m building NOUS as a modular monolith with hexagonal architecture. I separated confirmation rules from the Electron dialog so I can test both approval and cancellation without opening a window.

**AI-assisted development** · I compare approaches with Codex and Claude and review changes before merging them. In FINCORE, I tested what would happen if two people saved the same invoice at the same time. Only one record was created.

## Technologies

| Area | Technologies |
| --- | --- |
| Languages | TypeScript · JavaScript · PHP · SQL |
| Frontend | React · Next.js · Astro · Tailwind CSS |
| Backend and data | Laravel · Node.js · Zod · PostgreSQL · Drizzle ORM |
| Desktop and 3D graphics | Electron · WebGL 2 · GLSL |
| Testing and tools | Vitest · PHPUnit · Playwright · Git · Vite · GitHub Actions |

[Experience](https://yarijlopez.com/experience/) · [Contact](https://yarijlopez.com/#contact) · [Static cover](./assets/static/yari-judith.png)
