# TSRA-LAB Offline Cyber Simulator

A production-ready, simulation-only cinematic hacker dashboard built with Vite, React, and TypeScript. It presents three always-visible modules: Network Recon, Data Extraction, and System Breach Theater, each with distinct animated visuals and local-only fictional activity.

## Safety Note

This app performs no real hacking, scanning, exploitation, packet capture, network activity, or attacks. All scanner visuals, transfer activity, event logs, progress bars, and breach scenes are fictional local simulations rendered in the browser.

## Install

```bash
npm install
```

## Development

```bash
npm run dev
```

Vite will print a local URL, usually `http://localhost:5173/`.

## Build

```bash
npm run build
```

The production output is generated in `dist/`.

## Deployment Notes

Deploy the `dist/` folder to any static hosting provider, CDN, or domain host that supports single-page static sites. No backend, environment variables, databases, or server-side services are required.

For custom domains, point your provider at the static build output and configure fallback routing to `index.html` if your host requires it.
