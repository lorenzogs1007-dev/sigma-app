/**
 * Renderizador de Gráficas SVG Estadísticas y Tablas de Frecuencia compactas (tabular-nums)
 */
export default function StatsVisual({ type = 'svg_stats', payload = {} }) {
  const { title = '', bars = [], headers = [], rows = [], caption = '' } = payload;

  if (type === 'table') {
    return (
      <div className="my-3 rounded-xl border border-border overflow-hidden bg-surface">
        {title && (
          <div className="px-3 py-2 bg-th-subtle border-b border-border text-xs font-semibold text-text">
            {title}
          </div>
        )}
        <div className="overflow-x-auto max-h-60">
          <table className="w-full text-xs text-left border-collapse tabular-nums">
            <thead className="bg-th-subtle text-text font-semibold border-b border-border sticky top-0">
              <tr>
                {headers.map((h, i) => (
                  <th key={i} className="px-3 py-2 whitespace-nowrap">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {rows.map((row, rIdx) => (
                <tr key={rIdx} className="hover:bg-th-subtle/50">
                  {row.map((cell, cIdx) => (
                    <td key={cIdx} className="px-3 py-1.5 whitespace-nowrap">
                      {cell}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {caption && <div className="px-3 py-1.5 bg-th-subtle/40 text-[11px] text-muted border-t border-border">{caption}</div>}
      </div>
    );
  }

  // Gráfica de barras SVG responsiva
  const maxVal = Math.max(...bars.map((b) => Number(b.value) || 0), 1);
  const chartHeight = 140;
  const barWidth = 36;
  const gap = 24;
  const svgWidth = Math.max(280, bars.length * (barWidth + gap) + 60);

  return (
    <div className="my-3 p-3 rounded-xl bg-th-subtle border border-border flex flex-col items-center">
      {title && <p className="text-xs font-semibold text-text mb-2">{title}</p>}
      <svg
        viewBox={`0 0 ${svgWidth} 195`}
        className="w-full max-w-[420px] h-auto text-text tabular-nums"
        role="img"
        aria-label={title || 'Gráfica estadística'}
      >
        {/* Eje base */}
        <line x1="35" y1={chartHeight + 15} x2={svgWidth - 15} y2={chartHeight + 15} stroke="currentColor" strokeOpacity="0.3" strokeWidth="1.5" />
        <line x1="35" y1="15" x2="35" y2={chartHeight + 15} stroke="currentColor" strokeOpacity="0.3" strokeWidth="1.5" />

        {bars.map((item, idx) => {
          const val = Number(item.value) || 0;
          const h = Math.round((val / maxVal) * (chartHeight - 15));
          const x = 50 + idx * (barWidth + gap);
          const y = chartHeight + 15 - h;
          return (
            <g key={idx}>
              <rect
                x={x}
                y={y}
                width={barWidth}
                height={h}
                rx="4"
                fill="var(--color-primary)"
                fillOpacity="0.85"
              />
              <text x={x + barWidth / 2} y={y - 5} fill="currentColor" fontSize="11" fontWeight="700" textAnchor="middle">
                {val}
              </text>
              <text x={x + barWidth / 2} y={chartHeight + 32} fill="currentColor" fontSize="11" textAnchor="middle">
                {item.label}
              </text>
            </g>
          );
        })}
      </svg>
      {caption && <p className="mt-1 text-[11px] text-muted text-center">{caption}</p>}
    </div>
  );
}
