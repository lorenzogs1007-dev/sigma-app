import { useState } from 'react';
import { Maximize2, X } from 'lucide-react';
import ModalPortal from '../layout/ModalPortal';

export default function GeometrySvg({ payload = {} }) {
  const [expanded, setExpanded] = useState(false);
  const shape = payload?.shape || 'rectangle';
  const labels = payload?.labels || {};
  const caption = payload?.caption || '';

  const renderFigure = (large = false) => {
    const svgCls = large
      ? 'w-full max-w-md h-60 mx-auto text-primary'
      : 'w-full max-w-[230px] sm:max-w-[280px] h-32 sm:h-40 mx-auto text-primary';

    if (shape === 'right_triangle') {
      return (
        <svg viewBox="0 0 260 150" className={svgCls}>
          <polygon
            points="50,125 200,125 50,25"
            fill="currentColor"
            fillOpacity="0.14"
            stroke="currentColor"
            strokeWidth="3"
          />
          <polyline points="50,111 64,111 64,125" fill="none" stroke="currentColor" strokeWidth="2" />
          <text x="36" y="80" textAnchor="end" fontSize="13" fontWeight="bold" fill="currentColor">
            {labels.a || 'a'}
          </text>
          <text x="125" y="143" textAnchor="middle" fontSize="13" fontWeight="bold" fill="currentColor">
            {labels.b || 'b'}
          </text>
          <text x="135" y="68" fontSize="13" fontWeight="bold" fill="currentColor">
            {labels.c || 'c'}
          </text>
        </svg>
      );
    }

    return (
      <svg viewBox="0 0 260 140" className={svgCls}>
        <rect
          x="55"
          y="24"
          width="150"
          height="82"
          rx="6"
          fill="currentColor"
          fillOpacity="0.14"
          stroke="currentColor"
          strokeWidth="3"
        />
        <text x="130" y="18" textAnchor="middle" fontSize="12" fontWeight="bold" fill="currentColor">
          {labels.base || 'Base'}
        </text>
        <text x="214" y="69" textAnchor="start" fontSize="12" fontWeight="bold" fill="currentColor">
          {labels.height || 'Altura'}
        </text>
      </svg>
    );
  };

  return (
    <div className="my-2 p-3 rounded-2xl bg-bg relative">
      <button
        type="button"
        onClick={() => setExpanded(true)}
        title="Ampliar figura"
        aria-label="Ampliar figura"
        className="absolute top-2.5 right-2.5 px-2 py-1 rounded-lg bg-surface/90 hover:bg-surface text-[11px] font-bold text-primary flex items-center gap-1 cursor-pointer shadow-xs"
      >
        <Maximize2 className="w-3 h-3" />
        <span>Ampliar</span>
      </button>

      {renderFigure(false)}
      {caption && <p className="text-[11px] text-muted text-center mt-1">{caption}</p>}

      <ModalPortal isOpen={expanded} onClose={() => setExpanded(false)}>
        <div className="px-5 py-3.5 bg-th-subtle border-b border-border flex items-center justify-between">
          <span className="font-extrabold text-sm">Figura Geométrica</span>
          <button
            type="button"
            onClick={() => setExpanded(false)}
            className="p-1.5 rounded-xl hover:bg-surface cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
        <div className="p-5 space-y-3">
          {renderFigure(true)}
          {caption && <p className="text-xs text-muted text-center">{caption}</p>}
        </div>
      </ModalPortal>
    </div>
  );
}
