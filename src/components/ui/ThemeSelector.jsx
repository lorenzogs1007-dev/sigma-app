import { Sun, Moon, Palette } from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';

const PALETTES = [
  { id: 'indigo', label: 'Índigo', dot: '#4f46e5' },
  { id: 'emerald', label: 'Esmeralda', dot: '#059669' },
  { id: 'amber', label: 'Ámbar', dot: '#d97706' },
];

export default function ThemeSelector() {
  const { mode, palette, setPalette, toggleMode } = useTheme();

  return (
    <div className="flex items-center gap-1.5 bg-th-subtle border border-border rounded-lg px-2 py-1">
      <Palette className="w-3.5 h-3.5 text-muted hidden sm:block" />
      <div className="flex items-center gap-1">
        {PALETTES.map((p) => (
          <button
            key={p.id}
            type="button"
            title={`Tema ${p.label}`}
            onClick={() => setPalette(p.id)}
            className={`w-4 h-4 rounded-full transition-transform ${
              palette === p.id ? 'scale-125 ring-2 ring-offset-1 ring-text' : 'opacity-70 hover:opacity-100'
            }`}
            style={{ backgroundColor: p.dot }}
          />
        ))}
      </div>
      <div className="h-3.5 w-px bg-border mx-0.5" />
      <button
        type="button"
        onClick={toggleMode}
        title={mode === 'light' ? 'Activar modo oscuro' : 'Activar modo claro'}
        className="p-1 rounded hover:bg-surface text-text transition-colors"
      >
        {mode === 'light' ? <Moon className="w-3.5 h-3.5" /> : <Sun className="w-3.5 h-3.5 text-amber-400" />}
      </button>
    </div>
  );
}
