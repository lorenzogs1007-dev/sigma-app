import katex from 'katex';

// Determina si el contenido entre dos signos $ es realmente una fórmula matemática
// o si corresponde a dos precios en moneda (ej. "el lápiz vale $100 y el cuaderno $200")
function isLikelyLatexExpression(inner) {
  const trimmed = inner.trim();
  if (!trimmed) return false;

  // Si empieza con un número monetario y contiene palabras comunes en español con espacios, es texto con precios
  if (/^\d[\d.,]*\s+[a-záéíóúñ]{2,}/i.test(trimmed)) {
    return false;
  }

  // Si contiene comandos LaTeX (rac, 	ext, 	imes, \sqrt, etc.) o superíndices/subíndices/llaves, sí es LaTeX
  if (/[\\^_{}]/.test(trimmed)) {
    return true;
  }

  // Si tiene varias palabras en español separadas por espacios (ej. "100 y el cuaderno"), NO es LaTeX
  const words = trimmed.split(/\s+/);
  if (words.length >= 3 && words.some((w) => /^[a-záéíóúñ]{2,}$/i.test(w))) {
    return false;
  }

  // Expresiones cortas como $x$, $2x + 3 = 11$, $15\%$, $P(A)$, $x = 4$
  if (trimmed.length <= 32 && /^[0-9a-zA-Z\s.,+\-*/=()<>%|:;]+$/.test(trimmed)) {
    return true;
  }

  return false;
}

export default function MathRenderer({ text = '', className = '' }) {
  if (!text) return null;

  const raw = String(text);
  // 1. Separar bloques $$...$$ primero
  const displayChunks = raw.split(/(\$\$[\s\S]*?\$\$)/g);

  return (
    <span className={`not-italic ${className}`}>
      {displayChunks.map((chunk, dIdx) => {
        if (!chunk) return null;

        if (chunk.startsWith('$$') && chunk.endsWith('$$') && chunk.length > 4) {
          const formula = chunk.slice(2, -2).trim();
          try {
            const html = katex.renderToString(formula, {
              displayMode: true,
              throwOnError: false,
            });
            return (
              <span
                key={`d-${dIdx}`}
                className="block my-2 overflow-x-auto max-w-full"
                dangerouslySetInnerHTML={{ __html: html }}
              />
            );
          } catch {
            return (
              <span key={`d-${dIdx}`} className="block my-2 font-mono">
                {formula}
              </span>
            );
          }
        }

        // 2. Procesar inline $...$ verificando que no sea un falso positivo entre dos precios monetarios
        const tokens = [];
        let cursor = 0;
        const regex = /\$([^$\n]+?)\$/g;
        let match;

        while ((match = regex.exec(chunk)) !== null) {
          const fullMatch = match[0];
          const inner = match[1];
          const start = match.index;

          if (isLikelyLatexExpression(inner)) {
            if (start > cursor) {
              tokens.push({ type: 'text', value: chunk.slice(cursor, start) });
            }
            tokens.push({ type: 'math', value: inner.trim() });
            cursor = start + fullMatch.length;
          } else {
            // Falso positivo (ej. "$100 y el cuaderno $"): avanzar solo hasta antes del segundo $ para permitir que el segundo $ se evalúe con el siguiente si aplica
            const nextDollarPos = start + fullMatch.length - 1;
            if (nextDollarPos > cursor) {
              tokens.push({ type: 'text', value: chunk.slice(cursor, nextDollarPos) });
            }
            cursor = nextDollarPos;
            regex.lastIndex = nextDollarPos;
          }
        }

        if (cursor < chunk.length) {
          tokens.push({ type: 'text', value: chunk.slice(cursor) });
        }

        return tokens.map((tok, tIdx) => {
          if (tok.type === 'math') {
            try {
              const html = katex.renderToString(tok.value, {
                displayMode: false,
                throwOnError: false,
              });
              return (
                <span
                  key={`m-${dIdx}-${tIdx}`}
                  className="inline-block align-middle mx-0.5"
                  dangerouslySetInnerHTML={{ __html: html }}
                />
              );
            } catch {
              return (
                <span key={`m-${dIdx}-${tIdx}`} className="font-mono">
                  {tok.value}
                </span>
              );
            }
          }
          return (
            <span key={`t-${dIdx}-${tIdx}`} className="not-italic">
              {tok.value}
            </span>
          );
        });
      })}
    </span>
  );
}
