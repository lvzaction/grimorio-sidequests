/** Padrões SVG compartilhados (hachura) e a textura de papel por cima de tudo. */
export function Defs() {
  return (
    <svg width="0" height="0" style={{ position: 'absolute' }} aria-hidden focusable="false">
      <defs>
        <pattern id="hachura" width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(35)">
          <line x1="0" y1="0" x2="0" y2="5" stroke="currentColor" strokeWidth="1.1" />
        </pattern>
        <pattern id="hachura-cruzada" width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(35)">
          <line x1="0" y1="0" x2="0" y2="5" stroke="currentColor" strokeWidth="0.9" />
          <line x1="0" y1="0" x2="5" y2="0" stroke="currentColor" strokeWidth="0.9" />
        </pattern>
      </defs>
    </svg>
  )
}

export function Textura() {
  return (
    <div className="textura" aria-hidden>
      <svg width="100%" height="100%" preserveAspectRatio="none">
        <filter id="ruido">
          <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" stitchTiles="stitch" />
          <feColorMatrix values="0 0 0 0 0.35  0 0 0 0 0.25  0 0 0 0 0.12  0 0 0 0.55 0" />
        </filter>
        <filter id="manchas">
          <feTurbulence type="fractalNoise" baseFrequency="0.006" numOctaves="3" seed="7" />
          <feColorMatrix values="0 0 0 0 0.55  0 0 0 0 0.4  0 0 0 0 0.2  0 0 0 0.35 0" />
        </filter>
        <rect width="100%" height="100%" filter="url(#manchas)" />
        <rect width="100%" height="100%" filter="url(#ruido)" />
      </svg>
      <div className="vinheta" />
    </div>
  )
}
