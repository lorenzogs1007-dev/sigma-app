/**
 * Renderizador SVG paramétrico para ejercicios de Geometría Métrica y Espacial
 */
export default function GeometrySvg({ payload = {} }) {
  const { shape = 'right_triangle', labels = {}, caption = '' } = payload;

  return (
    <div className="my-3 p-3 rounded-xl bg-th-subtle border border-border flex flex-col items-center">
      <svg
        viewBox="0 0 320 200"
        className="w-full max-w-[340px] h-auto text-text"
        role="img"
        aria-label={caption || 'Figura geométrica'}
      >
        <defs>
          <pattern id="grid" width="20" height="20" patternUnits="userSpaceOnUse">
            <path d="M 20 0 L 0 0 0 20" fill="none" stroke="currentColor" strokeOpacity="0.08" strokeWidth="1" />
          </pattern>
        </defs>
        <rect width="320" height="200" fill="url(#grid)" rx="8" />

        {shape === 'right_triangle' && (
          <g>
            <polygon
              points="70,160 240,160 70,45"
              fill="var(--color-primary)"
              fillOpacity="0.14"
              stroke="var(--color-primary)"
              strokeWidth="2.5"
            />
            {/* Ángulo recto */}
            <polyline points="70,145 85,145 85,160" fill="none" stroke="var(--color-primary)" strokeWidth="1.8" />
            {/* Etiquetas */}
            <text x="52" y="105" fill="currentColor" fontSize="13" fontWeight="600" textAnchor="end">
              {labels.a || 'a = 6 cm'}
            </text>
            <text x="155" y="180" fill="currentColor" fontSize="13" fontWeight="600" textAnchor="middle">
              {labels.b || 'b = 8 cm'}
            </text>
            <text x="172" y="95" fill="var(--color-primary)" fontSize="13" fontWeight="700" textAnchor="start">
              {labels.c || 'c = ?'}
            </text>
          </g>
        )}

        {shape === 'circle' && (
          <g>
            <circle
              cx="160"
              cy="100"
              r="65"
              fill="var(--color-primary)"
              fillOpacity="0.14"
              stroke="var(--color-primary)"
              strokeWidth="2.5"
            />
            <line
              x1="160"
              y1="100"
              x2="225"
              y2="100"
              stroke="var(--color-primary)"
              strokeWidth="2"
              strokeDasharray="4 3"
            />
            <circle cx="160" cy="100" r="3.5" fill="var(--color-primary)" />
            <text x="192" y="92" fill="currentColor" fontSize="13" fontWeight="600" textAnchor="middle">
              {labels.r || 'r = 5 cm'}
            </text>
          </g>
        )}

        {shape === 'rectangle' && (
          <g>
            <rect
              x="65"
              y="45"
              width="190"
              height="105"
              fill="var(--color-primary)"
              fillOpacity="0.14"
              stroke="var(--color-primary)"
              strokeWidth="2.5"
            />
            <text x="160" y="170" fill="currentColor" fontSize="13" fontWeight="600" textAnchor="middle">
              {labels.base || 'Base = 12 m'}
            </text>
            <text x="52" y="102" fill="currentColor" fontSize="13" fontWeight="600" textAnchor="end">
              {labels.height || 'h = 7 m'}
            </text>
          </g>
        )}
      </svg>
      {caption && <p className="mt-1.5 text-xs text-muted text-center">{caption}</p>}
    </div>
  );
}
