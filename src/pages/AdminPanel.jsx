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
  Copy,
  Upload,
  FileUp,
  CheckCircle2,
  XCircle,
  Search,
  ShieldAlert,
  UserPlus,
  BrainCircuit,
  ToggleLeft,
  ToggleRight,
  Clock,
  Sliders,
  Layers,
  History,
  Eye,
  X,
} from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../context/AuthContext';
import SidebarShell from '../components/layout/SidebarShell';
import ModalPortal from '../components/layout/ModalPortal';
import MathRenderer from '../components/math/MathRenderer';
import CustomVisualRenderer from '../components/math/CustomVisualRenderer';

const SAMPLE_IMPORT_JSON = JSON.stringify(
  [
    {
      module_id: 1,
      competency: 'Interpretación y Representación',
      difficulty: 1,
      variant_group: 'M1-D1-G99',
      variant_label: 'A',
      prompt_latex: 'Un artículo cuesta $\\$40.000$ y tiene $15\\%$ de descuento. ¿Cuánto dinero se descuenta?',
      visual_type: 'none',
      visual_payload: {},
      options: [
        { id: 'A', text: '$6.000' },
        { id: 'B', text: '$34.000' },
        { id: 'C', text: '$15.000' },
        { id: 'D', text: '$4.000' },
      ],
      correct_option: 'A',
      explanation_latex: '$40.000 \\times 0,15 = 6.000$.',
    },
  ],
  null,
  2
);

export default function AdminPanel() {
  const { user, profile } = useAuth();
  const isStaff = profile?.role === 'teacher' || profile?.role === 'admin';
  const isAdmin = profile?.role === 'admin';

  const [activeTab, setActiveTab] = useState('resultados');
  const [usersList, setUsersList] = useState([]);
  const [modules, setModules] = useState([]);
  const [questions, setQuestions] = useState([]);
  const [progressRows, setProgressRows] = useState([]);
  const [attemptRows, setAttemptRows] = useState([]);
  const [autonomyRows, setAutonomyRows] = useState([]);
  const [auditLogs, setAuditLogs] = useState([]);
  const [registrationEnabled, setRegistrationEnabled] = useState(true);
  const [passingThreshold, setPassingThreshold] = useState(80);
  const [savingThreshold, setSavingThreshold] = useState(false);
  const [togglingReg, setTogglingReg] = useState(false);
  const [loading, setLoading] = useState(true);

  // Inspeccionar detalle de preguntas y respuestas de un intento específico
  const [selectedAttemptDetail, setSelectedAttemptDetail] = useState(null);

  // Gestión de Módulos (Crear / Editar / Activar-Desactivar / Eliminar)
  const [isModModalOpen, setIsModModalOpen] = useState(false);
  const [editingModId, setEditingModId] = useState(null);
  const [modCode, setModCode] = useState('');
  const [modTitle, setModTitle] = useState('');
  const [modCompetency, setModCompetency] = useState('Interpretación y Representación');
  const [modDescription, setModDescription] = useState('');
  const [modActive, setModActive] = useState(false);
  const [savingMod, setSavingMod] = useState(false);

  const [searchStudent, setSearchStudent] = useState('');
  const [filterModule, setFilterModule] = useState('all');
  const [filterDateFrom, setFilterDateFrom] = useState('');
  const [bankModuleFilter, setBankModuleFilter] = useState('all');

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [moduleId, setModuleId] = useState(1);
  const [competency, setCompetency] = useState('Interpretación y Representación');
  const [difficulty, setDifficulty] = useState(1);
  const [variantGroup, setVariantGroup] = useState('');
  const [variantLabel, setVariantLabel] = useState('A');
  const [promptLatex, setPromptLatex] = useState('');
  const [visualType, setVisualType] = useState('none');
  const [visualUrl, setVisualUrl] = useState('');
  const [visualSvg, setVisualSvg] = useState('');
  const [visualHtml, setVisualHtml] = useState('');
  const [visualCss, setVisualCss] = useState('');
  const [visualCaption, setVisualCaption] = useState('');
  const [visualJsonRaw, setVisualJsonRaw] = useState('{}');
  const [optA, setOptA] = useState('');
  const [optB, setOptB] = useState('');
  const [optC, setOptC] = useState('');
  const [optD, setOptD] = useState('');
  const [correctOption, setCorrectOption] = useState('A');
  const [explanation, setExplanation] = useState('');
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState('');

  const [isImportOpen, setIsImportOpen] = useState(false);
  const [importJsonText, setImportJsonText] = useState('');
  const [importing, setImporting] = useState(false);
  const [importFeedback, setImportFeedback] = useState('');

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
      { data: atts },
      { data: autoData },
      { data: regSetting },
      { data: passSetting },
      { data: logs },
    ] = await Promise.all([
      supabase.from('profiles').select('*').order('created_at', { ascending: false }),
      supabase.from('modules').select('*').order('order_index'),
      supabase.from('questions').select('*').order('module_id').order('variant_group').order('created_at', { ascending: true }),
      supabase.from('student_progress').select('*').order('answered_at', { ascending: false }).limit(3000),
      supabase.from('challenge_attempts').select('*').order('created_at', { ascending: false }).limit(1500),
      supabase.from('autonomy_responses').select('*').order('created_at', { ascending: false }).limit(1500),
      supabase.from('app_settings').select('value').eq('key', 'registration_enabled').maybeSingle(),
      supabase.from('app_settings').select('value').eq('key', 'passing_threshold').maybeSingle(),
      isAdmin
        ? supabase.from('audit_logs').select('*').order('created_at', { ascending: false }).limit(100)
        : Promise.resolve({ data: [] }),
    ]);

    setUsersList(profs || []);
    setModules(mods || []);
    setQuestions(qs || []);
    setProgressRows(prog || []);
    setAttemptRows(atts || []);
    setAutonomyRows(autoData || []);
    if (regSetting?.value && typeof regSetting.value.enabled === 'boolean') {
      setRegistrationEnabled(regSetting.value.enabled);
    }
    if (passSetting?.value?.percent) {
      setPassingThreshold(Number(passSetting.value.percent));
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

  // CRUD de Módulos
  const openCreateModuleModal = () => {
    const nextNum = modules.length + 1;
    setEditingModId(null);
    setModCode(`MOD-${String(nextNum).padStart(2, '0')}`);
    setModTitle('');
    setModCompetency('Interpretación y Representación');
    setModDescription('');
    setModActive(false); // Inicia inactivo (en gris) mientras se le cargan preguntas
    setIsModModalOpen(true);
  };

  const openEditModuleModal = (m) => {
    setEditingModId(m.id);
    setModCode(m.code || '');
    setModTitle(m.title || '');
    setModCompetency(m.competency || 'Interpretación y Representación');
    setModDescription(m.description || '');
    setModActive(Boolean(m.is_active));
    setIsModModalOpen(true);
  };

  const handleSaveModule = async (e) => {
    e.preventDefault();
    if (!supabase) return;
    setSavingMod(true);

    if (editingModId) {
      const { error } = await supabase
        .from('modules')
        .update({
          code: modCode.trim(),
          title: modTitle.trim(),
          competency: modCompetency,
          description: modDescription.trim(),
          is_active: modActive,
        })
        .eq('id', editingModId);
      setSavingMod(false);
      if (error) {
        alert('No se pudo actualizar el módulo: ' + error.message);
        return;
      }
    } else {
      const maxOrder = modules.reduce((acc, m) => Math.max(acc, Number(m.order_index) || 0), 0);
      const { error } = await supabase.from('modules').insert({
        code: modCode.trim() || `MOD-${modules.length + 1}`,
        title: modTitle.trim(),
        competency: modCompetency,
        description: modDescription.trim(),
        order_index: maxOrder + 1,
        is_active: modActive,
      });
      setSavingMod(false);
      if (error) {
        alert('No se pudo crear el módulo: ' + error.message);
        return;
      }
    }

    setIsModModalOpen(false);
    await loadAllAdminData();
  };

  const handleToggleModuleActive = async (mod) => {
    if (!supabase) return;
    const nextActive = !mod.is_active;
    const { error } = await supabase
      .from('modules')
      .update({ is_active: nextActive })
      .eq('id', mod.id);
    if (!error) {
      setModules((prev) => prev.map((m) => (m.id === mod.id ? { ...m, is_active: nextActive } : m)));
    } else {
      alert('No se pudo cambiar el estado del módulo: ' + error.message);
    }
  };

  const handleDeleteModule = async (mod) => {
    if (!supabase) return;
    if (!window.confirm(`¿Eliminar el módulo "${mod.title}"? Esto borrará también sus preguntas asociadas.`)) {
      return;
    }
    const { error } = await supabase.from('modules').delete().eq('id', mod.id);
    if (!error) {
      setModules((prev) => prev.filter((m) => m.id !== mod.id));
    } else {
      alert('No se pudo eliminar el módulo: ' + error.message);
    }
  };

  const handleSaveThreshold = async () => {
    if (!supabase) return;
    setSavingThreshold(true);
    const cleanPct = Math.min(100, Math.max(10, Number(passingThreshold) || 80));
    setPassingThreshold(cleanPct);
    const { error } = await supabase
      .from('app_settings')
      .upsert({
        key: 'passing_threshold',
        value: { percent: cleanPct },
        updated_at: new Date().toISOString(),
      });
    setSavingThreshold(false);
    if (error) {
      alert('No se pudo guardar el umbral: ' + error.message);
    }
  };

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

  const populateQuestionForm = (q, asDuplicate = false) => {
    setEditingId(asDuplicate ? null : q.id);
    setModuleId(q.module_id);
    setCompetency(q.competency || 'Interpretación y Representación');
    setDifficulty(q.difficulty || 1);
    const baseGroup = q.variant_group || `M${q.module_id}-D${q.difficulty || 1}-G${Date.now().toString().slice(-3)}`;
    setVariantGroup(baseGroup);
    setVariantLabel(asDuplicate ? (q.variant_label === 'A' ? 'B' : 'C') : q.variant_label || 'A');
    setPromptLatex(q.prompt_latex || '');
    const vType = q.visual_type || 'none';
    const vPay = q.visual_payload || {};
    setVisualType(vType);
    setVisualUrl(vPay.url || '');
    setVisualSvg(vPay.svg || '');
    setVisualHtml(vPay.html || '');
    setVisualCss(vPay.css || '');
    setVisualCaption(vPay.caption || '');
    setVisualJsonRaw(JSON.stringify(vPay, null, 2));

    const opts = q.options || [];
    setOptA(opts.find((o) => o.id === 'A')?.text || opts[0]?.text || '');
    setOptB(opts.find((o) => o.id === 'B')?.text || opts[1]?.text || '');
    setOptC(opts.find((o) => o.id === 'C')?.text || opts[2]?.text || '');
    setOptD(opts.find((o) => o.id === 'D')?.text || opts[3]?.text || '');
    setCorrectOption(q.correct_option || 'A');
    setExplanation(q.explanation_latex || '');
    setFeedback(asDuplicate ? 'Duplicada como nueva variante. Ajusta los valores y guarda.' : '');
    setIsModalOpen(true);
  };

  const openCreateModal = () => {
    const firstModId = modules[0]?.id || 1;
    setEditingId(null);
    setModuleId(firstModId);
    setCompetency('Interpretación y Representación');
    setDifficulty(1);
    setVariantGroup(`M${firstModId}-D1-G${questions.length + 1}`);
    setVariantLabel('A');
    setPromptLatex('');
    setVisualType('none');
    setVisualUrl('');
    setVisualSvg('');
    setVisualHtml('');
    setVisualCss('');
    setVisualCaption('');
    setVisualJsonRaw('{}');
    setOptA('');
    setOptB('');
    setOptC('');
    setOptD('');
    setCorrectOption('A');
    setExplanation('');
    setFeedback('');
    setIsModalOpen(true);
  };

  const handleLocalFileUpload = (e, targetKind) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (targetKind === 'image') {
      if (file.size > 1.5 * 1024 * 1024) {
        alert('Para mantener la app rápida en tabletas, sube imágenes menores a 1.5 MB.');
        return;
      }
      const reader = new FileReader();
      reader.onload = () => {
        setVisualUrl(String(reader.result || ''));
      };
      reader.readAsDataURL(file);
    } else if (targetKind === 'svg') {
      const reader = new FileReader();
      reader.onload = () => {
        setVisualSvg(String(reader.result || ''));
      };
      reader.readAsText(file, 'utf-8');
    } else if (targetKind === 'html') {
      const reader = new FileReader();
      reader.onload = () => {
        setVisualHtml(String(reader.result || ''));
      };
      reader.readAsText(file, 'utf-8');
    }
  };

  const buildVisualPayload = () => {
    if (visualType === 'none') return {};
    if (visualType === 'image_url') {
      return { url: visualUrl.trim(), caption: visualCaption.trim() };
    }
    if (visualType === 'custom_svg') {
      return { svg: visualSvg, caption: visualCaption.trim() };
    }
    if (visualType === 'custom_html') {
      return { html: visualHtml, css: visualCss, caption: visualCaption.trim() };
    }
    try {
      return JSON.parse(visualJsonRaw || '{}');
    } catch {
      return {};
    }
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
      variant_group: variantGroup.trim() || `M${moduleId}-D${difficulty}-G${Date.now().toString().slice(-3)}`,
      variant_label: variantLabel.trim() || 'A',
      prompt_latex: promptLatex,
      visual_type: visualType,
      visual_payload: buildVisualPayload(),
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
      : await supabase.from('questions').insert(payload);

    setSaving(false);

    if (error) {
      setFeedback(`Error: ${error.message}`);
    } else {
      setFeedback(editingId ? 'Pregunta actualizada.' : 'Variante guardada en el banco.');
      await loadAllAdminData();
      setTimeout(() => {
        setIsModalOpen(false);
        setFeedback('');
      }, 700);
    }
  };

  const handleImportJsonSubmit = async (e) => {
    e.preventDefault();
    if (!supabase) return;
    setImporting(true);
    setImportFeedback('');

    try {
      const parsed = JSON.parse(importJsonText);
      const list = Array.isArray(parsed) ? parsed : [parsed];
      if (list.length === 0) throw new Error('El arreglo JSON está vacío.');

      const rowsToInsert = list.map((item, idx) => ({
        module_id: Number(item.module_id || 1),
        competency: item.competency || 'Interpretación y Representación',
        difficulty: Number(item.difficulty || 1),
        variant_group: item.variant_group || `IMP-M${item.module_id || 1}-${idx + 1}`,
        variant_label: item.variant_label || 'A',
        prompt_latex: item.prompt_latex || '',
        visual_type: item.visual_type || 'none',
        visual_payload: item.visual_payload || {},
        options: Array.isArray(item.options) ? item.options : [],
        correct_option: String(item.correct_option || 'A'),
        explanation_latex: item.explanation_latex || '',
      }));

      const { error } = await supabase.from('questions').insert(rowsToInsert);
      if (error) throw error;

      setImportFeedback(`✓ Se importaron ${rowsToInsert.length} preguntas correctamente.`);
      setImportJsonText('');
      await loadAllAdminData();
      setTimeout(() => {
        setIsImportOpen(false);
        setImportFeedback('');
      }, 1000);
    } catch (err) {
      setImportFeedback(`Error al importar JSON: ${err.message}`);
    } finally {
      setImporting(false);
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
  const moduleMap = Object.fromEntries(modules.map((m) => [m.id, m]));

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

  const filteredAttempts = attemptRows.filter((att) => {
    const st = profileMap[att.user_id];
    if (filterModule !== 'all' && String(att.module_id) !== filterModule) return false;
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

  const activeModuleIds = modules.filter((m) => m.is_active !== false).map((m) => m.id);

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
      const denom = firstAttempts.length > 0 ? firstAttempts.length : rows.length;
      const numer =
        firstAttempts.length > 0
          ? firstAttempts.filter((r) => r.is_correct).length
          : rows.filter((r) => r.is_correct).length;
      const retries = rows.filter((r) => r.attempt_kind === 'retry');
      const totalSeconds = rows.reduce((acc, r) => acc + (Number(r.time_spent_seconds) || 0), 0);
      const avgSeconds = rows.length > 0 ? Math.round(totalSeconds / rows.length) : 0;

      const completedModules = activeModuleIds.filter((mId) => {
        const passedInAttempt = attemptRows.some(
          (a) => a.user_id === u.id && a.module_id === mId && a.passed
        );
        if (passedInAttempt) return true;
        const modFirst = firstAttempts.filter((r) => r.module_id === mId);
        const modRows = modFirst.length > 0 ? modFirst : rows.filter((r) => r.module_id === mId);
        if (modRows.length === 0) return false;
        const modOk = modRows.filter((r) => r.is_correct).length;
        return Math.round((modOk / modRows.length) * 100) >= passingThreshold;
      }).length;

      const firstTryPct = denom > 0 ? Number(((numer / denom) * 100).toFixed(1)) : 0;

      return {
        ...u,
        attempts: rows.length,
        firstCount: denom,
        firstCorrect: numer,
        firstTryPct,
        retryCount: retries.length,
        totalSeconds,
        avgSeconds,
        completedModules,
        totalActiveMods: Math.max(activeModuleIds.length, 1),
      };
    });

  const exportExcelWorkbook = () => {
    const wb = XLSX.utils.book_new();

    const sheet1Data = studentSummaries.map((s) => ({
      Estudiante: s.full_name,
      Usuario_Correo: s.email,
      Institucion: s.institution,
      Grado: s.grade,
      Rol: s.role,
      Retos_Superados_Meta: `${s.completedModules} de ${s.totalActiveMods}`,
      Puntaje_XP: s.xp,
      Primer_Intento_Total: s.firstCount,
      Primer_Intento_Aciertos: s.firstCorrect,
      Precision_Sin_Repeticion_Pct: s.firstTryPct,
      Umbral_Docente_Pct: passingThreshold,
      Reintentos: s.retryCount,
      Tiempo_Total_Segundos: s.totalSeconds,
      Tiempo_Promedio_Por_Item_Seg: s.avgSeconds,
    }));
    XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(sheet1Data), 'Consolidado_Avance');

    const sheet2Data = [];
    filteredAttempts.forEach((att) => {
      const st = profileMap[att.user_id] || {};
      const mod = moduleMap[att.module_id] || {};
      const items = Array.isArray(att.answers_detail) ? att.answers_detail : [];
      items.forEach((item, idx) => {
        sheet2Data.push({
          Fecha_Intento: att.created_at,
          Estudiante: st.full_name || 'N/A',
          Usuario: st.email || att.user_id,
          Modulo: mod.title || `Módulo ${att.module_id}`,
          Intento_Num: att.attempt_number || 1,
          Estado_Intento: att.status === 'exited' ? 'Salió antes de terminar' : 'Completado',
          Pregunta_Num: idx + 1,
          Enunciado: item.prompt,
          Respuesta_Estudiante: item.selectedText || item.selectedOption,
          Respuesta_Correcta: item.correctOption,
          Resultado: item.isCorrect ? 'Correcto' : 'Incorrecto',
        });
      });
    });
    XLSX.utils.book_append_sheet(
      wb,
      XLSX.utils.json_to_sheet(sheet2Data.length ? sheet2Data : [{ Nota: 'Sin intentos registrados aún' }]),
      'Intentos_Y_Respuestas'
    );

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
    XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(sheet3Data), 'Aprendizaje_Autonomo');

    XLSX.writeFile(wb, `SIGMA_Resultados_${new Date().toISOString().slice(0, 10)}.xlsx`);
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
              Módulos y niveles, variantes isomórficas, historial de intentos y exportación.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={exportExcelWorkbook}
              className="px-3.5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-extrabold flex items-center gap-1.5 shadow-sm cursor-pointer"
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
              onClick={() => {
                setImportFeedback('');
                setIsImportOpen(true);
              }}
              className="px-3.5 py-2.5 rounded-xl bg-surface hover:bg-th-subtle border border-border text-text text-xs font-extrabold flex items-center gap-1.5 cursor-pointer"
            >
              <Upload className="w-4 h-4 text-primary" />
              Importar JSON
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

        {/* Umbral por reto */}
        <div className="bg-surface border border-border rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-2.5">
            <Sliders className="w-4 h-4 text-primary shrink-0" />
            <div>
              <p className="font-extrabold">Requisito por reto para avanzar al siguiente nivel (sin repetición)</p>
              <p className="text-muted">
                Porcentaje mínimo de aciertos en el primer intento dentro de cada reto para desbloquear el siguiente.
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 self-start sm:self-center">
            <input
              type="number"
              min={10}
              max={100}
              step={5}
              value={passingThreshold}
              onChange={(e) => setPassingThreshold(e.target.value)}
              className="w-20 px-3 py-2 rounded-xl bg-bg border border-border font-black text-center tabular-nums"
            />
            <span className="font-bold">%</span>
            <button
              type="button"
              disabled={savingThreshold}
              onClick={handleSaveThreshold}
              className="px-3.5 py-2 rounded-xl bg-primary hover:bg-primary-hover text-white font-extrabold cursor-pointer"
            >
              {savingThreshold ? 'Guardando...' : 'Aplicar'}
            </button>
          </div>
        </div>

        {/* Pestañas */}
        <div className="flex flex-wrap gap-2 border-b border-border pb-2.5 text-xs">
          <button
            type="button"
            onClick={() => setActiveTab('resultados')}
            className={`px-3.5 py-2 rounded-xl font-bold flex items-center gap-1.5 transition-colors cursor-pointer ${
              activeTab === 'resultados'
                ? 'bg-primary text-white'
                : 'bg-surface border border-border text-muted hover:text-text'
            }`}
          >
            <BarChart3 className="w-4 h-4" />
            Consolidado ({studentSummaries.length})
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('intentos')}
            className={`px-3.5 py-2 rounded-xl font-bold flex items-center gap-1.5 transition-colors cursor-pointer ${
              activeTab === 'intentos'
                ? 'bg-primary text-white'
                : 'bg-surface border border-border text-muted hover:text-text'
            }`}
          >
            <History className="w-4 h-4" />
            Intentos y Respuestas ({filteredAttempts.length})
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('modulos')}
            className={`px-3.5 py-2 rounded-xl font-bold flex items-center gap-1.5 transition-colors cursor-pointer ${
              activeTab === 'modulos'
                ? 'bg-primary text-white'
                : 'bg-surface border border-border text-muted hover:text-text'
            }`}
          >
            <Layers className="w-4 h-4" />
            Módulos / Niveles ({modules.length})
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('banco')}
            className={`px-3.5 py-2 rounded-xl font-bold flex items-center gap-1.5 transition-colors cursor-pointer ${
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
            onClick={() => setActiveTab('autonomia')}
            className={`px-3.5 py-2 rounded-xl font-bold flex items-center gap-1.5 transition-colors cursor-pointer ${
              activeTab === 'autonomia'
                ? 'bg-primary text-white'
                : 'bg-surface border border-border text-muted hover:text-text'
            }`}
          >
            <BrainCircuit className="w-4 h-4" />
            Autonomía ({autonomyRows.length})
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('usuarios')}
            className={`px-3.5 py-2 rounded-xl font-bold flex items-center gap-1.5 transition-colors cursor-pointer ${
              activeTab === 'usuarios'
                ? 'bg-primary text-white'
                : 'bg-surface border border-border text-muted hover:text-text'
            }`}
          >
            <Users className="w-4 h-4" />
            Usuarios ({usersList.length})
          </button>

          {isAdmin && (
            <button
              type="button"
              onClick={() => setActiveTab('auditoria')}
              className={`px-3.5 py-2 rounded-xl font-bold flex items-center gap-1.5 transition-colors cursor-pointer ${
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
                      <th className="px-4 py-3 text-right">Sin Repetición (Meta {passingThreshold}%)</th>
                      <th className="px-4 py-3 text-right">Reintentos</th>
                      <th className="px-4 py-3 text-right">Tiempo Total</th>
                      <th className="px-4 py-3 text-right">XP</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {studentSummaries.map((st) => {
                      const routePct = Math.round((st.completedModules / st.totalActiveMods) * 100);
                      const meetsGoal = st.firstTryPct >= passingThreshold;
                      return (
                        <tr key={st.id} className="hover:bg-th-subtle/50">
                          <td className="px-4 py-2.5">
                            <p className="font-bold">{st.full_name}</p>
                            <p className="text-[11px] text-muted">{st.institution} · {st.grade}</p>
                          </td>
                          <td className="px-4 py-2.5 min-w-[140px]">
                            <div className="flex items-center justify-between text-[11px] font-bold mb-1">
                              <span>{st.completedModules}/{st.totalActiveMods} retos</span>
                              <span>{routePct}%</span>
                            </div>
                            <div className="w-full h-2 bg-bg rounded-full overflow-hidden">
                              <div
                                className="h-full bg-emerald-500 rounded-full"
                                style={{ width: `${routePct}%` }}
                              />
                            </div>
                          </td>
                          <td className="px-4 py-2.5 text-right font-bold">
                            <span className={meetsGoal ? 'text-emerald-500' : 'text-amber-500'}>
                              {st.firstCorrect}/{st.firstCount} ({st.firstTryPct}%)
                            </span>
                          </td>
                          <td className="px-4 py-2.5 text-right font-semibold">{st.retryCount}</td>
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
        ) : activeTab === 'intentos' ? (
          /* HISTORIAL DE INTENTOS CON INSPECCIÓN DE PREGUNTA Y RESPUESTA DEL ESTUDIANTE */
          <div className="space-y-4">
            <div className="bg-surface border border-border rounded-2xl p-4 flex flex-col sm:flex-row gap-2.5 text-xs">
              <div className="flex-1">
                <input
                  type="text"
                  value={searchStudent}
                  onChange={(e) => setSearchStudent(e.target.value)}
                  placeholder="Filtrar por estudiante..."
                  className="w-full px-3 py-2 rounded-xl bg-bg border border-border"
                />
              </div>
              <select
                value={filterModule}
                onChange={(e) => setFilterModule(e.target.value)}
                className="px-3 py-2 rounded-xl bg-bg border border-border"
              >
                <option value="all">Todos los módulos</option>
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
                      <th className="px-4 py-3">Fecha</th>
                      <th className="px-4 py-3">Estudiante</th>
                      <th className="px-4 py-3">Módulo / Reto</th>
                      <th className="px-4 py-3">Intento</th>
                      <th className="px-4 py-3">Resultado</th>
                      <th className="px-4 py-3 text-right">Preguntas</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {filteredAttempts.map((att) => {
                      const st = profileMap[att.user_id];
                      const mod = moduleMap[att.module_id];
                      return (
                        <tr key={att.id} className="hover:bg-th-subtle/50">
                          <td className="px-4 py-2.5 text-muted whitespace-nowrap">
                            {new Date(att.created_at).toLocaleString('es-CO')}
                          </td>
                          <td className="px-4 py-2.5 font-bold">{st?.full_name || 'Estudiante'}</td>
                          <td className="px-4 py-2.5">{mod?.title || `Módulo ${att.module_id}`}</td>
                          <td className="px-4 py-2.5">
                            <span className="font-extrabold">#{att.attempt_number || 1}</span>{' '}
                            <span className="text-[11px] text-muted">
                              ({att.status === 'exited' ? 'Salió antes de cerrar' : 'Completado'})
                            </span>
                          </td>
                          <td className="px-4 py-2.5 font-extrabold">
                            <span className={att.passed ? 'text-emerald-500' : 'text-amber-500'}>
                              {att.correct_count}/{att.total_count} ({att.score_pct}%)
                            </span>
                          </td>
                          <td className="px-4 py-2.5 text-right">
                            <button
                              type="button"
                              onClick={() => setSelectedAttemptDetail({ ...att, studentName: st?.full_name, moduleTitle: mod?.title })}
                              className="px-3 py-1.5 rounded-lg bg-primary-soft text-primary font-extrabold inline-flex items-center gap-1 hover:bg-primary/20 cursor-pointer"
                            >
                              <Eye className="w-3.5 h-3.5" />
                              <span>Ver respuestas</span>
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                    {filteredAttempts.length === 0 && (
                      <tr>
                        <td colSpan={6} className="px-4 py-8 text-center text-muted">
                          Los intentos se guardan al finalizar un reto o al salir tras responder preguntas.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        ) : activeTab === 'modulos' ? (
          /* GESTIÓN DE MÓDULOS Y NIVELES (CREAR, RENOMBRAR, ACTIVAR/DESACTIVAR EN GRIS, ELIMINAR) */
          <div className="space-y-4">
            <div className="flex items-center justify-between gap-3">
              <p className="text-xs text-muted">
                Los módulos desactivados aparecen en <strong>gris</strong> en la ruta y quedan ocultos para los estudiantes mientras cargas sus preguntas.
              </p>
              <button
                type="button"
                onClick={openCreateModuleModal}
                className="px-4 py-2 rounded-xl bg-primary hover:bg-primary-hover text-white text-xs font-extrabold flex items-center gap-1.5 cursor-pointer shrink-0"
              >
                <Plus className="w-4 h-4" />
                <span>Nuevo Módulo / Nivel</span>
              </button>
            </div>

            <div className="bg-surface border border-border rounded-2xl overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-xs text-left border-collapse tabular-nums">
                  <thead className="bg-th-subtle text-text font-bold border-b border-border">
                    <tr>
                      <th className="px-4 py-3">Orden</th>
                      <th className="px-4 py-3">Código</th>
                      <th className="px-4 py-3">Nombre del Módulo</th>
                      <th className="px-4 py-3">Preguntas</th>
                      <th className="px-4 py-3">Estado</th>
                      <th className="px-4 py-3 text-right">Acciones</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {modules.map((m, idx) => {
                      const qCount = questions.filter((q) => q.module_id === m.id).length;
                      return (
                        <tr key={m.id} className={!m.is_active ? 'opacity-65 bg-bg/50' : 'hover:bg-th-subtle/50'}>
                          <td className="px-4 py-3 font-black">Nivel {idx + 1}</td>
                          <td className="px-4 py-3 font-bold text-primary">{m.code}</td>
                          <td className="px-4 py-3">
                            <p className="font-extrabold">{m.title}</p>
                            <p className="text-[11px] text-muted">{m.competency}</p>
                          </td>
                          <td className="px-4 py-3 font-bold">{qCount} ítems</td>
                          <td className="px-4 py-3">
                            <button
                              type="button"
                              onClick={() => handleToggleModuleActive(m)}
                              className={`px-2.5 py-1 rounded-lg font-extrabold inline-flex items-center gap-1.5 cursor-pointer ${
                                m.is_active
                                  ? 'bg-emerald-500/15 text-emerald-500'
                                  : 'bg-zinc-500/20 text-zinc-400'
                              }`}
                            >
                              {m.is_active ? (
                                <>
                                  <ToggleRight className="w-4 h-4" />
                                  <span>Activo</span>
                                </>
                              ) : (
                                <>
                                  <ToggleLeft className="w-4 h-4" />
                                  <span>Inactivo (Gris)</span>
                                </>
                              )}
                            </button>
                          </td>
                          <td className="px-4 py-3 text-right whitespace-nowrap space-x-1">
                            <button
                              type="button"
                              onClick={() => openEditModuleModal(m)}
                              title="Editar nombre y detalles"
                              className="p-1.5 rounded-lg bg-th-subtle hover:bg-primary-soft text-primary inline-flex cursor-pointer"
                            >
                              <Pencil className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeleteModule(m)}
                              title="Eliminar módulo"
                              className="p-1.5 rounded-lg bg-red-500/10 hover:bg-red-500/20 text-red-500 inline-flex cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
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
                      <th className="px-4 py-3">Grupo / Variante</th>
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
                        <td className="px-4 py-2.5 whitespace-nowrap">
                          <span className="px-2 py-0.5 rounded-md bg-primary-soft text-primary font-extrabold text-[11px]">
                            {q.variant_group || 'Sin grupo'} · Var. {q.variant_label || 'A'}
                          </span>
                        </td>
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
                            onClick={() => populateQuestionForm(q, true)}
                            title="Duplicar como nueva variante"
                            className="p-1.5 rounded-lg bg-amber-500/10 hover:bg-amber-500/20 text-amber-500 inline-flex cursor-pointer"
                          >
                            <Copy className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => populateQuestionForm(q, false)}
                            title="Editar pregunta"
                            className="p-1.5 rounded-lg bg-th-subtle hover:bg-primary-soft text-primary inline-flex cursor-pointer"
                          >
                            <Pencil className="w-3.5 h-3.5" />
                          </button>
                          {isAdmin && (
                            <button
                              type="button"
                              onClick={() => handleDeleteQuestion(q.id)}
                              title="Eliminar pregunta"
                              className="p-1.5 rounded-lg bg-red-500/10 hover:bg-red-500/20 text-red-500 inline-flex cursor-pointer"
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
                </tbody>
              </table>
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

      {/* MODAL DETALLE DE PREGUNTAS Y RESPUESTAS DE UN INTENTO */}
      <ModalPortal isOpen={Boolean(selectedAttemptDetail)} onClose={() => setSelectedAttemptDetail(null)}>
        <div className="px-5 py-3.5 bg-th-subtle border-b border-border flex items-center justify-between">
          <div>
            <p className="font-extrabold text-sm">
              {selectedAttemptDetail?.studentName || 'Estudiante'} · Intento #{selectedAttemptDetail?.attempt_number || 1}
            </p>
            <p className="text-[11px] text-muted">
              {selectedAttemptDetail?.moduleTitle} · {selectedAttemptDetail?.score_pct}%
            </p>
          </div>
          <button onClick={() => setSelectedAttemptDetail(null)} className="p-1 rounded hover:bg-surface cursor-pointer">
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 overflow-y-auto space-y-3 text-xs max-h-[70vh]">
          {(selectedAttemptDetail?.answers_detail || []).map((item, idx) => (
            <div
              key={idx}
              className={`p-3.5 rounded-2xl border space-y-1.5 ${
                item.isCorrect
                  ? 'border-emerald-500/35 bg-emerald-500/10'
                  : 'border-rose-500/35 bg-rose-500/10'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-black">Pregunta {idx + 1}</span>
                {item.isCorrect ? (
                  <span className="text-emerald-500 font-extrabold inline-flex items-center gap-1">
                    <CheckCircle2 className="w-4 h-4" /> Correcta
                  </span>
                ) : (
                  <span className="text-rose-500 font-extrabold inline-flex items-center gap-1">
                    <XCircle className="w-4 h-4" /> Incorrecta
                  </span>
                )}
              </div>
              <div className="font-semibold">
                <MathRenderer text={item.prompt} />
              </div>
              <p>
                <strong>Respondió:</strong> {item.selectedText || item.selectedOption}
              </p>
              <p className="text-muted">
                <strong>Respuesta esperada:</strong> {item.correctOption}
              </p>
            </div>
          ))}
        </div>
      </ModalPortal>

      {/* MODAL CREAR / EDITAR MÓDULO */}
      <ModalPortal isOpen={isModModalOpen} onClose={() => setIsModModalOpen(false)}>
        <div className="px-5 py-3.5 bg-th-subtle border-b border-border flex items-center justify-between">
          <span className="font-bold text-sm flex items-center gap-1.5">
            <Layers className="w-4 h-4 text-primary" />
            {editingModId ? 'Editar Módulo / Nivel' : 'Crear Nuevo Módulo / Nivel'}
          </span>
          <button onClick={() => setIsModModalOpen(false)} className="p-1 rounded hover:bg-surface cursor-pointer">
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSaveModule} className="p-5 space-y-3 text-xs">
          <div className="grid grid-cols-3 gap-2.5">
            <div>
              <label className="block font-semibold mb-1">Código</label>
              <input
                type="text"
                required
                value={modCode}
                onChange={(e) => setModCode(e.target.value)}
                placeholder="MOD-06"
                className="w-full px-3 py-2 rounded-lg bg-bg border border-border"
              />
            </div>
            <div className="col-span-2">
              <label className="block font-semibold mb-1">Nombre del Módulo / Reto</label>
              <input
                type="text"
                required
                value={modTitle}
                onChange={(e) => setModTitle(e.target.value)}
                placeholder="Ej: Razones, proporciones y escalas"
                className="w-full px-3 py-2 rounded-lg bg-bg border border-border"
              />
            </div>
          </div>

          <div>
            <label className="block font-semibold mb-1">Competencia Saber 11°</label>
            <select
              value={modCompetency}
              onChange={(e) => setModCompetency(e.target.value)}
              className="w-full px-3 py-2 rounded-lg bg-bg border border-border"
            >
              <option value="Interpretación y Representación">Interpretación y Representación</option>
              <option value="Formulación y Ejecución">Formulación y Ejecución</option>
              <option value="Argumentación">Argumentación</option>
            </select>
          </div>

          <div>
            <label className="block font-semibold mb-1">Descripción breve</label>
            <textarea
              rows={2}
              value={modDescription}
              onChange={(e) => setModDescription(e.target.value)}
              placeholder="Describe qué evaluará este nivel..."
              className="w-full px-3 py-2 rounded-lg bg-bg border border-border"
            />
          </div>

          <label className="flex items-center gap-2 font-bold cursor-pointer pt-1">
            <input
              type="checkbox"
              checked={modActive}
              onChange={(e) => setModActive(e.target.checked)}
              className="rounded"
            />
            <span>Activar módulo para estudiantes (si queda desmarcado, sale en gris mientras cargas preguntas)</span>
          </label>

          <div className="pt-2 flex justify-end gap-2">
            <button type="button" onClick={() => setIsModModalOpen(false)} className="px-3 py-2 rounded-lg border border-border">
              Cancelar
            </button>
            <button type="submit" disabled={savingMod} className="px-4 py-2 rounded-lg bg-primary text-white font-semibold cursor-pointer">
              {savingMod ? 'Guardando...' : editingModId ? 'Guardar cambios' : 'Crear módulo'}
            </button>
          </div>
        </form>
      </ModalPortal>

      {/* MODAL CREAR / EDITAR / DUPLICAR PREGUNTA */}
      <ModalPortal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)}>
        <div className="px-5 py-3.5 bg-th-subtle border-b border-border flex items-center justify-between">
          <span className="font-bold text-sm flex items-center gap-1.5">
            <FileQuestion className="w-4 h-4 text-primary" />
            {editingId ? 'Editar Pregunta del Banco' : 'Crear / Duplicar Variante'}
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

          <div className="grid grid-cols-3 gap-2">
            <div>
              <label className="block font-semibold mb-1">Módulo</label>
              <select
                value={moduleId}
                onChange={(e) => setModuleId(e.target.value)}
                className="w-full px-2.5 py-2 rounded-lg bg-bg border border-border"
              >
                {modules.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.code} · {m.title}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block font-semibold mb-1">Grupo Isomórfico</label>
              <input
                type="text"
                value={variantGroup}
                onChange={(e) => setVariantGroup(e.target.value)}
                placeholder="ej. M1-D1-G1"
                className="w-full px-2.5 py-2 rounded-lg bg-bg border border-border"
              />
            </div>
            <div>
              <label className="block font-semibold mb-1">Variante (A/B/C)</label>
              <input
                type="text"
                value={variantLabel}
                onChange={(e) => setVariantLabel(e.target.value)}
                placeholder="A"
                className="w-full px-2.5 py-2 rounded-lg bg-bg border border-border"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2">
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
              <label className="block font-semibold mb-1">Recurso Visual</label>
              <select
                value={visualType}
                onChange={(e) => setVisualType(e.target.value)}
                className="w-full px-2.5 py-2 rounded-lg bg-bg border border-border"
              >
                <option value="none">Ninguno (Solo texto/LaTeX)</option>
                <option value="image_url">Subir Imagen o URL</option>
                <option value="custom_svg">Subir / Pegar SVG</option>
                <option value="custom_html">Subir / Pegar HTML + CSS</option>
                <option value="svg_geometry">Geometría SVG (JSON)</option>
                <option value="svg_stats">Gráfica SVG (JSON)</option>
                <option value="table">Tabla (JSON)</option>
              </select>
            </div>
          </div>

          {visualType === 'image_url' && (
            <div className="p-3 rounded-xl bg-bg border border-border space-y-2">
              <div className="flex items-center justify-between gap-2">
                <label className="font-bold text-primary">Subir Imagen o pegar URL</label>
                <label className="px-2.5 py-1 rounded-lg bg-primary-soft text-primary font-extrabold cursor-pointer flex items-center gap-1 hover:bg-primary/20">
                  <FileUp className="w-3.5 h-3.5" />
                  <span>Subir archivo</span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => handleLocalFileUpload(e, 'image')}
                    className="hidden"
                  />
                </label>
              </div>
              <input
                type="text"
                value={visualUrl}
                onChange={(e) => setVisualUrl(e.target.value)}
                placeholder="https://... o sube una imagen desde tu PC"
                className="w-full px-3 py-2 rounded-lg bg-surface border border-border"
              />
              <input
                type="text"
                value={visualCaption}
                onChange={(e) => setVisualCaption(e.target.value)}
                placeholder="Pie de figura opcional"
                className="w-full px-3 py-1.5 rounded-lg bg-surface border border-border"
              />
            </div>
          )}

          {visualType === 'custom_svg' && (
            <div className="p-3 rounded-xl bg-bg border border-border space-y-2">
              <div className="flex items-center justify-between gap-2">
                <label className="font-bold text-primary">Subir archivo .SVG o pegar código</label>
                <label className="px-2.5 py-1 rounded-lg bg-primary-soft text-primary font-extrabold cursor-pointer flex items-center gap-1 hover:bg-primary/20">
                  <FileUp className="w-3.5 h-3.5" />
                  <span>Cargar .svg</span>
                  <input
                    type="file"
                    accept=".svg,image/svg+xml"
                    onChange={(e) => handleLocalFileUpload(e, 'svg')}
                    className="hidden"
                  />
                </label>
              </div>
              <textarea
                rows={3}
                value={visualSvg}
                onChange={(e) => setVisualSvg(e.target.value)}
                placeholder='<svg viewBox="0 0 200 100">...</svg>'
                className="w-full px-3 py-2 rounded-lg bg-surface border border-border font-mono text-[11px]"
              />
              <input
                type="text"
                value={visualCaption}
                onChange={(e) => setVisualCaption(e.target.value)}
                placeholder="Pie de figura opcional"
                className="w-full px-3 py-1.5 rounded-lg bg-surface border border-border"
              />
            </div>
          )}

          {visualType === 'custom_html' && (
            <div className="p-3 rounded-xl bg-bg border border-border space-y-2">
              <div className="flex items-center justify-between gap-2">
                <label className="font-bold text-primary">Subir archivo .HTML o pegar código</label>
                <label className="px-2.5 py-1 rounded-lg bg-primary-soft text-primary font-extrabold cursor-pointer flex items-center gap-1 hover:bg-primary/20">
                  <FileUp className="w-3.5 h-3.5" />
                  <span>Cargar .html</span>
                  <input
                    type="file"
                    accept=".html,.htm,text/html"
                    onChange={(e) => handleLocalFileUpload(e, 'html')}
                    className="hidden"
                  />
                </label>
              </div>
              <textarea
                rows={3}
                value={visualHtml}
                onChange={(e) => setVisualHtml(e.target.value)}
                placeholder='<div class="card-recurso">...</div>'
                className="w-full px-3 py-2 rounded-lg bg-surface border border-border font-mono text-[11px]"
              />
              <textarea
                rows={2}
                value={visualCss}
                onChange={(e) => setVisualCss(e.target.value)}
                placeholder=".card-recurso { padding: 12px; border-radius: 8px; }"
                className="w-full px-3 py-2 rounded-lg bg-surface border border-border font-mono text-[11px]"
              />
            </div>
          )}

          {(visualType === 'svg_geometry' || visualType === 'svg_stats' || visualType === 'table') && (
            <div className="p-3 rounded-xl bg-bg border border-border space-y-2">
              <label className="block font-bold text-primary">Configuración JSON del Recurso</label>
              <textarea
                rows={3}
                value={visualJsonRaw}
                onChange={(e) => setVisualJsonRaw(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-surface border border-border font-mono text-[11px]"
              />
            </div>
          )}

          {visualType !== 'none' && (
            <div className="border border-border rounded-xl p-2">
              <p className="text-[10px] font-bold uppercase text-muted mb-1">Vista previa del recurso:</p>
              <CustomVisualRenderer type={visualType} payload={buildVisualPayload()} />
            </div>
          )}

          <div>
            <label className="block font-semibold mb-1">Enunciado (usa $...$ para LaTeX)</label>
            <textarea
              required
              rows={2}
              value={promptLatex}
              onChange={(e) => setPromptLatex(e.target.value)}
              placeholder="Ej: Si $x = 4$, calcula $3x + 5$..."
              className="w-full px-3 py-2 rounded-lg bg-bg border border-border"
            />
          </div>

          <div className="grid grid-cols-2 gap-2">
            <input value={optA} onChange={(e) => setOptA(e.target.value)} placeholder="Opción A (vacío si es numérica)" className="px-3 py-2 rounded-lg bg-bg border border-border" />
            <input value={optB} onChange={(e) => setOptB(e.target.value)} placeholder="Opción B" className="px-3 py-2 rounded-lg bg-bg border border-border" />
            <input value={optC} onChange={(e) => setOptC(e.target.value)} placeholder="Opción C" className="px-3 py-2 rounded-lg bg-bg border border-border" />
            <input value={optD} onChange={(e) => setOptD(e.target.value)} placeholder="Opción D" className="px-3 py-2 rounded-lg bg-bg border border-border" />
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="block font-semibold mb-1">Correcta (A/B/C/D)</label>
              <input
                required
                value={correctOption}
                onChange={(e) => setCorrectOption(e.target.value)}
                className="w-full px-2.5 py-2 rounded-lg bg-bg border border-border"
              />
            </div>
            <div className="col-span-2">
              <label className="block font-semibold mb-1">Justificación (LaTeX)</label>
              <input
                value={explanation}
                onChange={(e) => setExplanation(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-bg border border-border"
              />
            </div>
          </div>

          <div className="pt-2 flex justify-end gap-2">
            <button type="button" onClick={() => setIsModalOpen(false)} className="px-3 py-2 rounded-lg border border-border">
              Cancelar
            </button>
            <button type="submit" disabled={saving} className="px-4 py-2 rounded-lg bg-primary text-white font-semibold cursor-pointer">
              {saving ? 'Guardando...' : editingId ? 'Actualizar' : 'Guardar'}
            </button>
          </div>
        </form>
      </ModalPortal>

      {/* MODAL IMPORTAR JSON */}
      <ModalPortal isOpen={isImportOpen} onClose={() => setIsImportOpen(false)}>
        <div className="px-5 py-3.5 bg-th-subtle border-b border-border flex items-center justify-between">
          <span className="font-bold text-sm flex items-center gap-1.5">
            <Upload className="w-4 h-4 text-primary" />
            Importar Preguntas desde JSON
          </span>
          <button onClick={() => setIsImportOpen(false)} className="p-1 rounded hover:bg-surface">
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleImportJsonSubmit} className="p-5 space-y-3 overflow-y-auto text-xs">
          {importFeedback && (
            <div className="p-2.5 rounded-lg bg-primary-soft text-primary font-semibold">
              {importFeedback}
            </div>
          )}

          <div className="space-y-1">
            <div className="flex items-center justify-between">
              <span className="font-bold text-muted">Estructura JSON de ejemplo:</span>
              <button
                type="button"
                onClick={() => setImportJsonText(SAMPLE_IMPORT_JSON)}
                className="text-primary font-bold hover:underline cursor-pointer"
              >
                Cargar ejemplo en el editor
              </button>
            </div>
            <pre className="p-2.5 rounded-xl bg-bg border border-border overflow-x-auto max-h-36 text-[10px] font-mono">
              {SAMPLE_IMPORT_JSON}
            </pre>
          </div>

          <div>
            <label className="block font-bold mb-1">Pega aquí tu arreglo JSON de preguntas:</label>
            <textarea
              required
              rows={6}
              value={importJsonText}
              onChange={(e) => setImportJsonText(e.target.value)}
              placeholder='[ { "module_id": 1, "prompt_latex": "...", ... } ]'
              className="w-full px-3 py-2 rounded-xl bg-bg border border-border font-mono text-[11px]"
            />
          </div>

          <div className="pt-2 flex justify-end gap-2">
            <button type="button" onClick={() => setIsImportOpen(false)} className="px-3 py-2 rounded-lg border border-border">
              Cancelar
            </button>
            <button type="submit" disabled={importing} className="px-4 py-2 rounded-lg bg-primary text-white font-semibold cursor-pointer">
              {importing ? 'Importando...' : 'Importar al banco'}
            </button>
          </div>
        </form>
      </ModalPortal>

      {/* MODAL CREAR USUARIO */}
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
            <label className="block font-semibold mb-1">Código de usuario (@sigma.edu.co)</label>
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
            <button type="submit" disabled={creatingUser} className="px-4 py-2 rounded-lg bg-primary text-white font-semibold cursor-pointer">
              {creatingUser ? 'Creando...' : 'Crear usuario'}
            </button>
          </div>
        </form>
      </ModalPortal>
    </SidebarShell>
  );
}
