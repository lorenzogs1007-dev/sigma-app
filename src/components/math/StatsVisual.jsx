import { useState } from 'react';
import { Maximize2, X } from 'lucide-react';
import ModalPortal from '../layout/ModalPortal';

export default function StatsVisual({ type = 'svg_stats', payload = {} }) {
  const [expanded, setExpanded] = useState(false);

  const renderContent = (large = false) => {
    if (type === 'table') {
      const headers = payload?.headers || ['Variable', 'Valor'];
      const rows = payload?.rows || [];
      return (
        <div className="overflow-x-auto">
          <table className={`w-full text-left border-collapse tabular-nums ${large ? 'text-sm' : 'text-xs'}`}>
            <thead>
              <tr className="bg-th-subtle text-text font-bold border-b border-border">
                {headers.map((h, i) => (
                  <th key={i} className="px-3 py-2">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {rows.map((r, ri) => (
                <tr key={ri}>
                  {r.map((cell, ci) => (
                    <td key={ci} className="px-3 py-1.5">{cell}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
    }

    const bars = payload?.bars || [];
    const maxVal = Math.max(...bars.map((b) => Number(b.value) || 0), 1);
    const svgCls = large
      ? 'w-full max-w-md h-56 mx-auto text-primary'
      : 'w-full max-w-[260px] sm:max-w-[340px] h-32 sm:h-44 mx-auto text-primary';

    return (
      <svg viewBox="0 0 320 160" className={svgCls}>
        <line x1="36" y1="18" x2="36" y2="128" stroke="currentColor" strokeOpacity="0.35" strokeWidth="2" />
        <line x1="36" y1="128" x2="300" y2="128" stroke="currentColor" strokeOpacity="0.35" strokeWidth="2" />
        {bars.map((bar, idx) => {
          const val = Number(bar.value) || 0;
          const barWidth = Math.min(44, Math.max(22, 180 / Math.max(bars.length, 1)));
          const gap = (240 - bars.length * barWidth) / Math.max(bars.length + 1, 1);
          const x = 36 + gap * (idx + 1) + barWidth * idx;
          const h = Math.max(6, (val / maxVal) * 90);
          const y = 128 - h;

          return (
            <g key={idx}>
              <rect
                x={x}
                y={y}
                width={barWidth}
                height={h}
                rx="6"
                fill="currentColor"
                fillOpacity="0.85"
              />
              <text
                x={x + barWidth / 2}
                y={y - 5}
                textAnchor="middle"
                fontSize="11"
                fontWeight="bold"
                fill="currentColor"
              >
                {val}
              </text>
              <text
                x={x + barWidth / 2}
                y="144"
                textAnchor="middle"
                fontSize="11"
                fill="currentColor"
              >
                {bar.label}
              </text>
            </g>
          );
        })}
      </svg>
    );
  };

  return (
    <div className="my-2 p-3 rounded-2xl bg-bg relative">
      <button
        type="button"
        onClick={() => setExpanded(true)}
        title="Ampliar gráfico"
        aria-label="Ampliar gráfico"
        className="absolute top-2.5 right-2.5 px-2 py-1 rounded-lg bg-surface/90 hover:bg-surface text-[11px] font-bold text-primary flex items-center gap-1 cursor-pointer shadow-xs"
      >
        <Maximize2 className="w-3 h-3" />
        <span>Ampliar</span>
      </button>

      {payload?.title && (
        <p className="text-xs font-extrabold text-center mb-1.5 pr-14">{payload.title}</p>
      )}
      {renderContent(false)}
      {payload?.caption && (
        <p className="text-[11px] text-muted text-center mt-1">{payload.caption}</p>
      )}

      <ModalPortal isOpen={expanded} onClose={() => setExpanded(false)}>
        <div className="px-5 py-3.5 bg-th-subtle border-b border-border flex items-center justify-between">
          <span className="font-extrabold text-sm">{payload?.title || 'Vista Ampliada'}</span>
          <button
            type="button"
            onClick={() => setExpanded(false)}
            className="p-1.5 rounded-xl hover:bg-surface cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
        <div className="p-5 space-y-3">
          {renderContent(true)}
          {payload?.caption && (
            <p className="text-xs text-muted text-center">{payload.caption}</p>
          )}
        </div>
      </ModalPortal>
    </div>
  );
}
