import katex from 'katex';

/**
 * Renderiza texto mixto con expresiones LaTeX inline ($...$) y en bloque ($$...$$)
 */
export default function MathRenderer({ text = '', className = '' }) {
  if (!text) return null;

  // Divide por bloques $$...$$ o inline $...$ sin saltos de línea literales en regex
  const regex = new RegExp('(\\$\\$[\\s\\S]+?\\$\\$|\\$[^$\\n]+?\\$)', 'g');
  const tokens = String(text).split(regex);

  return (
    <span className={className}>
      {tokens.map((token, idx) => {
        if (token.startsWith('$$') && token.endsWith('$$')) {
          const expr = token.slice(2, -2);
          try {
            const html = katex.renderToString(expr, { displayMode: true, throwOnError: false });
            return <span key={idx} className="block my-2 overflow-x-auto" dangerouslySetInnerHTML={{ __html: html }} />;
          } catch {
            return <code key={idx}>{expr}</code>;
          }
        }
        if (token.startsWith('$') && token.endsWith('$')) {
          const expr = token.slice(1, -1);
          try {
            const html = katex.renderToString(expr, { displayMode: false, throwOnError: false });
            return <span key={idx} dangerouslySetInnerHTML={{ __html: html }} />;
          } catch {
            return <code key={idx}>{expr}</code>;
          }
        }
        return <span key={idx}>{token}</span>;
      })}
    </span>
  );
}
