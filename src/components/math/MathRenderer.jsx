import katex from 'katex';

// Renderiza expresiones matemáticas con KaTeX usando $...$ o $$...$$
// Mantiene el texto normal en tipografía recta (not-italic) para evitar cursivas accidentales.
export default function MathRenderer({ text = '', className = '' }) {
  if (!text) return null;

  const parts = String(text).split(/(\$\$[\s\S]*?\$\$|\$[^$\n]+?\$)/g);

  return (
    <span className={`not-italic ${className}`}>
      {parts.map((part, idx) => {
        if (!part) return null;

        if (part.startsWith('$$') && part.endsWith('$$')) {
          const formula = part.slice(2, -2).trim();
          try {
            const html = katex.renderToString(formula, {
              displayMode: true,
              throwOnError: false,
            });
            return (
              <span
                key={idx}
                className="block my-2 overflow-x-auto"
                dangerouslySetInnerHTML={{ __html: html }}
              />
            );
          } catch {
            return <span key={idx} className="block my-2 font-mono">{formula}</span>;
          }
        }

        if (part.startsWith('$') && part.endsWith('$') && part.length > 2) {
          const formula = part.slice(1, -1).trim();
          try {
            const html = katex.renderToString(formula, {
              displayMode: false,
              throwOnError: false,
            });
            return (
              <span
                key={idx}
                className="inline-block align-middle mx-0.5"
                dangerouslySetInnerHTML={{ __html: html }}
              />
            );
          } catch {
            return <span key={idx} className="font-mono">{formula}</span>;
          }
        }

        return (
          <span key={idx} className="not-italic">
            {part}
          </span>
        );
      })}
    </span>
  );
}
