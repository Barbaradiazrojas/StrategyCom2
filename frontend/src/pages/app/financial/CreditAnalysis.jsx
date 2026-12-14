import { accountDataStorage } from '../../../services/accountDataStorage.js';
// frontend/src/pages/app/financial/CreditAnalysis.jsx
import React, { useState, useEffect } from 'react';
import {
  CreditCard,
  Plus,
  Trash2,
  Save,
  Download,
  CheckCircle2,
  AlertCircle,
  Calculator,
  TrendingUp,
  DollarSign
} from 'lucide-react';
import './CreditAnalysis.css';

const CreditAnalysis = () => {
  const [projectName, setProjectName] = useState('');
  const [currency, setCurrency] = useState('USD');

  // Opciones de financiamiento
  const [financingOptions, setFinancingOptions] = useState([
    {
      id: 1,
      source: 'Banco',
      type: 'Préstamo Bancario',
      amount: 0,
      interestRate: 0,
      term: 5,
      description: ''
    }
  ]);

  const [saved, setSaved] = useState(false);
  const [errors, setErrors] = useState({});

  // Tipos de financiamiento
  const financingTypes = [
    'Préstamo Bancario',
    'Línea de Crédito',
    'Crédito Hipotecario',
    'Leasing',
    'Bonos',
    'Inversionistas',
    'Capital de Riesgo',
    'Otros'
  ];

  // Cargar datos guardados
  useEffect(() => {
    const savedData = accountDataStorage.getItem('creditAnalysisData');
    if (savedData) {
      const data = JSON.parse(savedData);
      setProjectName(data.projectName || '');
      setCurrency(data.currency || 'USD');
      setFinancingOptions(data.financingOptions || financingOptions);
    }
  }, []);

  // Handlers
  const addFinancingOption = () => {
    const newId = Math.max(...financingOptions.map(f => f.id), 0) + 1;
    setFinancingOptions([...financingOptions, {
      id: newId,
      source: '',
      type: 'Préstamo Bancario',
      amount: 0,
      interestRate: 0,
      term: 5,
      description: ''
    }]);
    setSaved(false);
  };

  const updateFinancingOption = (id, field, value) => {
    setFinancingOptions(financingOptions.map(option =>
      option.id === id ? { ...option, [field]: value } : option
    ));
    setSaved(false);
  };

  const removeFinancingOption = (id) => {
    if (financingOptions.length > 1) {
      setFinancingOptions(financingOptions.filter(f => f.id !== id));
      setSaved(false);
    }
  };

  // Cálculos
  const calculateMonthlyPayment = (amount, rate, term) => {
    const principal = parseFloat(amount) || 0;
    const monthlyRate = (parseFloat(rate) || 0) / 100 / 12;
    const months = (parseInt(term) || 1) * 12;

    if (monthlyRate === 0) return principal / months;

    return principal * (monthlyRate * Math.pow(1 + monthlyRate, months)) /
           (Math.pow(1 + monthlyRate, months) - 1);
  };

  const calculateTotalPayment = (option) => {
    const monthlyPayment = calculateMonthlyPayment(option.amount, option.interestRate, option.term);
    return monthlyPayment * option.term * 12;
  };

  const calculateTotalInterest = (option) => {
    return calculateTotalPayment(option) - (parseFloat(option.amount) || 0);
  };

  const calculateTotalFinancing = () => {
    return financingOptions.reduce((sum, option) => sum + (parseFloat(option.amount) || 0), 0);
  };

  const calculateWeightedAverageCost = () => {
    const totalFinancing = calculateTotalFinancing();
    if (totalFinancing === 0) return 0;

    const weightedSum = financingOptions.reduce((sum, option) => {
      const amount = parseFloat(option.amount) || 0;
      const rate = parseFloat(option.interestRate) || 0;
      return sum + (amount * rate);
    }, 0);

    return weightedSum / totalFinancing;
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
        financingOptions,
        lastUpdated: new Date().toISOString()
      };
      accountDataStorage.setItem('creditAnalysisData', JSON.stringify(dataToSave));
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    }
  };

  // Exportar
  const handleExport = () => {
    const dataToExport = {
      projectName,
      currency,
      financingOptions: financingOptions.map(option => ({
        ...option,
        monthlyPayment: calculateMonthlyPayment(option.amount, option.interestRate, option.term),
        totalPayment: calculateTotalPayment(option),
        totalInterest: calculateTotalInterest(option)
      })),
      summary: {
        totalFinancing: calculateTotalFinancing(),
        weightedAverageCost: calculateWeightedAverageCost()
      },
      exportDate: new Date().toISOString()
    };

    const blob = new Blob([JSON.stringify(dataToExport, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `analisis-credito-${projectName.replace(/\s+/g, '-').toLowerCase()}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const formatCurrency = (value) => {
    return new Intl.NumberFormat('es-ES', {
      style: 'currency',
      currency: currency,
      minimumFractionDigits: 2
    }).format(value);
  };

  return (
    <div className="credit-analysis-container">
      {/* Header */}
      <div className="page-header">
        <div className="header-content">
          <CreditCard size={32} className="header-icon" />
          <div>
            <h1>Análisis de Crédito</h1>
            <p>Evalúa opciones de financiamiento para tu proyecto</p>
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
          <span>¡Análisis de crédito guardado exitosamente!</span>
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

      {/* Resumen */}
      <div className="summary-grid-2">
        <div className="summary-card blue">
          <DollarSign size={32} />
          <div className="summary-content">
            <div className="summary-label">Total Financiamiento</div>
            <div className="summary-value">{formatCurrency(calculateTotalFinancing())}</div>
            <div className="summary-detail">{financingOptions.length} fuentes</div>
          </div>
        </div>
        <div className="summary-card purple">
          <TrendingUp size={32} />
          <div className="summary-content">
            <div className="summary-label">Costo Promedio Ponderado</div>
            <div className="summary-value">{calculateWeightedAverageCost().toFixed(2)}%</div>
            <div className="summary-detail">Tasa de interés promedio</div>
          </div>
        </div>
      </div>

      {/* Opciones de Financiamiento */}
      <div className="card">
        <div className="card-header">
          <div>
            <h3>Opciones de Financiamiento</h3>
            <p className="card-subtitle">Compara diferentes fuentes de financiamiento</p>
          </div>
          <button className="btn-primary-small" onClick={addFinancingOption}>
            <Plus size={16} />
            Agregar Opción
          </button>
        </div>
        <div className="table-container">
          <table className="budget-table">
            <thead>
              <tr>
                <th>Fuente</th>
                <th>Tipo</th>
                <th>Monto</th>
                <th>Tasa de Interés (%)</th>
                <th>Plazo (años)</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {financingOptions.map(option => (
                <tr key={option.id}>
                  <td>
                    <input
                      type="text"
                      value={option.source}
                      onChange={(e) => updateFinancingOption(option.id, 'source', e.target.value)}
                      placeholder="Ej: Banco Nacional"
                      className="table-input"
                    />
                  </td>
                  <td>
                    <select
                      value={option.type}
                      onChange={(e) => updateFinancingOption(option.id, 'type', e.target.value)}
                      className="table-select"
                    >
                      {financingTypes.map(type => (
                        <option key={type} value={type}>{type}</option>
                      ))}
                    </select>
                  </td>
                  <td>
                    <input
                      type="number"
                      value={option.amount}
                      onChange={(e) => updateFinancingOption(option.id, 'amount', e.target.value)}
                      min="0"
                      step="0.01"
                      className="table-input"
                    />
                  </td>
                  <td>
                    <input
                      type="number"
                      value={option.interestRate}
                      onChange={(e) => updateFinancingOption(option.id, 'interestRate', e.target.value)}
                      min="0"
                      step="0.01"
                      className="table-input-small"
                    />
                  </td>
                  <td>
                    <input
                      type="number"
                      value={option.term}
                      onChange={(e) => updateFinancingOption(option.id, 'term', e.target.value)}
                      min="1"
                      className="table-input-small"
                    />
                  </td>
                  <td>
                    <button
                      className="btn-icon-danger"
                      onClick={() => removeFinancingOption(option.id)}
                      disabled={financingOptions.length === 1}
                    >
                      <Trash2 size={16} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Análisis Detallado por Opción */}
      {financingOptions.map(option => (
        option.source && (
          <div key={option.id} className="card">
            <div className="card-header">
              <h3>
                <Calculator size={20} />
                Análisis: {option.source} - {option.type}
              </h3>
            </div>
            <div className="analysis-grid">
              <div className="analysis-item">
                <div className="analysis-label">Monto del Préstamo</div>
                <div className="analysis-value">{formatCurrency(parseFloat(option.amount) || 0)}</div>
              </div>
              <div className="analysis-item">
                <div className="analysis-label">Pago Mensual</div>
                <div className="analysis-value">
                  {formatCurrency(calculateMonthlyPayment(option.amount, option.interestRate, option.term))}
                </div>
              </div>
              <div className="analysis-item">
                <div className="analysis-label">Pago Total</div>
                <div className="analysis-value">{formatCurrency(calculateTotalPayment(option))}</div>
              </div>
              <div className="analysis-item">
                <div className="analysis-label">Intereses Totales</div>
                <div className="analysis-value negative">
                  {formatCurrency(calculateTotalInterest(option))}
                </div>
              </div>
              <div className="analysis-item">
                <div className="analysis-label">Tasa de Interés Anual</div>
                <div className="analysis-value">{parseFloat(option.interestRate) || 0}%</div>
              </div>
              <div className="analysis-item">
                <div className="analysis-label">Plazo</div>
                <div className="analysis-value">{option.term} años ({option.term * 12} meses)</div>
              </div>
            </div>
            {option.description && (
              <div className="option-description">
                <strong>Descripción:</strong> {option.description}
              </div>
            )}
          </div>
        )
      ))}

      {/* Información */}
      <div className="info-card">
        <h3 className="info-title">Consideraciones para Financiamiento</h3>
        <div className="info-grid">
          <div className="info-item">
            <strong>Costo del Crédito:</strong>
            <p>Considera no solo la tasa de interés, sino también comisiones, seguros y otros costos asociados.</p>
          </div>
          <div className="info-item">
            <strong>Capacidad de Pago:</strong>
            <p>Asegúrate de que el flujo de caja proyectado pueda cubrir los pagos mensuales del financiamiento.</p>
          </div>
          <div className="info-item">
            <strong>Diversificación:</strong>
            <p>Considera diversificar las fuentes de financiamiento para reducir riesgos.</p>
          </div>
          <div className="info-item">
            <strong>Garantías:</strong>
            <p>Evalúa qué garantías se requieren y su impacto en tu patrimonio personal o empresarial.</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CreditAnalysis;
