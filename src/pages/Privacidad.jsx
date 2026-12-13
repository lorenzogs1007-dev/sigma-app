import { Link } from 'react-router-dom';
import { ArrowLeft, ShieldCheck } from 'lucide-react';
import TopBar from '../components/layout/TopBar';

export default function Privacidad() {
  return (
    <div className="min-h-screen bg-bg pb-10">
      <TopBar />
      <main className="max-w-3xl mx-auto px-4 pt-6 space-y-4">
        <Link to="/" className="inline-flex items-center gap-1.5 text-xs font-semibold text-primary hover:underline">
          <ArrowLeft className="w-4 h-4" />
          Volver al inicio
        </Link>

        <div className="bg-surface border border-border rounded-2xl p-6 space-y-4 text-sm leading-relaxed">
          <div className="flex items-center gap-2 text-primary font-extrabold text-lg">
            <ShieldCheck className="w-6 h-6" />
            <h1>Política de Tratamiento de Datos Personales (Ley 1581 de 2012)</h1>
          </div>

          <p className="text-muted text-xs">
            En cumplimiento de la Ley Estatutaria 1581 de 2012 y el Decreto 1377 de 2013 de la República de Colombia,
            la plataforma educativa <strong>SIGMA</strong> informa a estudiantes, docentes e instituciones educativas:
          </p>

          <ul className="list-disc pl-5 space-y-2 text-xs sm:text-sm">
            <li>
              <strong>Finalidad académica:</strong> Los datos recolectados (usuario institucional, nombre, grado y métricas de desempeño)
              se utilizan exclusivamente para el diagnóstico y nivelación de competencias matemáticas Saber 11°.
            </li>
            <li>
              <strong>Minimización de datos:</strong> El acceso estudiantil opera mediante identificadores institucionales
              sin exigir correos personales externos ni datos sensibles.
            </li>
            <li>
              <strong>Seguridad y control de acceso:</strong> Toda la información se almacena bajo políticas de seguridad a nivel
              de fila (Row Level Security), cifrado en tránsito (HTTPS/TLS) y cierre automático de sesión tras 30 minutos de inactividad.
            </li>
            <li>
              <strong>Derechos del titular (Habeas Data):</strong> Los titulares o sus representantes legales pueden solicitar
              la consulta, actualización o supresión de sus registros académicos a través de la coordinación docente.
            </li>
          </ul>
        </div>
      </main>
    </div>
  );
}
