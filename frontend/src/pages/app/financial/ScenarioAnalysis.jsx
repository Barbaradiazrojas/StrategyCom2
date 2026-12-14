import { accountDataStorage } from '../../../services/accountDataStorage.js';
// frontend/src/pages/app/financial/ScenarioAnalysis.jsx
import React, { useState, useEffect } from 'react';
import {
  GitBranch,
  Save,
  Download,
  CheckCircle2,
  AlertCircle,
  TrendingUp,
  TrendingDown,
  Minus
} from 'lucide-react';
import './ScenarioAnalysis.css';

const ScenarioAnalysis = () => {
  const [projectName, setProjectName] = useState('');
  const [currency, setCurrency] = useState('USD');

  // Escenarios
  const [scenarios, setScenarios] = useState({
    pessimistic: {
      name: 'Escenario Pesimista',
      description: 'Condiciones adversas del mercado',
      assumptions: {
        salesGrowth: -10,
        costIncrease: 15,
        marketShare: 5,
        economicCondition: 'Recesión'
      },
      financials: {
        revenue: 0,
        costs: 0,
        npv: 0,
        irr: 0
      }
    },
    base: {
      name: 'Escenario Base',
      description: 'Condiciones normales esperadas',
      assumptions: {
        salesGrowth: 10,
        costIncrease: 5,
        marketShare: 15,
        economicCondition: 'Estable'
      },
      financials: {
        revenue: 0,
        costs: 0,
        npv: 0,
        irr: 0
      }
    },
    optimistic: {
      name: 'Escenario Optimista',
      description: 'Condiciones favorables del mercado',
      assumptions: {
        salesGrowth: 25,
        costIncrease: 3,
        marketShare: 30,
        economicCondition: 'Expansión'
      },
      financials: {
        revenue: 0,
        costs: 0,
        npv: 0,
        irr: 0
      }
    }
  });

  // Probabilidades
  const [probabilities, setProbabilities] = useState({
    pessimistic: 20,
    base: 60,
    optimistic: 20
  });

  const [saved, setSaved] = useState(false);
  const [errors, setErrors] = useState({});

  // Cargar datos guardados
  useEffect(() => {
    const savedData = accountDataStorage.getItem('scenarioAnalysisData');
    if (savedData) {
      const data = JSON.parse(savedData);
      setProjectName(data.projectName || '');
      setCurrency(data.currency || 'USD');
      setScenarios(data.scenarios || scenarios);
      setProbabilities(data.probabilities || probabilities);
    }
  }, []);

  // Handlers
  const updateScenarioAssumption = (scenarioKey, field, value) => {
    setScenarios({
      ...scenarios,
      [scenarioKey]: {
        ...scenarios[scenarioKey],
        assumptions: {
          ...scenarios[scenarioKey].assumptions,
          [field]: value
        }
      }
    });
    setSaved(false);
  };

  const updateScenarioFinancial = (scenarioKey, field, value) => {
    setScenarios({
      ...scenarios,
      [scenarioKey]: {
        ...scenarios[scenarioKey],
        financials: {
          ...scenarios[scenarioKey].financials,
          [field]: parseFloat(value) || 0
        }
      }
    });
    setSaved(false);
  };

  const updateProbability = (scenarioKey, value) => {
    setProbabilities({
      ...probabilities,
      [scenarioKey]: parseFloat(value) || 0
    });
    setSaved(false);
  };

  // Cálculos
  const calculateExpectedValue = (metric) => {
    const pessValue = scenarios.pessimistic.financials[metric] * (probabilities.pessimistic / 100);
    const baseValue = scenarios.base.financials[metric] * (probabilities.base / 100);
    const optValue = scenarios.optimistic.financials[metric] * (probabilities.optimistic / 100);

    return pessValue + baseValue + optValue;
  };

  const getTotalProbability = () => {
    return probabilities.pessimistic + probabilities.base + probabilities.optimistic;
  };

  const getBestCase = () => {
    const npvs = {
      pessimistic: scenarios.pessimistic.financials.npv,
      base: scenarios.base.financials.npv,
      optimistic: scenarios.optimistic.financials.npv
    };

    return Object.keys(npvs).reduce((a, b) => npvs[a] > npvs[b] ? a : b);
  };

  const getWorstCase = () => {
    const npvs = {
      pessimistic: scenarios.pessimistic.financials.npv,
      base: scenarios.base.financials.npv,
      optimistic: scenarios.optimistic.financials.npv
    };

    return Object.keys(npvs).reduce((a, b) => npvs[a] < npvs[b] ? a : b);
  };

  // Validación
  const validateForm = () => {
    const newErrors = {};

    if (!projectName.trim()) {
      newErrors.projectName = 'El nombre del proyecto es requerido';
    }

    const totalProb = getTotalProbability();
    if (Math.abs(totalProb - 100) > 0.01) {
      newErrors.probabilities = 'Las probabilidades deben sumar 100%';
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
        scenarios,
        probabilities,
        lastUpdated: new Date().toISOString()
      };
      accountDataStorage.setItem('scenarioAnalysisData', JSON.stringify(dataToSave));
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    }
  };

  // Exportar
  const handleExport = () => {
    const dataToExport = {
      projectName,
      currency,
      scenarios,
      probabilities,
      expectedValues: {
        revenue: calculateExpectedValue('revenue'),
        costs: calculateExpectedValue('costs'),
        npv: calculateExpectedValue('npv'),
        irr: calculateExpectedValue('irr')
      },
      bestCase: getBestCase(),
      worstCase: getWorstCase(),
      exportDate: new Date().toISOString()
    };

    const blob = new Blob([JSON.stringify(dataToExport, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `analisis-escenarios-${projectName.replace(/\s+/g, '-').toLowerCase()}.json`;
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

  const scenarioColors = {
    pessimistic: '#ef4444',
    base: '#3b82f6',
    optimistic: '#10b981'
  };

  const scenarioIcons = {
    pessimistic: TrendingDown,
    base: Minus,
    optimistic: TrendingUp
  };

  return (
    <div className="scenario-analysis-container">
      {/* Header */}
      <div className="page-header">
        <div className="header-content">
          <GitBranch size={32} className="header-icon" />
          <div>
            <h1>Análisis de Escenarios</h1>
            <p>Evalúa el proyecto bajo diferentes escenarios de mercado</p>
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
          <span>¡Análisis de escenarios guardado exitosamente!</span>
        </div>
      )}

      {/* Información General */}
      <div className="card">
        <div className="card-header">
          <h3>Información General</h3>
        </div>
        <div className="form-grid-2">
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
        </div>
      </div>

      {/* Validación de Probabilidades */}
      {errors.probabilities && (
        <div className="alert alert-warning">
          <AlertCircle size={20} />
          <span>{errors.probabilities}</span>
        </div>
      )}

      {/* Escenarios */}
      <div className="scenarios-grid">
        {Object.keys(scenarios).map(scenarioKey => {
          const scenario = scenarios[scenarioKey];
          const Icon = scenarioIcons[scenarioKey];
          const color = scenarioColors[scenarioKey];

          return (
            <div key={scenarioKey} className="scenario-card" style={{ borderColor: color }}>
              <div className="scenario-header" style={{ background: `${color}15` }}>
                <div className="scenario-icon" style={{ color }}>
                  <Icon size={24} />
                </div>
                <div>
                  <h3 style={{ color }}>{scenario.name}</h3>
                  <p>{scenario.description}</p>
                </div>
              </div>

              {/* Probabilidad */}
              <div className="probability-section">
                <label>Probabilidad de Ocurrencia</label>
                <div className="probability-input-group">
                  <input
                    type="number"
                    value={probabilities[scenarioKey]}
                    onChange={(e) => updateProbability(scenarioKey, e.target.value)}
                    min="0"
                    max="100"
                    step="1"
                  />
                  <span>%</span>
                </div>
              </div>

              {/* Supuestos */}
              <div className="assumptions-section">
                <h4>Supuestos</h4>
                <div className="assumption-item">
                  <label>Crecimiento de Ventas</label>
                  <div className="input-with-unit">
                    <input
                      type="number"
                      value={scenario.assumptions.salesGrowth}
                      onChange={(e) => updateScenarioAssumption(scenarioKey, 'salesGrowth', e.target.value)}
                      step="0.1"
                    />
                    <span>%</span>
                  </div>
                </div>
                <div className="assumption-item">
                  <label>Incremento de Costos</label>
                  <div className="input-with-unit">
                    <input
                      type="number"
                      value={scenario.assumptions.costIncrease}
                      onChange={(e) => updateScenarioAssumption(scenarioKey, 'costIncrease', e.target.value)}
                      step="0.1"
                    />
                    <span>%</span>
                  </div>
                </div>
                <div className="assumption-item">
                  <label>Participación de Mercado</label>
                  <div className="input-with-unit">
                    <input
                      type="number"
                      value={scenario.assumptions.marketShare}
                      onChange={(e) => updateScenarioAssumption(scenarioKey, 'marketShare', e.target.value)}
                      step="0.1"
                    />
                    <span>%</span>
                  </div>
                </div>
                <div className="assumption-item">
                  <label>Condición Económica</label>
                  <input
                    type="text"
                    value={scenario.assumptions.economicCondition}
                    onChange={(e) => updateScenarioAssumption(scenarioKey, 'economicCondition', e.target.value)}
                    placeholder="Ej: Estable"
                  />
                </div>
              </div>

              {/* Resultados Financieros */}
              <div className="financials-section">
                <h4>Resultados Financieros Proyectados</h4>
                <div className="financial-item">
                  <label>Ingresos Anuales</label>
                  <input
                    type="number"
                    value={scenario.financials.revenue}
                    onChange={(e) => updateScenarioFinancial(scenarioKey, 'revenue', e.target.value)}
                    step="0.01"
                    placeholder="0.00"
                  />
                </div>
                <div className="financial-item">
                  <label>Costos Anuales</label>
                  <input
                    type="number"
                    value={scenario.financials.costs}
                    onChange={(e) => updateScenarioFinancial(scenarioKey, 'costs', e.target.value)}
                    step="0.01"
                    placeholder="0.00"
                  />
                </div>
                <div className="financial-item">
                  <label>VPN</label>
                  <input
                    type="number"
                    value={scenario.financials.npv}
                    onChange={(e) => updateScenarioFinancial(scenarioKey, 'npv', e.target.value)}
                    step="0.01"
                    placeholder="0.00"
                  />
                </div>
                <div className="financial-item">
                  <label>TIR (%)</label>
                  <input
                    type="number"
                    value={scenario.financials.irr}
                    onChange={(e) => updateScenarioFinancial(scenarioKey, 'irr', e.target.value)}
                    step="0.01"
                    placeholder="0.00"
                  />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Resumen y Valores Esperados */}
      <div className="card">
        <div className="card-header">
          <h3>Valores Esperados (Ponderados por Probabilidad)</h3>
        </div>
        <div className="expected-values-grid">
          <div className="expected-value-card">
            <div className="ev-label">Ingresos Esperados</div>
            <div className="ev-value">{formatCurrency(calculateExpectedValue('revenue'))}</div>
          </div>
          <div className="expected-value-card">
            <div className="ev-label">Costos Esperados</div>
            <div className="ev-value">{formatCurrency(calculateExpectedValue('costs'))}</div>
          </div>
          <div className="expected-value-card">
            <div className="ev-label">VPN Esperado</div>
            <div className={`ev-value ${calculateExpectedValue('npv') >= 0 ? 'positive' : 'negative'}`}>
              {formatCurrency(calculateExpectedValue('npv'))}
            </div>
          </div>
          <div className="expected-value-card">
            <div className="ev-label">TIR Esperada</div>
            <div className="ev-value">{calculateExpectedValue('irr').toFixed(2)}%</div>
          </div>
        </div>

        {/* Probabilidad Total */}
        <div className="total-probability">
          <span>Suma de Probabilidades:</span>
          <strong className={getTotalProbability() === 100 ? 'valid' : 'invalid'}>
            {getTotalProbability().toFixed(0)}%
          </strong>
          {getTotalProbability() === 100 ? (
            <CheckCircle2 size={20} className="check-icon" />
          ) : (
            <AlertCircle size={20} className="alert-icon" />
          )}
        </div>
      </div>

      {/* Interpretación */}
      <div className="info-card">
        <h3 className="info-title">Interpretación del Análisis de Escenarios</h3>
        <div className="info-grid">
          <div className="info-item">
            <strong>Valor Esperado:</strong>
            <p>El VPN esperado es el promedio ponderado de los tres escenarios. Representa el valor más probable del proyecto considerando la incertidumbre.</p>
          </div>
          <div className="info-item">
            <strong>Rango de Resultados:</strong>
            <p>La diferencia entre el escenario optimista y pesimista muestra el rango de variabilidad potencial del proyecto.</p>
          </div>
          <div className="info-item">
            <strong>Planificación:</strong>
            <p>Prepara planes de contingencia para el escenario pesimista y estrategias para aprovechar el escenario optimista.</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ScenarioAnalysis;
