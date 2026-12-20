import React, { useEffect, useState } from 'react';
import { useBusinessPlan } from '../../../hooks/useBusinessPlan';
import { WINAZ_OPERATIONS_OBJECTIVES } from '../../../constants/winazFormDefaults.mjs';
import './OperationsObjectives.css';

export default function WinazOperationsObjectives() {
  const { businessPlan, loading, error, updateSection } = useBusinessPlan();
  const isWinaz = businessPlan?.templateId === 'winaz-sample';
  const [general, setGeneral] = useState('');
  const [specific, setSpecific] = useState('');
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');
  const [saveError, setSaveError] = useState('');

  useEffect(() => {
    if (!isWinaz || loading || error) return;
    const data = businessPlan.operations?.objectives ?? WINAZ_OPERATIONS_OBJECTIVES;
    setGeneral(data.general);
    setSpecific(data.specific.join('\n'));
  }, [isWinaz, loading, error, businessPlan?.operations?.objectives]);

  const handleSave = async () => {
    const objectives = { general: general.trim(), specific: specific.split('\n').map((item) => item.trim()).filter(Boolean) };
    if (!objectives.general || !objectives.specific.length) {
      setSaveError('Completa el objetivo general y al menos un objetivo específico.');
      return;
    }
    setSaving(true);
    setMessage('');
    setSaveError('');
    try {
      await updateSection('operations', { objectives });
      setMessage('Objetivos guardados en el plan.');
    } catch (requestError) {
      setSaveError(requestError.userMessage || requestError.message || 'No se pudieron guardar los objetivos.');
    } finally {
      setSaving(false);
    }
  };

  const handleExport = () => {
    const content = { general, specific: specific.split('\n').map((item) => item.trim()).filter(Boolean) };
    const url = URL.createObjectURL(new Blob([JSON.stringify(content, null, 2)], { type: 'application/json' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = 'objetivos-operaciones.json';
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  if (loading) return <p role="status">Cargando los objetivos de operaciones…</p>;
  if (!isWinaz) return <p role="alert">No se pudo cargar el plan Winaz: {error || 'plan no disponible'}</p>;

  return (
    <div className="operations-objectives-container">
      <header className="hero-section">
        <div className="hero-text">
          <h1>Objetivos de Operaciones</h1>
          <p>Metas proyectadas en el estudio original, no resultados reales.</p>
          {!businessPlan.operations?.objectives && <p>Ejemplo inicial aún no guardado en el plan.</p>}
        </div>
      </header>
      <section className="objective-card winaz-operations-form" aria-label="Editar objetivos operacionales">
        <label htmlFor="winaz-operations-general">Objetivo general</label>
        <textarea id="winaz-operations-general" className="form-input" rows={4} value={general}
          onChange={(event) => { setGeneral(event.target.value); setMessage(''); }} />
        <label htmlFor="winaz-operations-specific">Objetivos específicos (uno por línea)</label>
        <textarea id="winaz-operations-specific" className="form-input" rows={9} value={specific}
          onChange={(event) => { setSpecific(event.target.value); setMessage(''); }} />
        <div className="hero-actions">
          <button type="button" className="btn-primary" onClick={handleSave} disabled={saving}>Guardar objetivos</button>
          <button type="button" className="btn-secondary" onClick={handleExport}>Exportar JSON</button>
        </div>
        {message && <p role="status">{message}</p>}
        {saveError && <p role="alert">{saveError}</p>}
      </section>
    </div>
  );
}
