import { accountDataStorage } from '../../../services/accountDataStorage.js';
// frontend/src/pages/app/financial/FinancialObjectives.jsx
import React, { useState, useEffect } from 'react';
import { useAuth } from '../../../hooks/useAuth';
import { useBusinessPlan } from '../../../hooks/useBusinessPlan';
import { WINAZ_FINANCIAL_OBJECTIVES } from '../../../constants/winazFormDefaults.mjs';
import {
  Target,
  Plus,
  Trash2,
  Save,
  Download,
  CheckCircle2,
  AlertCircle,
  TrendingUp,
  DollarSign,
  PieChart,
  BarChart3
} from 'lucide-react';
import './FinancialObjectives.css';

const FinancialObjectives = () => {
  const { user } = useAuth();
  return user?.isWinazDemo ? <WinazFinancialObjectives /> : <FinancialObjectivesForm />;
};

const WinazFinancialObjectives = () => {
  const demoPlan = useBusinessPlan();
  return <FinancialObjectivesForm demoPlan={demoPlan} />;
};

const FinancialObjectivesForm = ({ demoPlan }) => {
  const { businessPlan, loading, error, updateSection } = demoPlan || {};
  const isWinaz = businessPlan?.templateId === 'winaz-sample';
  const [saveError, setSaveError] = useState('');
  const [saving, setSaving] = useState(false);
  const [generalObjective, setGeneralObjective] = useState({
    company: '',
    financialGoal: '',
    timeframe: '',
    description: ''
  });

  const [specificObjectives, setSpecificObjectives] = useState([
    {
      id: 1,
      especifico: '',
      medible: '',
      alcanzable: '',
      relevante: '',
      temporal: ''
    }
  ]);

  const [saved, setSaved] = useState(false);
  const [errors, setErrors] = useState({});

  // Cargar datos guardados
  useEffect(() => {
    if (demoPlan && (loading || error || !isWinaz)) return;
    const savedData = accountDataStorage.getItem('financialObjectivesData');
    const data = (isWinaz && businessPlan.financial?.objectives)
      || (savedData && JSON.parse(savedData))
      || (isWinaz && WINAZ_FINANCIAL_OBJECTIVES);
    if (data) {
      setGeneralObjective(data.generalObjective || generalObjective);
      setSpecificObjectives(data.specificObjectives || specificObjectives);
    }
  }, [demoPlan ? loading : false, error, isWinaz, businessPlan?.financial?.objectives]);

  const handleGeneralObjectiveChange = (field, value) => {
    setGeneralObjective(prev => ({
      ...prev,
      [field]: value
    }));
    setSaved(false);
  };

  const handleSpecificObjectiveChange = (id, field, value) => {
    setSpecificObjectives(prev =>
      prev.map(obj =>
        obj.id === id ? { ...obj, [field]: value } : obj
      )
    );
    setSaved(false);
  };

  const addSpecificObjective = () => {
    const newId = Math.max(...specificObjectives.map(o => o.id), 0) + 1;
    setSpecificObjectives(prev => [...prev, {
      id: newId,
      especifico: '',
      medible: '',
      alcanzable: '',
      relevante: '',
      temporal: ''
    }]);
  };

  const removeSpecificObjective = (id) => {
    if (specificObjectives.length > 1) {
      setSpecificObjectives(prev => prev.filter(obj => obj.id !== id));
      setSaved(false);
    }
  };

  const validateForm = () => {
    const newErrors = {};

    if (!generalObjective.company.trim()) {
      newErrors.company = 'El nombre de la empresa es requerido';
    }
    if (!generalObjective.financialGoal.trim()) {
      newErrors.financialGoal = 'La meta financiera es requerida';
    }
    if (!generalObjective.timeframe.trim()) {
      newErrors.timeframe = 'El plazo es requerido';
    }

    specificObjectives.forEach((obj, index) => {
      if (!obj.especifico.trim() || !obj.medible.trim() || !obj.alcanzable.trim() ||
          !obj.relevante.trim() || !obj.temporal.trim()) {
        newErrors[`objective_${obj.id}`] = `Todos los campos del objetivo ${index + 1} son requeridos`;
      }
    });

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSave = async () => {
    if (validateForm()) {
      const dataToSave = {
        generalObjective,
        specificObjectives,
        lastUpdated: new Date().toISOString()
      };
      setSaving(true);
      setSaveError('');
      try {
        if (isWinaz) {
          await updateSection('financial', { objectives: dataToSave });
        } else {
          accountDataStorage.setItem('financialObjectivesData', JSON.stringify(dataToSave));
        }
        setSaved(true);
        setTimeout(() => setSaved(false), 3000);
      } catch (requestError) {
        setSaveError(requestError.userMessage || requestError.message || 'No se pudieron guardar los objetivos.');
      } finally {
        setSaving(false);
      }
    }
  };

  const handleExport = () => {
    const dataToExport = {
      generalObjective,
      specificObjectives,
      exportDate: new Date().toISOString()
    };

    const blob = new Blob([JSON.stringify(dataToExport, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `objetivos-financieros-${generalObjective.company.replace(/\s+/g, '-').toLowerCase()}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const getGeneralObjectiveText = () => {
    const { company, financialGoal, timeframe } = generalObjective;
    if (company && financialGoal && timeframe) {
      return `Diseñar un plan financiero que permita a la empresa "${company}" ${financialGoal} al finalizar ${timeframe}`;
    }
    return generalObjective.description;
  };

  if (demoPlan && loading) return <p role="status">Cargando los objetivos financieros del plan…</p>;
  if (demoPlan && !isWinaz) return <p role="alert">No se pudo cargar el plan Winaz: {error || 'plan no disponible'}</p>;

  return (
    <div className="financial-objectives-container">
      {/* Header */}
      <div className="page-header">
        <div className="header-content">
          <Target size={32} className="header-icon" />
          <div>
            <h1>Objetivos Financieros</h1>
            <p>Define los objetivos financieros estratégicos de tu plan de negocio</p>
          </div>
        </div>
        <div className="header-actions">
          <button className="btn-secondary" onClick={handleExport}>
            <Download size={20} />
            Exportar
          </button>
          <button className="btn-primary" onClick={handleSave} disabled={saving}>
            <Save size={20} />
            Guardar
          </button>
        </div>
      </div>

      {/* Mensaje de guardado */}
      {isWinaz && !businessPlan.financial?.objectives && <p role="status">Datos aún no guardados en este plan; revísalos y guarda el formulario.</p>}
      {saveError && <p role="alert">{saveError}</p>}
      {saved && (
        <div className="alert alert-success">
          <CheckCircle2 size={20} />
          <span>¡Objetivos guardados exitosamente!</span>
        </div>
      )}

      {/* Objetivo General */}
      <div className="card">
        <div className="card-header">
          <h3>Objetivo General</h3>
          <p className="card-subtitle">Define el objetivo financiero principal de tu organización</p>
        </div>

        <div className="form-grid">
          <div className="form-group">
            <label>Nombre de la Empresa <span className="required">*</span></label>
            <input
              type="text"
              className={`form-input ${errors.company ? 'error' : ''}`}
              placeholder="Ej: FinanzCorp S.A."
              value={generalObjective.company}
              onChange={(e) => handleGeneralObjectiveChange('company', e.target.value)}
            />
            {errors.company && <span className="error-text">{errors.company}</span>}
          </div>

          <div className="form-group">
            <label>Meta Financiera <span className="required">*</span></label>
            <input
              type="text"
              className={`form-input ${errors.financialGoal ? 'error' : ''}`}
              placeholder="Ej: alcanzar una rentabilidad del 25% sobre la inversión"
              value={generalObjective.financialGoal}
              onChange={(e) => handleGeneralObjectiveChange('financialGoal', e.target.value)}
            />
            {errors.financialGoal && <span className="error-text">{errors.financialGoal}</span>}
          </div>

          <div className="form-group">
            <label>Plazo <span className="required">*</span></label>
            <input
              type="text"
              className={`form-input ${errors.timeframe ? 'error' : ''}`}
              placeholder="Ej: el quinto año de operación"
              value={generalObjective.timeframe}
              onChange={(e) => handleGeneralObjectiveChange('timeframe', e.target.value)}
            />
            {errors.timeframe && <span className="error-text">{errors.timeframe}</span>}
          </div>
        </div>

        {/* Vista previa */}
        {(generalObjective.company || generalObjective.financialGoal || generalObjective.timeframe) && (
          <div className="objective-preview">
            <div className="preview-header">
              <DollarSign size={20} className="preview-icon" />
              <span>Vista Previa del Objetivo General</span>
            </div>
            <p className="preview-text">{getGeneralObjectiveText()}</p>
          </div>
        )}
      </div>

      {/* Objetivos Específicos */}
      <div className="card">
        <div className="card-header">
          <div>
            <h3>Objetivos Específicos (SMART)</h3>
            <p className="card-subtitle">Define objetivos específicos, medibles, alcanzables, relevantes y temporales</p>
          </div>
          <button className="btn-primary-small" onClick={addSpecificObjective}>
            <Plus size={16} />
            Agregar Objetivo
          </button>
        </div>

        <div className="objectives-list">
          {specificObjectives.map((objective, index) => (
            <div key={objective.id} className="specific-objective-card">
              <div className="objective-number-header">
                <div className="objective-number">
                  <span className="number-badge">Objetivo Financiero {index + 1}</span>
                  {specificObjectives.length > 1 && (
                    <button
                      onClick={() => removeSpecificObjective(objective.id)}
                      className="delete-button"
                      title="Eliminar objetivo"
                    >
                      <Trash2 size={16} />
                    </button>
                  )}
                </div>
                {errors[`objective_${objective.id}`] && (
                  <span className="error-text">{errors[`objective_${objective.id}`]}</span>
                )}
              </div>

              <div className="smart-grid">
                <div className="smart-item">
                  <div className="smart-header">
                    <span className="smart-badge blue">E</span>
                    <label>Específico</label>
                  </div>
                  <textarea
                    className="smart-textarea"
                    placeholder="Ej: Alcanzar ingresos anuales de $500,000 en el primer año"
                    rows="3"
                    value={objective.especifico}
                    onChange={(e) => handleSpecificObjectiveChange(objective.id, 'especifico', e.target.value)}
                  />
                </div>

                <div className="smart-item">
                  <div className="smart-header">
                    <span className="smart-badge green">M</span>
                    <label>Medible</label>
                  </div>
                  <textarea
                    className="smart-textarea"
                    placeholder="Ej: Lograr un margen de utilidad neta del 20%"
                    rows="3"
                    value={objective.medible}
                    onChange={(e) => handleSpecificObjectiveChange(objective.id, 'medible', e.target.value)}
                  />
                </div>

                <div className="smart-item">
                  <div className="smart-header">
                    <span className="smart-badge purple">A</span>
                    <label>Alcanzable</label>
                  </div>
                  <textarea
                    className="smart-textarea"
                    placeholder="Ej: Reducir costos operativos en 15% mediante eficiencias"
                    rows="3"
                    value={objective.alcanzable}
                    onChange={(e) => handleSpecificObjectiveChange(objective.id, 'alcanzable', e.target.value)}
                  />
                </div>

                <div className="smart-item">
                  <div className="smart-header">
                    <span className="smart-badge orange">R</span>
                    <label>Relevante</label>
                  </div>
                  <textarea
                    className="smart-textarea"
                    placeholder="Ej: Mantener un flujo de caja positivo para asegurar operaciones"
                    rows="3"
                    value={objective.relevante}
                    onChange={(e) => handleSpecificObjectiveChange(objective.id, 'relevante', e.target.value)}
                  />
                </div>

                <div className="smart-item full-width">
                  <div className="smart-header">
                    <span className="smart-badge red">T</span>
                    <label>Temporal</label>
                  </div>
                  <textarea
                    className="smart-textarea"
                    placeholder="Ej: Al finalizar el tercer trimestre del año fiscal"
                    rows="2"
                    value={objective.temporal}
                    onChange={(e) => handleSpecificObjectiveChange(objective.id, 'temporal', e.target.value)}
                  />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Información SMART */}
      <div className="info-card">
        <h3 className="info-title">Objetivos Financieros SMART</h3>
        <div className="info-grid">
          <div className="info-item">
            <span className="info-badge blue">E</span>
            <div>
              <strong>Específico:</strong> Define metas financieras claras (ingresos, rentabilidad, costos).
            </div>
          </div>
          <div className="info-item">
            <span className="info-badge green">M</span>
            <div>
              <strong>Medible:</strong> Usa indicadores cuantificables (%, $, ratios financieros).
            </div>
          </div>
          <div className="info-item">
            <span className="info-badge purple">A</span>
            <div>
              <strong>Alcanzable:</strong> Establece metas realistas basadas en tu capacidad financiera.
            </div>
          </div>
          <div className="info-item">
            <span className="info-badge orange">R</span>
            <div>
              <strong>Relevante:</strong> Alinea con la estrategia y sostenibilidad financiera del negocio.
            </div>
          </div>
          <div className="info-item">
            <span className="info-badge red">T</span>
            <div>
              <strong>Temporal:</strong> Define plazos específicos para cada meta financiera.
            </div>
          </div>
        </div>
      </div>

      {/* Ejemplos de objetivos financieros */}
      <div className="card">
        <div className="card-header">
          <h3>Ejemplos de Objetivos Financieros</h3>
        </div>
        <div className="examples-grid">
          <div className="example-card">
            <TrendingUp size={24} className="example-icon" />
            <h4>Crecimiento de Ingresos</h4>
            <p>Aumentar los ingresos totales en un 30% anual durante los próximos 3 años.</p>
          </div>
          <div className="example-card">
            <DollarSign size={24} className="example-icon" />
            <h4>Rentabilidad</h4>
            <p>Alcanzar un ROI (retorno sobre inversión) del 25% al finalizar el segundo año.</p>
          </div>
          <div className="example-card">
            <PieChart size={24} className="example-icon" />
            <h4>Reducción de Costos</h4>
            <p>Disminuir los costos operativos en 20% mediante optimización de procesos.</p>
          </div>
          <div className="example-card">
            <BarChart3 size={24} className="example-icon" />
            <h4>Flujo de Caja</h4>
            <p>Mantener un flujo de caja positivo mensual superior a $50,000.</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default FinancialObjectives;
