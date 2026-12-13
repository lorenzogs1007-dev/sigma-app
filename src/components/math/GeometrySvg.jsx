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
      ? 'w-full max-w-lg h-64 mx-auto text-primary'
      : 'w-full max-w-[290px] sm:max-w-[340px] h-36 sm:h-40 mx-auto text-primary';

    if (shape === 'right_triangle' || shape === 'triangle') {
      return (
        <svg viewBox="0 0 320 155" className={svgCls}>
          {/* Triángulo principal */}
          <polygon
            points="55,122 185,122 55,28"
            fill="currentColor"
            fillOpacity="0.14"
            stroke="currentColor"
            strokeWidth="3"
          />
          {/* Ángulo recto en base izquierda */}
          <polyline
            points="55,108 69,108 69,122"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
          />
          {/* Etiqueta de altura perpendicular a la izquierda */}
          <text
            x="46"
            y="78"
            textAnchor="end"
            fontSize="12"
            fontWeight="800"
            fill="currentColor"
          >
            {labels.height || 'Altura'}
          </text>
          {/* Etiqueta de base inferior */}
          <text
            x="120"
            y="142"
            textAnchor="middle"
            fontSize="12"
            fontWeight="800"
            fill="currentColor"
          >
            {labels.base || 'Base'}
          </text>
          {/* Etiqueta lateral/hipotenusa si se especifica */}
          {labels.side && (
            <text
              x="128"
              y="72"
              fontSize="11"
              fontWeight="700"
              fill="currentColor"
            >
              {labels.side}
            </text>
          )}
        </svg>
      );
    }

    return (
      <svg viewBox="0 0 320 150" className={svgCls}>
        <rect
          x="45"
          y="24"
          width="135"
          height="84"
          rx="6"
          fill="currentColor"
          fillOpacity="0.14"
          stroke="currentColor"
          strokeWidth="3"
        />
        <text
          x="112"
          y="17"
          textAnchor="middle"
          fontSize="12"
          fontWeight="800"
          fill="currentColor"
        >
          {labels.base || 'Base'}
        </text>
        <text
          x="188"
          y="70"
          textAnchor="start"
          fontSize="12"
          fontWeight="800"
          fill="currentColor"
        >
          {labels.height || 'Altura'}
        </text>
      </svg>
    );
  };

  return (
    <div className="w-full p-2.5 rounded-2xl bg-bg relative flex flex-col items-center justify-center">
      <button
        type="button"
        onClick={() => setExpanded(true)}
        title="Ampliar figura"
        aria-label="Ampliar figura"
        className="absolute top-2 right-2 px-2 py-1 rounded-lg bg-surface/90 hover:bg-surface text-[11px] font-bold text-primary flex items-center gap-1 cursor-pointer shadow-xs z-10"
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
