import { accountDataStorage } from '../../../services/accountDataStorage.js';
// frontend/src/pages/app/financial/CashFlow.jsx
import React, { useState, useEffect } from 'react';
import {
  Activity,
  Plus,
  Trash2,
  Save,
  Download,
  CheckCircle2,
  AlertCircle,
  TrendingUp,
  TrendingDown,
  DollarSign
} from 'lucide-react';
import './CashFlow.css';

const CashFlow = () => {
  const [projectName, setProjectName] = useState('');
  const [currency, setCurrency] = useState('USD');
  const [years, setYears] = useState(5);

  // Flujos de entrada por año
  const [cashInflows, setCashInflows] = useState({
    year1: [{ id: 1, concept: 'Ventas', amount: 0 }],
    year2: [{ id: 1, concept: 'Ventas', amount: 0 }],
    year3: [{ id: 1, concept: 'Ventas', amount: 0 }],
    year4: [{ id: 1, concept: 'Ventas', amount: 0 }],
    year5: [{ id: 1, concept: 'Ventas', amount: 0 }]
  });

  // Flujos de salida por año
  const [cashOutflows, setCashOutflows] = useState({
    year1: [{ id: 1, concept: 'Costos de Operación', amount: 0 }],
    year2: [{ id: 1, concept: 'Costos de Operación', amount: 0 }],
    year3: [{ id: 1, concept: 'Costos de Operación', amount: 0 }],
    year4: [{ id: 1, concept: 'Costos de Operación', amount: 0 }],
    year5: [{ id: 1, concept: 'Costos de Operación', amount: 0 }]
  });

  // Inversión inicial
  const [initialInvestment, setInitialInvestment] = useState(0);

  const [saved, setSaved] = useState(false);
  const [errors, setErrors] = useState({});

  // Cargar datos guardados
  useEffect(() => {
    const savedData = accountDataStorage.getItem('cashFlowData');
    if (savedData) {
      const data = JSON.parse(savedData);
      setProjectName(data.projectName || '');
      setCurrency(data.currency || 'USD');
      setYears(data.years || 5);
      setCashInflows(data.cashInflows || cashInflows);
      setCashOutflows(data.cashOutflows || cashOutflows);
      setInitialInvestment(data.initialInvestment || 0);
    }
  }, []);

  // Handlers para entradas
  const addCashInflow = (year) => {
    const currentInflows = cashInflows[year];
    const newId = Math.max(...currentInflows.map(i => i.id), 0) + 1;
    setCashInflows({
      ...cashInflows,
      [year]: [...currentInflows, { id: newId, concept: '', amount: 0 }]
    });
    setSaved(false);
  };

  const updateCashInflow = (year, id, field, value) => {
    setCashInflows({
      ...cashInflows,
      [year]: cashInflows[year].map(item =>
        item.id === id ? { ...item, [field]: value } : item
      )
    });
    setSaved(false);
  };

  const removeCashInflow = (year, id) => {
    if (cashInflows[year].length > 1) {
      setCashInflows({
        ...cashInflows,
        [year]: cashInflows[year].filter(item => item.id !== id)
      });
      setSaved(false);
    }
  };

  // Handlers para salidas
  const addCashOutflow = (year) => {
    const currentOutflows = cashOutflows[year];
    const newId = Math.max(...currentOutflows.map(o => o.id), 0) + 1;
    setCashOutflows({
      ...cashOutflows,
      [year]: [...currentOutflows, { id: newId, concept: '', amount: 0 }]
    });
    setSaved(false);
  };

  const updateCashOutflow = (year, id, field, value) => {
    setCashOutflows({
      ...cashOutflows,
      [year]: cashOutflows[year].map(item =>
        item.id === id ? { ...item, [field]: value } : item
      )
    });
    setSaved(false);
  };

  const removeCashOutflow = (year, id) => {
    if (cashOutflows[year].length > 1) {
      setCashOutflows({
        ...cashOutflows,
        [year]: cashOutflows[year].filter(item => item.id !== id)
      });
      setSaved(false);
    }
  };

  // Cálculos
  const calculateYearInflows = (year) => {
    return cashInflows[year].reduce((sum, item) => sum + (parseFloat(item.amount) || 0), 0);
  };

  const calculateYearOutflows = (year) => {
    return cashOutflows[year].reduce((sum, item) => sum + (parseFloat(item.amount) || 0), 0);
  };

  const calculateYearNetFlow = (year) => {
    return calculateYearInflows(year) - calculateYearOutflows(year);
  };

  const calculateYearCumulativeFlow = (year) => {
    const yearNum = parseInt(year.replace('year', ''));
    let cumulative = -(parseFloat(initialInvestment) || 0);

    for (let i = 1; i <= yearNum; i++) {
      cumulative += calculateYearNetFlow(`year${i}`);
    }

    return cumulative;
  };

  const calculateNPV = (discountRate = 10) => {
    let npv = -(parseFloat(initialInvestment) || 0);

    for (let i = 1; i <= years; i++) {
      const netFlow = calculateYearNetFlow(`year${i}`);
      npv += netFlow / Math.pow(1 + discountRate / 100, i);
    }

    return npv;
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
        years,
        cashInflows,
        cashOutflows,
        initialInvestment,
        lastUpdated: new Date().toISOString()
      };
      accountDataStorage.setItem('cashFlowData', JSON.stringify(dataToSave));
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    }
  };

  // Exportar
  const handleExport = () => {
    const dataToExport = {
      projectName,
      currency,
      years,
      initialInvestment,
      cashInflows,
      cashOutflows,
      summary: Array.from({ length: years }, (_, i) => ({
        year: i + 1,
        inflows: calculateYearInflows(`year${i + 1}`),
        outflows: calculateYearOutflows(`year${i + 1}`),
        netFlow: calculateYearNetFlow(`year${i + 1}`),
        cumulativeFlow: calculateYearCumulativeFlow(`year${i + 1}`)
      })),
      npv: {
        rate10: calculateNPV(10),
        rate12: calculateNPV(12),
        rate15: calculateNPV(15)
      },
      exportDate: new Date().toISOString()
    };

    const blob = new Blob([JSON.stringify(dataToExport, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `flujo-caja-${projectName.replace(/\s+/g, '-').toLowerCase()}.json`;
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
    <div className="cash-flow-container">
      {/* Header */}
      <div className="page-header">
        <div className="header-content">
          <Activity size={32} className="header-icon" />
          <div>
            <h1>Flujo de Caja del Proyecto</h1>
            <p>Analiza los flujos de efectivo puro del proyecto</p>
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
          <span>¡Flujo de caja guardado exitosamente!</span>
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
            <label>Años de Proyección</label>
            <select
              value={years}
              onChange={(e) => {
                setYears(parseInt(e.target.value));
                setSaved(false);
              }}
            >
              <option value="3">3 años</option>
              <option value="5">5 años</option>
              <option value="10">10 años</option>
            </select>
          </div>
        </div>
        <div className="form-group">
          <label>Inversión Inicial</label>
          <input
            type="number"
            value={initialInvestment}
            onChange={(e) => {
              setInitialInvestment(e.target.value);
              setSaved(false);
            }}
            min="0"
            step="0.01"
            placeholder="0.00"
          />
        </div>
      </div>

      {/* Flujos por Año */}
      {Array.from({ length: years }, (_, i) => i + 1).map(yearNum => {
        const yearKey = `year${yearNum}`;
        return (
          <div key={yearKey} className="card">
            <div className="card-header">
              <h3>Año {yearNum}</h3>
            </div>

            {/* Entradas */}
            <div className="flow-section">
              <div className="section-header">
                <h4>
                  <TrendingUp size={18} className="text-green" />
                  Entradas de Efectivo
                </h4>
                <button
                  className="btn-small"
                  onClick={() => addCashInflow(yearKey)}
                >
                  <Plus size={14} />
                  Agregar
                </button>
              </div>
              <table className="flow-table">
                <thead>
                  <tr>
                    <th>Concepto</th>
                    <th>Monto</th>
                    <th>Acciones</th>
                  </tr>
                </thead>
                <tbody>
                  {cashInflows[yearKey].map(item => (
                    <tr key={item.id}>
                      <td>
                        <input
                          type="text"
                          value={item.concept}
                          onChange={(e) => updateCashInflow(yearKey, item.id, 'concept', e.target.value)}
                          placeholder="Ej: Ingresos por ventas"
                          className="table-input"
                        />
                      </td>
                      <td>
                        <input
                          type="number"
                          value={item.amount}
                          onChange={(e) => updateCashInflow(yearKey, item.id, 'amount', e.target.value)}
                          min="0"
                          step="0.01"
                          className="table-input"
                        />
                      </td>
                      <td>
                        <button
                          className="btn-icon-danger"
                          onClick={() => removeCashInflow(yearKey, item.id)}
                          disabled={cashInflows[yearKey].length === 1}
                        >
                          <Trash2 size={14} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
                <tfoot>
                  <tr>
                    <td className="footer-label">Total Entradas</td>
                    <td className="footer-value positive">{formatCurrency(calculateYearInflows(yearKey))}</td>
                    <td></td>
                  </tr>
                </tfoot>
              </table>
            </div>

            {/* Salidas */}
            <div className="flow-section">
              <div className="section-header">
                <h4>
                  <TrendingDown size={18} className="text-red" />
                  Salidas de Efectivo
                </h4>
                <button
                  className="btn-small"
                  onClick={() => addCashOutflow(yearKey)}
                >
                  <Plus size={14} />
                  Agregar
                </button>
              </div>
              <table className="flow-table">
                <thead>
                  <tr>
                    <th>Concepto</th>
                    <th>Monto</th>
                    <th>Acciones</th>
                  </tr>
                </thead>
                <tbody>
                  {cashOutflows[yearKey].map(item => (
                    <tr key={item.id}>
                      <td>
                        <input
                          type="text"
                          value={item.concept}
                          onChange={(e) => updateCashOutflow(yearKey, item.id, 'concept', e.target.value)}
                          placeholder="Ej: Costos operativos"
                          className="table-input"
                        />
                      </td>
                      <td>
                        <input
                          type="number"
                          value={item.amount}
                          onChange={(e) => updateCashOutflow(yearKey, item.id, 'amount', e.target.value)}
                          min="0"
                          step="0.01"
                          className="table-input"
                        />
                      </td>
                      <td>
                        <button
                          className="btn-icon-danger"
                          onClick={() => removeCashOutflow(yearKey, item.id)}
                          disabled={cashOutflows[yearKey].length === 1}
                        >
                          <Trash2 size={14} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
                <tfoot>
                  <tr>
                    <td className="footer-label">Total Salidas</td>
                    <td className="footer-value negative">{formatCurrency(calculateYearOutflows(yearKey))}</td>
                    <td></td>
                  </tr>
                </tfoot>
              </table>
            </div>

            {/* Flujo Neto */}
            <div className="net-flow-card">
              <div className="net-flow-item">
                <span>Flujo Neto del Año:</span>
                <strong className={calculateYearNetFlow(yearKey) >= 0 ? 'positive' : 'negative'}>
                  {formatCurrency(calculateYearNetFlow(yearKey))}
                </strong>
              </div>
              <div className="net-flow-item">
                <span>Flujo Acumulado:</span>
                <strong className={calculateYearCumulativeFlow(yearKey) >= 0 ? 'positive' : 'negative'}>
                  {formatCurrency(calculateYearCumulativeFlow(yearKey))}
                </strong>
              </div>
            </div>
          </div>
        );
      })}

      {/* Resumen y VPN */}
      <div className="card">
        <div className="card-header">
          <h3>
            <DollarSign size={20} />
            Resumen y Valor Presente Neto (VPN)
          </h3>
        </div>
        <div className="npv-grid">
          <div className="npv-card">
            <div className="npv-label">VPN (Tasa 10%)</div>
            <div className={`npv-value ${calculateNPV(10) >= 0 ? 'positive' : 'negative'}`}>
              {formatCurrency(calculateNPV(10))}
            </div>
          </div>
          <div className="npv-card">
            <div className="npv-label">VPN (Tasa 12%)</div>
            <div className={`npv-value ${calculateNPV(12) >= 0 ? 'positive' : 'negative'}`}>
              {formatCurrency(calculateNPV(12))}
            </div>
          </div>
          <div className="npv-card">
            <div className="npv-label">VPN (Tasa 15%)</div>
            <div className={`npv-value ${calculateNPV(15) >= 0 ? 'positive' : 'negative'}`}>
              {formatCurrency(calculateNPV(15))}
            </div>
          </div>
        </div>
        <div className="npv-info">
          <p>
            <strong>Interpretación:</strong> Un VPN positivo indica que el proyecto genera valor y es financieramente viable.
            Un VPN negativo sugiere que el proyecto destruye valor a la tasa de descuento aplicada.
          </p>
        </div>
      </div>
    </div>
  );
};

export default CashFlow;
