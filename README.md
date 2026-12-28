# NOTIFY

A modern, lightweight, frontend-only browser notification generator and testing toolkit built with React, Vite, TypeScript, and Tailwind CSS.

## Purpose

**NOTIFY** provides a clean, responsive dark-mode dashboard for developers, QA engineers, and content creators to generate, preview, and test real browser/OS push notifications using the native [Browser Notification API](https://developer.mozilla.org/en-US/docs/Web/API/Notifications_API) without any backend or database.

## Key Features

- **Real Browser / OS Push Notifications**: Native `Notification` API integration with permission status detection (`granted`, `default`, `denied`, `unsupported`) and one-click permission requests.
- **Custom & Template-Driven Payloads**: Define custom titles and messages with dynamic tokens (`{n}`, `{total}`, `{time}`), or choose from categorized templates (Payments, DevOps, Security, Social, Commerce) with `localStorage` persistence.
- **Flexible Dispatch Modes**:
  - **Custom**: Dispatch a single custom title and message repeatedly or once.
  - **Sequential**: Cycle through enabled templates in order.
  - **Random**: Pick randomly from enabled templates on each tick.
- **Cadence & Transport Controls**: Configure delay (in seconds) and total count, with **Start**, **Pause**, **Resume**, **Stop**, and **Send One** controls plus a live countdown and progress bar.
- **Notification Previews & Sim Mode**: Real-time macOS and Windows notification preview cards, an in-app animated toast echo, and a **Sim Mode** toggle for visual-only testing when OS permissions are disabled.
- **Dispatch History**: Chronological delivery log tracking notification status (`Delivered`, `Clicked`, `Dismissed`, `Simulated`, `Failed`) with one-click resend.
- **Studio Fullscreen Mode**: Distraction-free fullscreen stage with ambient dark backdrop and floating transport dock tailored for promotional video recording.

## Tech Stack

- React 19 + TypeScript
- Vite
- Tailwind CSS v4 (`@tailwindcss/vite`)
- Lucide Icons (`lucide-react`)

## Getting Started

```bash
npm install
npm run dev
```

To build for production:

```bash
npm run build
```
