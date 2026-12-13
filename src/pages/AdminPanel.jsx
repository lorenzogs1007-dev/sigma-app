import { useEffect, useState } from 'react';
import * as XLSX from 'xlsx';
import {
  Plus,
  Users,
  FileQuestion,
  BarChart3,
  FileSpreadsheet,
  Pencil,
  Trash2,
  CheckCircle2,
  Search,
  ShieldAlert,
  UserPlus,
  BrainCircuit,
  ToggleLeft,
  ToggleRight,
  Clock,
  X,
} from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../context/AuthContext';
import SidebarShell from '../components/layout/SidebarShell';
import ModalPortal from '../components/layout/ModalPortal';
import MathRenderer from '../components/math/MathRenderer';

export default function AdminPanel() {
  const { user, profile } = useAuth();
  const isStaff = profile?.role === 'teacher' || profile?.role === 'admin';
  const isAdmin = profile?.role === 'admin';

  const [activeTab, setActiveTab] = useState('resultados');
  const [usersList, setUsersList] = useState([]);
  const [modules, setModules] = useState([]);
  const [questions, setQuestions] = useState([]);
  const [progressRows, setProgressRows] = useState([]);
  const [autonomyRows, setAutonomyRows] = useState([]);
  const [auditLogs, setAuditLogs] = useState([]);
  const [registrationEnabled, setRegistrationEnabled] = useState(true);
  const [togglingReg, setTogglingReg] = useState(false);
  const [loading, setLoading] = useState(true);

  const [searchStudent, setSearchStudent] = useState('');
  const [filterModule, setFilterModule] = useState('all');
  const [filterDateFrom, setFilterDateFrom] = useState('');
  const [bankModuleFilter, setBankModuleFilter] = useState('all');

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [moduleId, setModuleId] = useState(1);
  const [competency, setCompetency] = useState('Interpretación y Representación');
  const [difficulty, setDifficulty] = useState(1);
  const [promptLatex, setPromptLatex] = useState('');
  const [visualType, setVisualType] = useState('none');
  const [optA, setOptA] = useState('');
  const [optB, setOptB] = useState('');
  const [optC, setOptC] = useState('');
  const [optD, setOptD] = useState('');
  const [correctOption, setCorrectOption] = useState('A');
  const [explanation, setExplanation] = useState('');
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState('');

  const [isUserModalOpen, setIsUserModalOpen] = useState(false);
  const [newUsername, setNewUsername] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [newFullName, setNewFullName] = useState('');
  const [newInstitution, setNewInstitution] = useState('Institución Educativa');
  const [newGrade, setNewGrade] = useState('11°');
  const [newRole, setNewRole] = useState('student');
  const [creatingUser, setCreatingUser] = useState(false);
  const [userFeedback, setUserFeedback] = useState('');

  const loadAllAdminData = async () => {
    if (!supabase || !isStaff) {
      setLoading(false);
      return;
    }
    setLoading(true);
    const [
      { data: profs },
      { data: mods },
      { data: qs },
      { data: prog },
      { data: autoData },
      { data: regSetting },
      { data: logs },
    ] = await Promise.all([
      supabase.from('profiles').select('*').order('created_at', { ascending: false }),
      supabase.from('modules').select('*').order('order_index'),
      supabase.from('questions').select('*').order('module_id').order('created_at', { ascending: true }),
      supabase.from('student_progress').select('*').order('answered_at', { ascending: false }).limit(2000),
      supabase.from('autonomy_responses').select('*').order('created_at', { ascending: false }).limit(1500),
      supabase.from('app_settings').select('value').eq('key', 'registration_enabled').maybeSingle(),
      isAdmin
        ? supabase.from('audit_logs').select('*').order('created_at', { ascending: false }).limit(100)
        : Promise.resolve({ data: [] }),
    ]);

    setUsersList(profs || []);
    setModules(mods || []);
    setQuestions(qs || []);
    setProgressRows(prog || []);
    setAutonomyRows(autoData || []);
    if (regSetting?.value && typeof regSetting.value.enabled === 'boolean') {
      setRegistrationEnabled(regSetting.value.enabled);
    }
    setAuditLogs(logs || []);
    setLoading(false);
  };

  useEffect(() => {
    loadAllAdminData();
  }, [isStaff, isAdmin]);

  if (!isStaff) {
    return (
      <SidebarShell>
        <div className="p-10 text-center text-sm font-bold text-red-500">
          Acceso restringido exclusivamente para roles Docente y Administrador.
        </div>
      </SidebarShell>
    );
  }

  const handleToggleRegistration = async () => {
    if (!supabase || !isAdmin || togglingReg) return;
    setTogglingReg(true);
    const nextVal = !registrationEnabled;
    const { error } = await supabase
      .from('app_settings')
      .upsert({ key: 'registration_enabled', value: { enabled: nextVal }, updated_at: new Date().toISOString() });

    setTogglingReg(false);
    if (!error) {
      setRegistrationEnabled(nextVal);
    } else {
      alert('No se pudo actualizar el ajuste: ' + error.message);
    }
  };

  const handleCreateUserSubmit = async (e) => {
    e.preventDefault();
    if (!supabase) return;
    setCreatingUser(true);
    setUserFeedback('');

    const { error } = await supabase.rpc('admin_create_user', {
      p_username: newUsername,
      p_password: newPassword,
      p_full_name: newFullName,
      p_institution: newInstitution,
      p_grade: newGrade,
      p_role: isAdmin ? newRole : 'student',
    });

    setCreatingUser(false);
    if (error) {
      setUserFeedback(`Error: ${error.message}`);
    } else {
      setUserFeedback('Usuario creado correctamente.');
      setNewUsername('');
      setNewPassword('');
      setNewFullName('');
      await loadAllAdminData();
      setTimeout(() => {
        setIsUserModalOpen(false);
        setUserFeedback('');
      }, 800);
    }
  };

  const handleRoleChange = async (targetId, newRoleVal) => {
    if (!supabase || !isAdmin) return;
    const { error } = await supabase
      .from('profiles')
      .update({ role: newRoleVal })
      .eq('id', targetId);

    if (!error) {
      setUsersList((prev) =>
        prev.map((st) => (st.id === targetId ? { ...st, role: newRoleVal } : st))
      );
    } else {
      alert('No se pudo actualizar el rol: ' + error.message);
    }
  };

  const openCreateModal = () => {
    setEditingId(null);
    setModuleId(1);
    setCompetency('Interpretación y Representación');
    setDifficulty(1);
    setPromptLatex('');
    setVisualType('none');
    setOptA('');
    setOptB('');
    setOptC('');
    setOptD('');
    setCorrectOption('A');
    setExplanation('');
    setFeedback('');
    setIsModalOpen(true);
  };

  const openEditModal = (q) => {
    setEditingId(q.id);
    setModuleId(q.module_id);
    setCompetency(q.competency || 'Interpretación y Representación');
    setDifficulty(q.difficulty || 1);
    setPromptLatex(q.prompt_latex || '');
    setVisualType(q.visual_type || 'none');
    const opts = q.options || [];
    setOptA(opts.find((o) => o.id === 'A')?.text || opts[0]?.text || '');
    setOptB(opts.find((o) => o.id === 'B')?.text || opts[1]?.text || '');
    setOptC(opts.find((o) => o.id === 'C')?.text || opts[2]?.text || '');
    setOptD(opts.find((o) => o.id === 'D')?.text || opts[3]?.text || '');
    setCorrectOption(q.correct_option || 'A');
    setExplanation(q.explanation_latex || '');
    setFeedback('');
    setIsModalOpen(true);
  };

  const handleSaveQuestion = async (e) => {
    e.preventDefault();
    if (!supabase) return;
    setSaving(true);
    setFeedback('');

    const payload = {
      module_id: Number(moduleId),
      competency,
      difficulty: Number(difficulty),
      prompt_latex: promptLatex,
      visual_type: visualType,
      options: optA.trim()
        ? [
            { id: 'A', text: optA },
            { id: 'B', text: optB },
            { id: 'C', text: optC },
            { id: 'D', text: optD },
          ]
        : [],
      correct_option: correctOption,
      explanation_latex: explanation,
    };

    const { error } = editingId
      ? await supabase.from('questions').update(payload).eq('id', editingId)
      : await supabase.from('questions').insert({ ...payload, visual_payload: {} });

    setSaving(false);

    if (error) {
      setFeedback(`Error: ${error.message}`);
    } else {
      setFeedback(editingId ? 'Pregunta actualizada.' : 'Pregunta creada en el banco.');
      await loadAllAdminData();
      setTimeout(() => {
        setIsModalOpen(false);
        setFeedback('');
      }, 700);
    }
  };

  const handleDeleteQuestion = async (qId) => {
    if (!supabase || !isAdmin) return;
    if (!window.confirm('¿Eliminar permanentemente esta pregunta del banco?')) return;
    const { error } = await supabase.from('questions').delete().eq('id', qId);
    if (!error) {
      setQuestions((prev) => prev.filter((item) => item.id !== qId));
    } else {
      alert('Error al eliminar: ' + error.message);
    }
  };

  const profileMap = Object.fromEntries(usersList.map((u) => [u.id, u]));

  const filteredProgress = progressRows.filter((row) => {
    const st = profileMap[row.user_id];
    if (filterModule !== 'all' && String(row.module_id) !== filterModule) return false;
    if (filterDateFrom && row.answered_at < filterDateFrom) return false;
    if (searchStudent.trim()) {
      const q = searchStudent.toLowerCase();
      const matchName = (st?.full_name || '').toLowerCase().includes(q);
      const matchEmail = (st?.email || '').toLowerCase().includes(q);
      if (!matchName && !matchEmail) return false;
    }
    return true;
  });

  const formatSeconds = (sec) => {
    if (!sec || sec <= 0) return '0s';
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return m > 0 ? `${m}m ${s}s` : `${s}s`;
  };

  const studentSummaries = usersList
    .filter((u) => {
      if (!searchStudent.trim()) return true;
      const q = searchStudent.toLowerCase();
      return (
        (u.full_name || '').toLowerCase().includes(q) ||
        (u.email || '').toLowerCase().includes(q)
      );
    })
    .map((u) => {
      const rows = filteredProgress.filter((r) => r.user_id === u.id);
      const firstAttempts = rows.filter((r) => (r.attempt_kind || 'first') === 'first');
      const retries = rows.filter((r) => r.attempt_kind === 'retry');
      const correct = rows.filter((r) => r.is_correct).length;
      const totalSeconds = rows.reduce((acc, r) => acc + (Number(r.time_spent_seconds) || 0), 0);
      const avgSeconds = rows.length > 0 ? Math.round(totalSeconds / rows.length) : 0;
      const completedModules = [1, 2, 3, 4, 5].filter(
        (mId) => rows.some((r) => r.module_id === mId && r.is_correct)
      ).length;
      const pct = rows.length > 0 ? Number(((correct / rows.length) * 100).toFixed(1)) : 0;

      return {
        ...u,
        attempts: rows.length,
        firstCount: firstAttempts.length,
        retryCount: retries.length,
        correct,
        accuracy: pct,
        totalSeconds,
        avgSeconds,
        completedModules,
      };
    });

  // Exportación real a archivo Excel (.xlsx) con 3 hojas estructuradas para investigación
  const exportExcelWorkbook = () => {
    const wb = XLSX.utils.book_new();

    // Hoja 1: Consolidado de Avance y Tiempos por Estudiante
    const sheet1Data = studentSummaries.map((s) => ({
      Estudiante: s.full_name,
      Usuario_Correo: s.email,
      Institucion: s.institution,
      Grado: s.grade,
      Rol: s.role,
      Niveles_Completados: `${s.completedModules} de 5`,
      Puntaje_XP: s.xp,
      Total_Intentos: s.attempts,
      Primer_Intento: s.firstCount,
      Reintentos: s.retryCount,
      Aciertos: s.correct,
      Precision_Porcentaje: s.accuracy,
      Tiempo_Total_Segundos: s.totalSeconds,
      Tiempo_Promedio_Por_Reto_Seg: s.avgSeconds,
    }));
    const ws1 = XLSX.utils.json_to_sheet(sheet1Data);
    XLSX.utils.book_append_sheet(wb, ws1, 'Consolidado_Avance');

    // Hoja 2: Detalle de cada Intento y Tiempo
    const sheet2Data = filteredProgress.map((r) => {
      const st = profileMap[r.user_id] || {};
      return {
        Fecha_Hora_UTC: r.answered_at,
        Estudiante: st.full_name || 'N/A',
        Usuario: st.email || r.user_id,
        Modulo_ID: r.module_id,
        Nivel_Dificultad: r.level_number || 1,
        Tipo_Intento: r.attempt_kind || 'first',
        Uso_Guia_Teorica: r.used_guide ? 'Sí' : 'No',
        Respuesta_Ingresada: r.selected_option,
        Resultado: r.is_correct ? 'Correcto' : 'Incorrecto',
        Tiempo_Invertido_Seg: r.time_spent_seconds || 0,
      };
    });
    const ws2 = XLSX.utils.json_to_sheet(sheet2Data);
    XLSX.utils.book_append_sheet(wb, ws2, 'Detalle_Intentos_Tiempos');

    // Hoja 3: Evidencias de Aprendizaje Autónomo (Anexo A)
    const sheet3Data = autonomyRows.map((a) => {
      const st = profileMap[a.user_id] || {};
      return {
        Fecha_Hora_UTC: a.created_at,
        Estudiante: st.full_name || 'N/A',
        Usuario: st.email || a.user_id,
        Modulo_ID: a.module_id,
        Dimension_Autonomia: a.dimension,
        Pregunta_Planteada: a.prompt_text,
        Decision_Estudiante: a.selected_option_label,
      };
    });
    const ws3 = XLSX.utils.json_to_sheet(sheet3Data);
    XLSX.utils.book_append_sheet(wb, ws3, 'Aprendizaje_Autonomo');

    const fileName = `SIGMA_Resultados_Investigacion_${new Date().toISOString().slice(0, 10)}.xlsx`;
    XLSX.writeFile(wb, fileName);
  };

  const filteredQuestions = questions.filter((q) =>
    bankModuleFilter === 'all' ? true : String(q.module_id) === bankModuleFilter
  );

  return (
    <SidebarShell>
      <main className="max-w-6xl mx-auto px-3 sm:px-6 pt-5 pb-12 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h1 className="text-lg sm:text-xl font-black">Panel Docente e Investigación</h1>
            <p className="text-xs text-muted">
              Avance por niveles, medición de tiempos, autonomía (Anexo A) y exportación a Excel.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={exportExcelWorkbook}
              className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-extrabold flex items-center gap-1.5 shadow-sm cursor-pointer"
            >
              <FileSpreadsheet className="w-4 h-4" />
              Exportar Excel (.xlsx)
            </button>
            <button
              type="button"
              onClick={() => {
                setUserFeedback('');
                setIsUserModalOpen(true);
              }}
              className="px-3.5 py-2.5 rounded-xl bg-surface hover:bg-th-subtle border border-border text-text text-xs font-extrabold flex items-center gap-1.5 cursor-pointer"
            >
              <UserPlus className="w-4 h-4 text-primary" />
              Nuevo Usuario
            </button>
            <button
              type="button"
              onClick={openCreateModal}
              className="px-4 py-2.5 rounded-xl bg-primary hover:bg-primary-hover text-white text-xs font-extrabold flex items-center gap-1.5 shadow-sm cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              Nueva Pregunta
            </button>
          </div>
        </div>

        <div className="flex flex-wrap gap-2 border-b border-border pb-2.5 text-xs">
          <button
            type="button"
            onClick={() => setActiveTab('resultados')}
            className={`px-3.5 py-2 rounded-xl font-bold flex items-center gap-1.5 transition-colors ${
              activeTab === 'resultados'
                ? 'bg-primary text-white'
                : 'bg-surface border border-border text-muted hover:text-text'
            }`}
          >
            <BarChart3 className="w-4 h-4" />
            Avance y Tiempos ({filteredProgress.length})
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('autonomia')}
            className={`px-3.5 py-2 rounded-xl font-bold flex items-center gap-1.5 transition-colors ${
              activeTab === 'autonomia'
                ? 'bg-primary text-white'
                : 'bg-surface border border-border text-muted hover:text-text'
            }`}
          >
            <BrainCircuit className="w-4 h-4" />
            Autonomía Anexo A ({autonomyRows.length})
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('banco')}
            className={`px-3.5 py-2 rounded-xl font-bold flex items-center gap-1.5 transition-colors ${
              activeTab === 'banco'
                ? 'bg-primary text-white'
                : 'bg-surface border border-border text-muted hover:text-text'
            }`}
          >
            <FileQuestion className="w-4 h-4" />
            Banco ({questions.length})
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('usuarios')}
            className={`px-3.5 py-2 rounded-xl font-bold flex items-center gap-1.5 transition-colors ${
              activeTab === 'usuarios'
                ? 'bg-primary text-white'
                : 'bg-surface border border-border text-muted hover:text-text'
            }`}
          >
            <Users className="w-4 h-4" />
            Usuarios y Acceso ({usersList.length})
          </button>

          {isAdmin && (
            <button
              type="button"
              onClick={() => setActiveTab('auditoria')}
              className={`px-3.5 py-2 rounded-xl font-bold flex items-center gap-1.5 transition-colors ${
                activeTab === 'auditoria'
                  ? 'bg-primary text-white'
                  : 'bg-surface border border-border text-muted hover:text-text'
              }`}
            >
              <ShieldAlert className="w-4 h-4" />
              Auditoría ({auditLogs.length})
            </button>
          )}
        </div>

        {loading ? (
          <div className="py-16 text-center text-xs text-muted">Cargando datos administrativos...</div>
        ) : activeTab === 'resultados' ? (
          <div className="space-y-4">
            <div className="bg-surface border border-border rounded-2xl p-4 grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs">
              <div>
                <label className="block font-bold mb-1 text-muted">Buscar estudiante</label>
                <div className="relative">
                  <Search className="w-3.5 h-3.5 text-muted absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={searchStudent}
                    onChange={(e) => setSearchStudent(e.target.value)}
                    placeholder="Nombre o código..."
                    className="w-full pl-8 pr-3 py-2 rounded-xl bg-bg border border-border"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold mb-1 text-muted">Módulo</label>
                <select
                  value={filterModule}
                  onChange={(e) => setFilterModule(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-bg border border-border"
                >
                  <option value="all">Todos los módulos</option>
                  {modules.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.code} · {m.title}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block font-bold mb-1 text-muted">Desde fecha</label>
                <input
                  type="date"
                  value={filterDateFrom}
                  onChange={(e) => setFilterDateFrom(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-bg border border-border"
                />
              </div>
            </div>

            <div className="bg-surface border border-border rounded-2xl overflow-hidden">
              <div className="overflow-x-auto max-h-[58vh]">
                <table className="w-full text-xs text-left border-collapse tabular-nums">
                  <thead className="bg-th-subtle text-text font-bold border-b border-border sticky top-0">
                    <tr>
                      <th className="px-4 py-3">Participante</th>
                      <th className="px-4 py-3">Avance Ruta</th>
                      <th className="px-4 py-3 text-right">1er Intento / Reint.</th>
                      <th className="px-4 py-3 text-right">Precisión</th>
                      <th className="px-4 py-3 text-right">Tiempo Total (Prom.)</th>
                      <th className="px-4 py-3 text-right">XP</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {studentSummaries.map((st) => {
                      const routePct = Math.round((st.completedModules / 5) * 100);
                      return (
                        <tr key={st.id} className="hover:bg-th-subtle/50">
                          <td className="px-4 py-2.5">
                            <p className="font-bold">{st.full_name}</p>
                            <p className="text-[11px] text-muted">{st.institution} · {st.grade}</p>
                          </td>
                          <td className="px-4 py-2.5 min-w-[140px]">
                            <div className="flex items-center justify-between text-[11px] font-bold mb-1">
                              <span>{st.completedModules}/5 niveles</span>
                              <span>{routePct}%</span>
                            </div>
                            <div className="w-full h-2 bg-bg rounded-full overflow-hidden">
                              <div
                                className="h-full bg-emerald-500 rounded-full"
                                style={{ width: `${routePct}%` }}
                              />
                            </div>
                          </td>
                          <td className="px-4 py-2.5 text-right font-semibold">
                            {st.firstCount} / {st.retryCount}
                          </td>
                          <td className="px-4 py-2.5 text-right font-bold">
                            {st.correct}/{st.attempts} ({st.accuracy}%)
                          </td>
                          <td className="px-4 py-2.5 text-right font-semibold text-muted">
                            <span className="inline-flex items-center gap-1">
                              <Clock className="w-3 h-3 text-primary" />
                              {formatSeconds(st.totalSeconds)} ({formatSeconds(st.avgSeconds)}/ítem)
                            </span>
                          </td>
                          <td className="px-4 py-2.5 text-right font-black text-primary">{st.xp}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        ) : activeTab === 'autonomia' ? (
          <div className="bg-surface border border-border rounded-2xl overflow-hidden">
            <div className="overflow-x-auto max-h-[58vh]">
              <table className="w-full text-xs text-left border-collapse tabular-nums">
                <thead className="bg-th-subtle text-text font-bold border-b border-border sticky top-0">
                  <tr>
                    <th className="px-4 py-3">Fecha</th>
                    <th className="px-4 py-3">Estudiante</th>
                    <th className="px-4 py-3">Mód.</th>
                    <th className="px-4 py-3">Dimensión</th>
                    <th className="px-4 py-3">Decisión elegida</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {autonomyRows.map((a) => {
                    const st = profileMap[a.user_id];
                    return (
                      <tr key={a.id} className="hover:bg-th-subtle/50">
                        <td className="px-4 py-2.5 whitespace-nowrap text-muted">
                          {new Date(a.created_at).toLocaleString('es-CO')}
                        </td>
                        <td className="px-4 py-2.5 font-bold">{st?.full_name || 'Estudiante'}</td>
                        <td className="px-4 py-2.5 font-bold">M{a.module_id}</td>
                        <td className="px-4 py-2.5 text-primary font-semibold">{a.dimension}</td>
                        <td className="px-4 py-2.5 font-semibold">{a.selected_option_label}</td>
                      </tr>
                    );
                  })}
                  {autonomyRows.length === 0 && (
                    <tr>
                      <td colSpan={5} className="px-4 py-8 text-center text-muted">
                        Aún no hay respuestas de autonomía registradas.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        ) : activeTab === 'banco' ? (
          <div className="space-y-4">
            <div className="flex items-center justify-between gap-3 text-xs">
              <select
                value={bankModuleFilter}
                onChange={(e) => setBankModuleFilter(e.target.value)}
                className="px-3 py-2 rounded-xl bg-surface border border-border font-semibold"
              >
                <option value="all">Todos los módulos ({questions.length} ítems)</option>
                {modules.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.code} · {m.title}
                  </option>
                ))}
              </select>
            </div>

            <div className="bg-surface border border-border rounded-2xl overflow-hidden">
              <div className="overflow-x-auto max-h-[60vh]">
                <table className="w-full text-xs text-left border-collapse tabular-nums">
                  <thead className="bg-th-subtle text-text font-bold border-b border-border sticky top-0">
                    <tr>
                      <th className="px-4 py-3">Mód.</th>
                      <th className="px-4 py-3">Enunciado</th>
                      <th className="px-4 py-3">Recurso</th>
                      <th className="px-4 py-3 text-center">Resp.</th>
                      <th className="px-4 py-3 text-right">Acciones</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {filteredQuestions.map((q) => (
                      <tr key={q.id} className="hover:bg-th-subtle/50">
                        <td className="px-4 py-2.5 font-bold whitespace-nowrap">M{q.module_id}</td>
                        <td className="px-4 py-2.5 max-w-md">
                          <div className="line-clamp-2">
                            <MathRenderer text={q.prompt_latex} />
                          </div>
                        </td>
                        <td className="px-4 py-2.5 text-muted whitespace-nowrap">{q.visual_type}</td>
                        <td className="px-4 py-2.5 text-center font-black text-emerald-500">
                          {q.correct_option}
                        </td>
                        <td className="px-4 py-2.5 text-right whitespace-nowrap space-x-1">
                          <button
                            type="button"
                            onClick={() => openEditModal(q)}
                            title="Editar pregunta"
                            className="p-1.5 rounded-lg bg-th-subtle hover:bg-primary-soft text-primary inline-flex"
                          >
                            <Pencil className="w-3.5 h-3.5" />
                          </button>
                          {isAdmin && (
                            <button
                              type="button"
                              onClick={() => handleDeleteQuestion(q.id)}
                              title="Eliminar pregunta"
                              className="p-1.5 rounded-lg bg-red-500/10 hover:bg-red-500/20 text-red-500 inline-flex"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        ) : activeTab === 'usuarios' ? (
          <div className="space-y-4">
            {isAdmin && (
              <div className="bg-surface border border-border rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                <div>
                  <h2 className="font-extrabold text-sm">Auto-registro de estudiantes en el Login</h2>
                  <p className="text-muted">
                    {registrationEnabled
                      ? 'Activo: cualquier estudiante puede crear su código desde la pantalla de inicio.'
                      : 'Deshabilitado: solo los usuarios creados desde este panel pueden ingresar.'}
                  </p>
                </div>
                <button
                  type="button"
                  disabled={togglingReg}
                  onClick={handleToggleRegistration}
                  className={`px-4 py-2 rounded-xl font-extrabold flex items-center gap-2 self-start sm:self-center transition-colors ${
                    registrationEnabled
                      ? 'bg-emerald-500/15 text-emerald-600 border border-emerald-500/30'
                      : 'bg-red-500/15 text-red-500 border border-red-500/30'
                  }`}
                >
                  {registrationEnabled ? (
                    <>
                      <ToggleRight className="w-5 h-5" />
                      <span>Registro Habilitado</span>
                    </>
                  ) : (
                    <>
                      <ToggleLeft className="w-5 h-5" />
                      <span>Registro Bloqueado</span>
                    </>
                  )}
                </button>
              </div>
            )}

            <div className="bg-surface border border-border rounded-2xl overflow-hidden">
              <div className="overflow-x-auto max-h-[58vh]">
                <table className="w-full text-xs text-left border-collapse tabular-nums">
                  <thead className="bg-th-subtle text-text font-bold border-b border-border sticky top-0">
                    <tr>
                      <th className="px-4 py-3">Nombre</th>
                      <th className="px-4 py-3">Usuario / Correo</th>
                      <th className="px-4 py-3">Institución</th>
                      <th className="px-4 py-3">Rol</th>
                      <th className="px-4 py-3 text-right">XP</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {usersList.map((st) => (
                      <tr key={st.id} className="hover:bg-th-subtle/50">
                        <td className="px-4 py-2.5 font-semibold">{st.full_name}</td>
                        <td className="px-4 py-2.5 text-muted">{st.email}</td>
                        <td className="px-4 py-2.5">
                          {st.institution} ({st.grade})
                        </td>
                        <td className="px-4 py-2.5">
                          {isAdmin ? (
                            <select
                              value={st.role}
                              disabled={st.id === user?.id}
                              onChange={(e) => handleRoleChange(st.id, e.target.value)}
                              className="px-2 py-1 rounded-lg bg-bg border border-border text-xs font-semibold disabled:opacity-60"
                            >
                              <option value="student">Estudiante</option>
                              <option value="teacher">Docente</option>
                              <option value="admin">Admin</option>
                            </select>
                          ) : (
                            <span className="capitalize font-semibold">{st.role}</span>
                          )}
                        </td>
                        <td className="px-4 py-2.5 text-right font-bold text-primary">{st.xp}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        ) : (
          <div className="bg-surface border border-border rounded-2xl overflow-hidden">
            <div className="overflow-x-auto max-h-[60vh]">
              <table className="w-full text-xs text-left border-collapse tabular-nums">
                <thead className="bg-th-subtle text-text font-bold border-b border-border sticky top-0">
                  <tr>
                    <th className="px-4 py-3">Fecha</th>
                    <th className="px-4 py-3">Acción</th>
                    <th className="px-4 py-3">Tabla</th>
                    <th className="px-4 py-3">Detalle</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {auditLogs.map((log) => (
                    <tr key={log.id} className="hover:bg-th-subtle/50">
                      <td className="px-4 py-2.5 whitespace-nowrap text-muted">
                        {new Date(log.created_at).toLocaleString('es-CO')}
                      </td>
                      <td className="px-4 py-2.5 font-bold">{log.action}</td>
                      <td className="px-4 py-2.5">{log.target_table}</td>
                      <td className="px-4 py-2.5 text-muted truncate max-w-xs">
                        {JSON.stringify(log.metadata)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </main>

      {/* Modal Portal para Crear / Editar Pregunta */}
      <ModalPortal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)}>
        <div className="px-5 py-3.5 bg-th-subtle border-b border-border flex items-center justify-between">
          <span className="font-bold text-sm flex items-center gap-1.5">
            <FileQuestion className="w-4 h-4 text-primary" />
            {editingId ? 'Editar Pregunta del Banco' : 'Crear Nueva Pregunta'}
          </span>
          <button onClick={() => setIsModalOpen(false)} className="p-1 rounded hover:bg-surface">
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSaveQuestion} className="p-5 space-y-3 overflow-y-auto text-xs">
          {feedback && (
            <div className="p-2.5 rounded-lg bg-emerald-500/10 text-emerald-600 font-semibold flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4" />
              <span>{feedback}</span>
            </div>
          )}

          <div className="grid grid-cols-3 gap-2.5">
            <div>
              <label className="block font-semibold mb-1">Módulo</label>
              <select
                value={moduleId}
                onChange={(e) => setModuleId(e.target.value)}
                className="w-full px-2.5 py-2 rounded-lg bg-bg border border-border"
              >
                {modules.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.code}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block font-semibold mb-1">Recurso Visual</label>
              <select
                value={visualType}
                onChange={(e) => setVisualType(e.target.value)}
                className="w-full px-2.5 py-2 rounded-lg bg-bg border border-border"
              >
                <option value="none">Texto / LaTeX</option>
                <option value="svg_geometry">Geometría SVG</option>
                <option value="svg_stats">Gráfica SVG</option>
                <option value="table">Tabla</option>
              </select>
            </div>
            <div>
              <label className="block font-semibold mb-1">Dificultad</label>
              <select
                value={difficulty}
                onChange={(e) => setDifficulty(e.target.value)}
                className="w-full px-2.5 py-2 rounded-lg bg-bg border border-border"
              >
                <option value={1}>1 · Reconocer</option>
                <option value={2}>2 · Aplicar</option>
                <option value={3}>3 · Justificar</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block font-semibold mb-1">Competencia Saber 11°</label>
            <select
              value={competency}
              onChange={(e) => setCompetency(e.target.value)}
              className="w-full px-2.5 py-2 rounded-lg bg-bg border border-border"
            >
              <option value="Interpretación y Representación">Interpretación y Representación</option>
              <option value="Formulación y Ejecución">Formulación y Ejecución</option>
              <option value="Argumentación">Argumentación</option>
            </select>
          </div>

          <div>
            <label className="block font-semibold mb-1">Enunciado (usa $...$ para LaTeX)</label>
            <textarea
              required
              rows={3}
              value={promptLatex}
              onChange={(e) => setPromptLatex(e.target.value)}
              placeholder="Ej: Si $x = 4$, calcula $3x + 5$..."
              className="w-full px-3 py-2 rounded-lg bg-bg border border-border"
            />
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <input value={optA} onChange={(e) => setOptA(e.target.value)} placeholder="Opción A (vacío si es numérica)" className="px-3 py-2 rounded-lg bg-bg border border-border" />
            <input value={optB} onChange={(e) => setOptB(e.target.value)} placeholder="Opción B" className="px-3 py-2 rounded-lg bg-bg border border-border" />
            <input value={optC} onChange={(e) => setOptC(e.target.value)} placeholder="Opción C" className="px-3 py-2 rounded-lg bg-bg border border-border" />
            <input value={optD} onChange={(e) => setOptD(e.target.value)} placeholder="Opción D" className="px-3 py-2 rounded-lg bg-bg border border-border" />
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="block font-semibold mb-1">Correcta (A/B/C/D o valor)</label>
              <input
                required
                value={correctOption}
                onChange={(e) => setCorrectOption(e.target.value)}
                placeholder="A o 12000"
                className="w-full px-2.5 py-2 rounded-lg bg-bg border border-border"
              />
            </div>
            <div className="col-span-2">
              <label className="block font-semibold mb-1">Justificación (LaTeX)</label>
              <input
                value={explanation}
                onChange={(e) => setExplanation(e.target.value)}
                placeholder="Explicación paso a paso"
                className="w-full px-3 py-2 rounded-lg bg-bg border border-border"
              />
            </div>
          </div>

          <div className="pt-2 flex justify-end gap-2">
            <button type="button" onClick={() => setIsModalOpen(false)} className="px-3 py-2 rounded-lg border border-border">
              Cancelar
            </button>
            <button type="submit" disabled={saving} className="px-4 py-2 rounded-lg bg-primary text-white font-semibold">
              {saving ? 'Guardando...' : editingId ? 'Actualizar' : 'Guardar'}
            </button>
          </div>
        </form>
      </ModalPortal>

      {/* Modal Portal para Crear Usuario Directamente desde Admin */}
      <ModalPortal isOpen={isUserModalOpen} onClose={() => setIsUserModalOpen(false)}>
        <div className="px-5 py-3.5 bg-th-subtle border-b border-border flex items-center justify-between">
          <span className="font-bold text-sm flex items-center gap-1.5">
            <UserPlus className="w-4 h-4 text-primary" />
            Registrar Nuevo Participante / Docente
          </span>
          <button onClick={() => setIsUserModalOpen(false)} className="p-1 rounded hover:bg-surface">
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleCreateUserSubmit} className="p-5 space-y-3 text-xs">
          {userFeedback && (
            <div className="p-2.5 rounded-lg bg-primary-soft text-primary font-semibold">
              {userFeedback}
            </div>
          )}

          <div>
            <label className="block font-semibold mb-1">Código de usuario (se completará con @sigma.edu.co)</label>
            <input
              type="text"
              required
              value={newUsername}
              onChange={(e) => setNewUsername(e.target.value)}
              placeholder="ej. est01"
              className="w-full px-3 py-2 rounded-lg bg-bg border border-border"
            />
          </div>

          <div>
            <label className="block font-semibold mb-1">Nombre completo</label>
            <input
              type="text"
              required
              value={newFullName}
              onChange={(e) => setNewFullName(e.target.value)}
              placeholder="Nombre y apellidos"
              className="w-full px-3 py-2 rounded-lg bg-bg border border-border"
            />
          </div>

          <div className="grid grid-cols-3 gap-2.5">
            <div className="col-span-2">
              <label className="block font-semibold mb-1">Institución</label>
              <input
                type="text"
                value={newInstitution}
                onChange={(e) => setNewInstitution(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-bg border border-border"
              />
            </div>
            <div>
              <label className="block font-semibold mb-1">Grado</label>
              <select
                value={newGrade}
                onChange={(e) => setNewGrade(e.target.value)}
                className="w-full px-2.5 py-2 rounded-lg bg-bg border border-border"
              >
                <option value="10°">10°</option>
                <option value="11°">11°</option>
                <option value="Docente">Docente</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <div>
              <label className="block font-semibold mb-1">Contraseña breve (mín. 6)</label>
              <input
                type="text"
                required
                minLength={6}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="ej. 123456"
                className="w-full px-3 py-2 rounded-lg bg-bg border border-border"
              />
            </div>
            <div>
              <label className="block font-semibold mb-1">Rol asignado</label>
              <select
                value={newRole}
                disabled={!isAdmin}
                onChange={(e) => setNewRole(e.target.value)}
                className="w-full px-2.5 py-2 rounded-lg bg-bg border border-border disabled:opacity-60"
              >
                <option value="student">Estudiante</option>
                <option value="teacher">Docente</option>
                <option value="admin">Admin</option>
              </select>
            </div>
          </div>

          <div className="pt-2 flex justify-end gap-2">
            <button type="button" onClick={() => setIsUserModalOpen(false)} className="px-3 py-2 rounded-lg border border-border">
              Cancelar
            </button>
            <button type="submit" disabled={creatingUser} className="px-4 py-2 rounded-lg bg-primary text-white font-semibold">
              {creatingUser ? 'Creando...' : 'Crear usuario'}
            </button>
          </div>
        </form>
      </ModalPortal>
    </SidebarShell>
  );
}
