import { useState } from 'react';
import { Maximize2, X } from 'lucide-react';
import ModalPortal from '../layout/ModalPortal';
import GeometrySvg from './GeometrySvg';
import StatsVisual from './StatsVisual';

export default function CustomVisualRenderer({ type = 'none', payload = {} }) {
  const [expanded, setExpanded] = useState(false);

  if (!type || type === 'none') return null;

  if (type === 'svg_geometry') {
    return <GeometrySvg payload={payload} />;
  }

  if (type === 'svg_stats' || type === 'table') {
    return <StatsVisual type={type} payload={payload} />;
  }

  const renderCustomContent = (large = false) => {
    if (type === 'image_url' && payload?.url) {
      return (
        <img
          src={payload.url}
          alt={payload.caption || 'Recurso visual del ejercicio'}
          className={`${
            large ? 'max-h-[65vh]' : 'max-h-36 sm:max-h-48'
          } w-auto mx-auto rounded-xl object-contain`}
        />
      );
    }

    if (type === 'custom_svg' && payload?.svg) {
      return (
        <div
          className={`${
            large ? 'max-w-lg' : 'max-w-[260px] sm:max-w-[320px]'
          } mx-auto flex items-center justify-center [&>svg]:w-full [&>svg]:h-auto`}
          dangerouslySetInnerHTML={{ __html: payload.svg }}
        />
      );
    }

    if (type === 'custom_html' && payload?.html) {
      return (
        <div className="w-full overflow-x-auto">
          {payload?.css && <style>{payload.css}</style>}
          <div
            className="mx-auto"
            dangerouslySetInnerHTML={{ __html: payload.html }}
          />
        </div>
      );
    }

    return null;
  };

  const content = renderCustomContent(false);
  if (!content) return null;

  return (
    <div className="p-3 rounded-2xl bg-bg relative">
      <button
        type="button"
        onClick={() => setExpanded(true)}
        title="Ampliar recurso"
        aria-label="Ampliar recurso"
        className="absolute top-2 right-2 px-2 py-1 rounded-lg bg-surface/90 hover:bg-surface text-[11px] font-bold text-primary flex items-center gap-1 cursor-pointer shadow-xs z-10"
      >
        <Maximize2 className="w-3 h-3" />
        <span>Ampliar</span>
      </button>

      {content}

      {payload?.caption && (
        <p className="text-[11px] text-muted text-center mt-1.5">{payload.caption}</p>
      )}

      <ModalPortal isOpen={expanded} onClose={() => setExpanded(false)}>
        <div className="px-5 py-3.5 bg-th-subtle border-b border-border flex items-center justify-between">
          <span className="font-extrabold text-sm">Recurso Visual Ampliado</span>
          <button
            type="button"
            onClick={() => setExpanded(false)}
            className="p-1.5 rounded-xl hover:bg-surface cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
        <div className="p-5 space-y-3">
          {renderCustomContent(true)}
          {payload?.caption && (
            <p className="text-xs text-muted text-center">{payload.caption}</p>
          )}
        </div>
      </ModalPortal>
    </div>
  );
}
