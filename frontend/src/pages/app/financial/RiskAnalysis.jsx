import { accountDataStorage } from '../../../services/accountDataStorage.js';
// frontend/src/pages/app/financial/RiskAnalysis.jsx
import React, { useState, useEffect } from 'react';
import {
  AlertTriangle,
  Plus,
  Trash2,
  Save,
  Download,
  CheckCircle2,
  AlertCircle,
  Shield,
  TrendingUp
} from 'lucide-react';
import './RiskAnalysis.css';

const RiskAnalysis = () => {
  const [projectName, setProjectName] = useState('');

  // Riesgos identificados
  const [risks, setRisks] = useState([
    {
      id: 1,
      category: 'Financiero',
      description: '',
      probability: 'Media',
      impact: 'Alto',
      mitigation: '',
      contingency: '',
      responsible: ''
    }
  ]);

  const [saved, setSaved] = useState(false);
  const [errors, setErrors] = useState({});

  // Categorías de riesgo
  const riskCategories = [
    'Financiero',
    'Operacional',
    'Mercado',
    'Tecnológico',
    'Legal/Regulatorio',
    'Recursos Humanos',
    'Reputacional',
    'Ambiental',
    'Otros'
  ];

  // Niveles de probabilidad e impacto
  const probabilityLevels = ['Muy Baja', 'Baja', 'Media', 'Alta', 'Muy Alta'];
  const impactLevels = ['Muy Bajo', 'Bajo', 'Medio', 'Alto', 'Muy Alto'];

  // Cargar datos guardados
  useEffect(() => {
    const savedData = accountDataStorage.getItem('riskAnalysisData');
    if (savedData) {
      const data = JSON.parse(savedData);
      setProjectName(data.projectName || '');
      setRisks(data.risks || risks);
    }
  }, []);

  // Handlers
  const addRisk = () => {
    const newId = Math.max(...risks.map(r => r.id), 0) + 1;
    setRisks([...risks, {
      id: newId,
      category: 'Financiero',
      description: '',
      probability: 'Media',
      impact: 'Medio',
      mitigation: '',
      contingency: '',
      responsible: ''
    }]);
    setSaved(false);
  };

  const updateRisk = (id, field, value) => {
    setRisks(risks.map(risk =>
      risk.id === id ? { ...risk, [field]: value } : risk
    ));
    setSaved(false);
  };

  const removeRisk = (id) => {
    if (risks.length > 1) {
      setRisks(risks.filter(r => r.id !== id));
      setSaved(false);
    }
  };

  // Cálculos
  const getProbabilityScore = (probability) => {
    const scores = { 'Muy Baja': 1, 'Baja': 2, 'Media': 3, 'Alta': 4, 'Muy Alta': 5 };
    return scores[probability] || 3;
  };

  const getImpactScore = (impact) => {
    const scores = { 'Muy Bajo': 1, 'Bajo': 2, 'Medio': 3, 'Alto': 4, 'Muy Alto': 5 };
    return scores[impact] || 3;
  };

  const calculateRiskScore = (risk) => {
    return getProbabilityScore(risk.probability) * getImpactScore(risk.impact);
  };

  const getRiskLevel = (score) => {
    if (score <= 6) return { level: 'Bajo', color: '#10b981' };
    if (score <= 12) return { level: 'Medio', color: '#f59e0b' };
    return { level: 'Alto', color: '#ef4444' };
  };

  const getRisksByLevel = (level) => {
    return risks.filter(risk => getRiskLevel(calculateRiskScore(risk)).level === level);
  };

  const getRisksByCategory = () => {
    const categoryCounts = {};
    risks.forEach(risk => {
      categoryCounts[risk.category] = (categoryCounts[risk.category] || 0) + 1;
    });
    return categoryCounts;
  };

  const getAverageRiskScore = () => {
    if (risks.length === 0) return 0;
    const totalScore = risks.reduce((sum, risk) => sum + calculateRiskScore(risk), 0);
    return (totalScore / risks.length).toFixed(2);
  };

  // Validación
  const validateForm = () => {
    const newErrors = {};

    if (!projectName.trim()) {
      newErrors.projectName = 'El nombre del proyecto es requerido';
    }

    risks.forEach((risk, index) => {
      if (!risk.description.trim()) {
        newErrors[`risk_${risk.id}_desc`] = `La descripción del riesgo ${index + 1} es requerida`;
      }
    });

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // Guardar
  const handleSave = () => {
    if (validateForm()) {
      const dataToSave = {
        projectName,
        risks,
        lastUpdated: new Date().toISOString()
      };
      accountDataStorage.setItem('riskAnalysisData', JSON.stringify(dataToSave));
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    }
  };

  // Exportar
  const handleExport = () => {
    const dataToExport = {
      projectName,
      risks: risks.map(risk => ({
        ...risk,
        riskScore: calculateRiskScore(risk),
        riskLevel: getRiskLevel(calculateRiskScore(risk)).level
      })),
      summary: {
        totalRisks: risks.length,
        highRisks: getRisksByLevel('Alto').length,
        mediumRisks: getRisksByLevel('Medio').length,
        lowRisks: getRisksByLevel('Bajo').length,
        averageRiskScore: getAverageRiskScore(),
        risksByCategory: getRisksByCategory()
      },
      exportDate: new Date().toISOString()
    };

    const blob = new Blob([JSON.stringify(dataToExport, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `analisis-riesgos-${projectName.replace(/\s+/g, '-').toLowerCase()}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="risk-analysis-container">
      {/* Header */}
      <div className="page-header">
        <div className="header-content">
          <AlertTriangle size={32} className="header-icon" />
          <div>
            <h1>Análisis de Riesgos</h1>
            <p>Identifica, evalúa y mitiga los riesgos del proyecto</p>
          </div>
        </div>
        <div className="header-actions">
          <button className="btn-secondary" onClick={handleExport}>
            <Download size={20} />
            Exportar
          </button>
          <button className="btn-primary" onClick={handleSave}>
            <Save size={20} />
            Guardar
          </button>
        </div>
      </div>

      {/* Mensaje de guardado */}
      {saved && (
        <div className="alert alert-success">
          <CheckCircle2 size={20} />
          <span>¡Análisis de riesgos guardado exitosamente!</span>
        </div>
      )}

      {/* Información General */}
      <div className="card">
        <div className="card-header">
          <h3>Información General</h3>
        </div>
        <div className="form-group">
          <label>Nombre del Proyecto *</label>
          <input
            type="text"
            value={projectName}
            onChange={(e) => {
              setProjectName(e.target.value);
              setSaved(false);
            }}
            placeholder="Ej: Proyecto StrategyCom"
            className={errors.projectName ? 'error' : ''}
          />
          {errors.projectName && (
            <span className="error-message">
              <AlertCircle size={14} />
              {errors.projectName}
            </span>
          )}
        </div>
      </div>

      {/* Resumen de Riesgos */}
      <div className="risk-summary-grid">
        <div className="summary-card red">
          <AlertTriangle size={32} />
          <div className="summary-content">
            <div className="summary-label">Riesgos Altos</div>
            <div className="summary-value">{getRisksByLevel('Alto').length}</div>
            <div className="summary-detail">Requieren atención inmediata</div>
          </div>
        </div>
        <div className="summary-card orange">
          <AlertCircle size={32} />
          <div className="summary-content">
            <div className="summary-label">Riesgos Medios</div>
            <div className="summary-value">{getRisksByLevel('Medio').length}</div>
            <div className="summary-detail">Monitoreo continuo</div>
          </div>
        </div>
        <div className="summary-card green">
          <Shield size={32} />
          <div className="summary-content">
            <div className="summary-label">Riesgos Bajos</div>
            <div className="summary-value">{getRisksByLevel('Bajo').length}</div>
            <div className="summary-detail">Control periódico</div>
          </div>
        </div>
        <div className="summary-card blue">
          <TrendingUp size={32} />
          <div className="summary-content">
            <div className="summary-label">Puntuación Promedio</div>
            <div className="summary-value">{getAverageRiskScore()}</div>
            <div className="summary-detail">De 25 puntos máximos</div>
          </div>
        </div>
      </div>

      {/* Matriz de Riesgos Visual */}
      <div className="card">
        <div className="card-header">
          <h3>Matriz de Riesgos (Probabilidad vs Impacto)</h3>
        </div>
        <div className="risk-matrix">
          <div className="matrix-y-label">Probabilidad</div>
          <div className="matrix-content">
            <div className="matrix-y-axis">
              {[...probabilityLevels].reverse().map(prob => (
                <div key={prob} className="axis-label">{prob}</div>
              ))}
            </div>
            <div className="matrix-grid">
              {[...probabilityLevels].reverse().map(prob => (
                <div key={prob} className="matrix-row">
                  {impactLevels.map(imp => {
                    const score = getProbabilityScore(prob) * getImpactScore(imp);
                    const { level, color } = getRiskLevel(score);
                    const risksInCell = risks.filter(r =>
                      r.probability === prob && r.impact === imp
                    );

                    return (
                      <div
                        key={`${prob}-${imp}`}
                        className="matrix-cell"
                        style={{ background: `${color}30`, borderColor: color }}
                        title={`${prob} probabilidad, ${imp} impacto - Nivel: ${level}`}
                      >
                        {risksInCell.length > 0 && (
                          <div className="cell-count" style={{ background: color }}>
                            {risksInCell.length}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              ))}
            </div>
          </div>
          <div className="matrix-x-axis">
            {impactLevels.map(imp => (
              <div key={imp} className="axis-label">{imp}</div>
            ))}
          </div>
          <div className="matrix-x-label">Impacto</div>
        </div>
      </div>

      {/* Registro de Riesgos */}
      <div className="card">
        <div className="card-header">
          <div>
            <h3>Registro de Riesgos</h3>
            <p className="card-subtitle">Documenta y gestiona los riesgos identificados</p>
          </div>
          <button className="btn-primary-small" onClick={addRisk}>
            <Plus size={16} />
            Agregar Riesgo
          </button>
        </div>

        <div className="risks-list">
          {risks.map((risk, index) => {
            const riskScore = calculateRiskScore(risk);
            const { level, color } = getRiskLevel(riskScore);

            return (
              <div key={risk.id} className="risk-card" style={{ borderColor: color }}>
                <div className="risk-header">
                  <div className="risk-number">
                    <span>Riesgo #{index + 1}</span>
                    {risks.length > 1 && (
                      <button
                        className="btn-icon-danger-small"
                        onClick={() => removeRisk(risk.id)}
                        title="Eliminar riesgo"
                      >
                        <Trash2 size={14} />
                      </button>
                    )}
                  </div>
                  <div className="risk-score-badge" style={{ background: color }}>
                    <span>Nivel: {level}</span>
                    <span className="score">Score: {riskScore}</span>
                  </div>
                </div>

                <div className="risk-form">
                  <div className="form-row">
                    <div className="form-group">
                      <label>Categoría</label>
                      <select
                        value={risk.category}
                        onChange={(e) => updateRisk(risk.id, 'category', e.target.value)}
                      >
                        {riskCategories.map(cat => (
                          <option key={cat} value={cat}>{cat}</option>
                        ))}
                      </select>
                    </div>
                    <div className="form-group">
                      <label>Responsable</label>
                      <input
                        type="text"
                        value={risk.responsible}
                        onChange={(e) => updateRisk(risk.id, 'responsible', e.target.value)}
                        placeholder="Ej: Gerente de Proyecto"
                      />
                    </div>
                  </div>

                  <div className="form-group">
                    <label>Descripción del Riesgo *</label>
                    <textarea
                      value={risk.description}
                      onChange={(e) => updateRisk(risk.id, 'description', e.target.value)}
                      placeholder="Describe el riesgo identificado..."
                      rows={3}
                      className={errors[`risk_${risk.id}_desc`] ? 'error' : ''}
                    />
                    {errors[`risk_${risk.id}_desc`] && (
                      <span className="error-message">
                        <AlertCircle size={14} />
                        {errors[`risk_${risk.id}_desc`]}
                      </span>
                    )}
                  </div>

                  <div className="form-row">
                    <div className="form-group">
                      <label>Probabilidad</label>
                      <select
                        value={risk.probability}
                        onChange={(e) => updateRisk(risk.id, 'probability', e.target.value)}
                      >
                        {probabilityLevels.map(level => (
                          <option key={level} value={level}>{level}</option>
                        ))}
                      </select>
                    </div>
                    <div className="form-group">
                      <label>Impacto</label>
                      <select
                        value={risk.impact}
                        onChange={(e) => updateRisk(risk.id, 'impact', e.target.value)}
                      >
                        {impactLevels.map(level => (
                          <option key={level} value={level}>{level}</option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="form-group">
                    <label>Estrategia de Mitigación</label>
                    <textarea
                      value={risk.mitigation}
                      onChange={(e) => updateRisk(risk.id, 'mitigation', e.target.value)}
                      placeholder="¿Cómo se puede prevenir o reducir este riesgo?"
                      rows={3}
                    />
                  </div>

                  <div className="form-group">
                    <label>Plan de Contingencia</label>
                    <textarea
                      value={risk.contingency}
                      onChange={(e) => updateRisk(risk.id, 'contingency', e.target.value)}
                      placeholder="¿Qué hacer si el riesgo se materializa?"
                      rows={3}
                    />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Guía de Gestión de Riesgos */}
      <div className="info-card">
        <h3 className="info-title">Guía de Gestión de Riesgos</h3>
        <div className="info-grid">
          <div className="info-item">
            <strong>Identificación:</strong>
            <p>Identifica todos los riesgos potenciales que podrían afectar el proyecto, considerando factores internos y externos.</p>
          </div>
          <div className="info-item">
            <strong>Evaluación:</strong>
            <p>Analiza la probabilidad de ocurrencia y el impacto potencial de cada riesgo para priorizarlos adecuadamente.</p>
          </div>
          <div className="info-item">
            <strong>Mitigación:</strong>
            <p>Desarrolla estrategias proactivas para reducir la probabilidad o el impacto de los riesgos identificados.</p>
          </div>
          <div className="info-item">
            <strong>Contingencia:</strong>
            <p>Prepara planes de respuesta para actuar rápidamente si un riesgo se materializa.</p>
          </div>
          <div className="info-item">
            <strong>Monitoreo:</strong>
            <p>Revisa y actualiza regularmente el análisis de riesgos a medida que el proyecto avanza.</p>
          </div>
          <div className="info-item">
            <strong>Responsabilidad:</strong>
            <p>Asigna responsables específicos para cada riesgo para asegurar seguimiento y acción oportuna.</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default RiskAnalysis;
