const SVG_ICON = `<svg xmlns="http://www.w3.org/2000/svg" width="128" height="128" viewBox="0 0 128 128">
  <defs>
    <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#6366f1"/>
      <stop offset="100%" stop-color="#8b5cf6"/>
    </linearGradient>
  </defs>
  <rect width="128" height="128" rx="28" fill="#0f1117"/>
  <rect x="6" y="6" width="116" height="116" rx="22" fill="url(#g)" fill-opacity="0.16" stroke="url(#g)" stroke-width="3"/>
  <path d="M64 30c-13.2 0-24 10.8-24 24v15.6l-6.6 10.2A4 4 0 0 0 36.8 86h54.4a4 4 0 0 0 3.4-6.2L88 69.6V54c0-13.2-10.8-24-24-24Z" fill="url(#g)"/>
  <path d="M55 92a9 9 0 0 0 18 0H55Z" fill="#c4b5fd"/>
</svg>`;

export const NOTIFY_ICON_DATA_URI = `data:image/svg+xml;utf8,${encodeURIComponent(SVG_ICON)}`;
