import { accountDataStorage } from '../../../services/accountDataStorage.js';
// frontend/src/pages/app/financial/SensitivityAnalysis.jsx
import React, { useState, useEffect } from 'react';
import {
  BarChart3,
  Plus,
  Trash2,
  Save,
  Download,
  CheckCircle2,
  AlertCircle,
  TrendingUp,
  TrendingDown
} from 'lucide-react';
import './SensitivityAnalysis.css';

const SensitivityAnalysis = () => {
  const [projectName, setProjectName] = useState('');
  const [currency, setCurrency] = useState('USD');

  // Valor base del proyecto (VPN base)
  const [baseNPV, setBaseNPV] = useState(0);

  // Variables clave para análisis de sensibilidad
  const [variables, setVariables] = useState([
    {
      id: 1,
      name: 'Precio de Venta',
      baseValue: 0,
      variations: [-20, -10, 0, 10, 20],
      impactOnNPV: [0, 0, 0, 0, 0]
    }
  ]);

  const [saved, setSaved] = useState(false);
  const [errors, setErrors] = useState({});

  // Cargar datos guardados
  useEffect(() => {
    const savedData = accountDataStorage.getItem('sensitivityAnalysisData');
    if (savedData) {
      const data = JSON.parse(savedData);
      setProjectName(data.projectName || '');
      setCurrency(data.currency || 'USD');
      setBaseNPV(data.baseNPV || 0);
      setVariables(data.variables || variables);
    }
  }, []);

  // Handlers
  const addVariable = () => {
    const newId = Math.max(...variables.map(v => v.id), 0) + 1;
    setVariables([...variables, {
      id: newId,
      name: '',
      baseValue: 0,
      variations: [-20, -10, 0, 10, 20],
      impactOnNPV: [0, 0, 0, 0, 0]
    }]);
    setSaved(false);
  };

  const updateVariable = (id, field, value) => {
    setVariables(variables.map(v =>
      v.id === id ? { ...v, [field]: value } : v
    ));
    setSaved(false);
  };

  const updateImpact = (id, index, value) => {
    setVariables(variables.map(v => {
      if (v.id === id) {
        const newImpacts = [...v.impactOnNPV];
        newImpacts[index] = parseFloat(value) || 0;
        return { ...v, impactOnNPV: newImpacts };
      }
      return v;
    }));
    setSaved(false);
  };

  const removeVariable = (id) => {
    if (variables.length > 1) {
      setVariables(variables.filter(v => v.id !== id));
      setSaved(false);
    }
  };

  // Cálculos
  const calculatePercentageChange = (impact) => {
    if (baseNPV === 0) return 0;
    return ((impact - baseNPV) / baseNPV) * 100;
  };

  const findMostSensitiveVariable = () => {
    let maxSensitivity = 0;
    let mostSensitive = null;

    variables.forEach(variable => {
      const impacts = variable.impactOnNPV;
      const sensitivity = Math.abs(impacts[4] - impacts[0]);
      if (sensitivity > maxSensitivity) {
        maxSensitivity = sensitivity;
        mostSensitive = variable;
      }
    });

    return mostSensitive;
  };

  // Validación
  const validateForm = () => {
    const newErrors = {};

    if (!projectName.trim()) {
      newErrors.projectName = 'El nombre del proyecto es requerido';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // Guardar
  const handleSave = () => {
    if (validateForm()) {
      const dataToSave = {
        projectName,
        currency,
        baseNPV,
        variables,
        lastUpdated: new Date().toISOString()
      };
      accountDataStorage.setItem('sensitivityAnalysisData', JSON.stringify(dataToSave));
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    }
  };

  // Exportar
  const handleExport = () => {
    const mostSensitive = findMostSensitiveVariable();

    const dataToExport = {
      projectName,
      currency,
      baseNPV,
      variables: variables.map(v => ({
        ...v,
        sensitivityRange: v.impactOnNPV[4] - v.impactOnNPV[0],
        percentageChanges: v.impactOnNPV.map(impact => calculatePercentageChange(impact))
      })),
      mostSensitiveVariable: mostSensitive ? mostSensitive.name : null,
      exportDate: new Date().toISOString()
    };

    const blob = new Blob([JSON.stringify(dataToExport, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `analisis-sensibilidad-${projectName.replace(/\s+/g, '-').toLowerCase()}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const formatCurrency = (value) => {
    return new Intl.NumberFormat('es-ES', {
      style: 'currency',
      currency: currency,
      minimumFractionDigits: 0
    }).format(value);
  };

  const mostSensitive = findMostSensitiveVariable();

  return (
    <div className="sensitivity-analysis-container">
      {/* Header */}
      <div className="page-header">
        <div className="header-content">
          <BarChart3 size={32} className="header-icon" />
          <div>
            <h1>Análisis de Sensibilidad</h1>
            <p>Evalúa cómo cambios en variables clave afectan la viabilidad del proyecto</p>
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
          <span>¡Análisis guardado exitosamente!</span>
        </div>
      )}

      {/* Información General */}
      <div className="card">
        <div className="card-header">
          <h3>Información General</h3>
        </div>
        <div className="form-grid-3">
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
          <div className="form-group">
            <label>Moneda</label>
            <select
              value={currency}
              onChange={(e) => {
                setCurrency(e.target.value);
                setSaved(false);
              }}
            >
              <option value="USD">USD - Dólar</option>
              <option value="EUR">EUR - Euro</option>
              <option value="CLP">CLP - Peso Chileno</option>
              <option value="MXN">MXN - Peso Mexicano</option>
              <option value="ARS">ARS - Peso Argentino</option>
            </select>
          </div>
          <div className="form-group">
            <label>VPN Base del Proyecto</label>
            <input
              type="number"
              value={baseNPV}
              onChange={(e) => {
                setBaseNPV(e.target.value);
                setSaved(false);
              }}
              step="0.01"
              placeholder="0.00"
            />
          </div>
        </div>
      </div>

      {/* Variable más sensible */}
      {mostSensitive && (
        <div className="alert alert-info">
          <TrendingUp size={20} />
          <span>
            <strong>Variable más sensible:</strong> {mostSensitive.name} -
            Cambios en esta variable tienen el mayor impacto en el VPN del proyecto.
          </span>
        </div>
      )}

      {/* Variables de Sensibilidad */}
      <div className="card">
        <div className="card-header">
          <div>
            <h3>Variables para Análisis de Sensibilidad</h3>
            <p className="card-subtitle">Define las variables clave y su impacto en el VPN</p>
          </div>
          <button className="btn-primary-small" onClick={addVariable}>
            <Plus size={16} />
            Agregar Variable
          </button>
        </div>

        {variables.map((variable, varIndex) => (
          <div key={variable.id} className="variable-card">
            <div className="variable-header">
              <div className="variable-info">
                <input
                  type="text"
                  value={variable.name}
                  onChange={(e) => updateVariable(variable.id, 'name', e.target.value)}
                  placeholder="Ej: Precio de Venta Unitario"
                  className="variable-name-input"
                />
                <div className="base-value">
                  <label>Valor Base:</label>
                  <input
                    type="number"
                    value={variable.baseValue}
                    onChange={(e) => updateVariable(variable.id, 'baseValue', e.target.value)}
                    step="0.01"
                    placeholder="0.00"
                  />
                </div>
              </div>
              {variables.length > 1 && (
                <button
                  className="btn-icon-danger"
                  onClick={() => removeVariable(variable.id)}
                  title="Eliminar variable"
                >
                  <Trash2 size={16} />
                </button>
              )}
            </div>

            <div className="table-container">
              <table className="sensitivity-table">
                <thead>
                  <tr>
                    <th>Variación</th>
                    <th>-20%</th>
                    <th>-10%</th>
                    <th>0% (Base)</th>
                    <th>+10%</th>
                    <th>+20%</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td className="label-cell">Valor de Variable</td>
                    {variable.variations.map((variation, idx) => (
                      <td key={idx} className="value-cell">
                        {((variable.baseValue * (1 + variation / 100)) || 0).toFixed(2)}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="label-cell">VPN Resultante</td>
                    {variable.impactOnNPV.map((impact, idx) => (
                      <td key={idx}>
                        <input
                          type="number"
                          value={impact}
                          onChange={(e) => updateImpact(variable.id, idx, e.target.value)}
                          step="0.01"
                          className="impact-input"
                        />
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="label-cell">Cambio en VPN (%)</td>
                    {variable.impactOnNPV.map((impact, idx) => {
                      const change = calculatePercentageChange(impact);
                      return (
                        <td key={idx} className={`percentage-cell ${change >= 0 ? 'positive' : 'negative'}`}>
                          {change >= 0 ? '+' : ''}{change.toFixed(1)}%
                        </td>
                      );
                    })}
                  </tr>
                </tbody>
              </table>
            </div>

            {/* Indicador visual */}
            <div className="sensitivity-indicator">
              <div className="indicator-bar">
                {variable.impactOnNPV.map((impact, idx) => {
                  const height = baseNPV !== 0
                    ? Math.min(Math.abs((impact / baseNPV) * 50), 100)
                    : 0;
                  const isPositive = impact >= baseNPV;

                  return (
                    <div key={idx} className="bar-wrapper">
                      <div
                        className={`bar ${isPositive ? 'positive' : 'negative'}`}
                        style={{ height: `${height}px` }}
                        title={formatCurrency(impact)}
                      />
                      <span className="bar-label">{variable.variations[idx]}%</span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Interpretación */}
      <div className="info-card">
        <h3 className="info-title">Interpretación del Análisis de Sensibilidad</h3>
        <div className="info-grid">
          <div className="info-item">
            <TrendingUp size={20} className="info-icon" />
            <div>
              <strong>Variables Más Sensibles:</strong>
              <p>Aquellas que muestran mayor variación en el VPN son las más críticas para el éxito del proyecto y requieren mayor atención.</p>
            </div>
          </div>
          <div className="info-item">
            <TrendingDown size={20} className="info-icon" />
            <div>
              <strong>Variaciones Negativas:</strong>
              <p>Si una disminución pequeña en una variable causa que el VPN se vuelva negativo, el proyecto es vulnerable a esa variable.</p>
            </div>
          </div>
          <div className="info-item">
            <AlertCircle size={20} className="info-icon" />
            <div>
              <strong>Gestión de Riesgos:</strong>
              <p>Enfoca tus esfuerzos en controlar y monitorear las variables que tienen mayor impacto en la viabilidad del proyecto.</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SensitivityAnalysis;
