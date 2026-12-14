import { accountDataStorage } from '../../../services/accountDataStorage.js';
// frontend/src/pages/app/financial/FinancedFlow.jsx
import React, { useState, useEffect } from 'react';
import {
  TrendingUp,
  Save,
  Download,
  CheckCircle2,
  AlertCircle,
  DollarSign,
  CreditCard
} from 'lucide-react';
import './FinancedFlow.css';

const FinancedFlow = () => {
  const [projectName, setProjectName] = useState('');
  const [currency, setCurrency] = useState('USD');
  const [years, setYears] = useState(5);

  // Datos del financiamiento
  const [loanAmount, setLoanAmount] = useState(0);
  const [interestRate, setInterestRate] = useState(0);
  const [loanTerm, setLoanTerm] = useState(5);
  const [gracePeriod, setGracePeriod] = useState(0);

  // Flujo de caja operativo por año
  const [operatingCashFlow, setOperatingCashFlow] = useState({
    year1: 0,
    year2: 0,
    year3: 0,
    year4: 0,
    year5: 0
  });

  // Capital propio
  const [ownCapital, setOwnCapital] = useState(0);

  const [saved, setSaved] = useState(false);
  const [errors, setErrors] = useState({});

  // Cargar datos guardados
  useEffect(() => {
    const savedData = accountDataStorage.getItem('financedFlowData');
    if (savedData) {
      const data = JSON.parse(savedData);
      setProjectName(data.projectName || '');
      setCurrency(data.currency || 'USD');
      setYears(data.years || 5);
      setLoanAmount(data.loanAmount || 0);
      setInterestRate(data.interestRate || 0);
      setLoanTerm(data.loanTerm || 5);
      setGracePeriod(data.gracePeriod || 0);
      setOperatingCashFlow(data.operatingCashFlow || operatingCashFlow);
      setOwnCapital(data.ownCapital || 0);
    }
  }, []);

  const updateOperatingCashFlow = (year, value) => {
    setOperatingCashFlow({
      ...operatingCashFlow,
      [year]: value
    });
    setSaved(false);
  };

  // Cálculos
  const calculateMonthlyPayment = () => {
    const principal = parseFloat(loanAmount) || 0;
    const monthlyRate = (parseFloat(interestRate) || 0) / 100 / 12;
    const months = (parseInt(loanTerm) || 1) * 12;

    if (monthlyRate === 0) return principal / months;

    return principal * (monthlyRate * Math.pow(1 + monthlyRate, months)) /
           (Math.pow(1 + monthlyRate, months) - 1);
  };

  const calculateYearlyLoanPayment = (year) => {
    const grace = parseInt(gracePeriod) || 0;
    if (year <= grace) return 0;

    const monthlyPayment = calculateMonthlyPayment();
    return monthlyPayment * 12;
  };

  const calculateInterestPayment = (year, remainingBalance) => {
    const rate = (parseFloat(interestRate) || 0) / 100;
    return remainingBalance * rate;
  };

  const calculatePrincipalPayment = (year, interestPayment) => {
    const yearlyPayment = calculateYearlyLoanPayment(year);
    return yearlyPayment - interestPayment;
  };

  const calculateRemainingBalance = (year) => {
    let balance = parseFloat(loanAmount) || 0;
    const grace = parseInt(gracePeriod) || 0;

    for (let i = 1; i <= year; i++) {
      if (i > grace) {
        const interest = calculateInterestPayment(i, balance);
        const principal = calculatePrincipalPayment(i, interest);
        balance -= principal;
      }
    }

    return Math.max(balance, 0);
  };

  const calculateYearFinancedFlow = (year) => {
    const yearNum = parseInt(year.replace('year', ''));
    const operatingFlow = parseFloat(operatingCashFlow[year]) || 0;
    const loanPayment = calculateYearlyLoanPayment(yearNum);

    // En el año 1, agregar el desembolso del préstamo
    const loanDisbursement = yearNum === 1 ? (parseFloat(loanAmount) || 0) : 0;

    return operatingFlow + loanDisbursement - loanPayment;
  };

  const calculateCumulativeFinancedFlow = (year) => {
    const yearNum = parseInt(year.replace('year', ''));
    let cumulative = parseFloat(ownCapital) || 0;

    for (let i = 1; i <= yearNum; i++) {
      cumulative += calculateYearFinancedFlow(`year${i}`);
    }

    return cumulative;
  };

  const calculateFinancedNPV = (discountRate = 10) => {
    let npv = parseFloat(ownCapital) || 0;

    for (let i = 1; i <= years; i++) {
      const financedFlow = calculateYearFinancedFlow(`year${i}`);
      npv += financedFlow / Math.pow(1 + discountRate / 100, i);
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
        loanAmount,
        interestRate,
        loanTerm,
        gracePeriod,
        operatingCashFlow,
        ownCapital,
        lastUpdated: new Date().toISOString()
      };
      accountDataStorage.setItem('financedFlowData', JSON.stringify(dataToSave));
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
      financing: {
        loanAmount,
        interestRate,
        loanTerm,
        gracePeriod,
        monthlyPayment: calculateMonthlyPayment(),
        ownCapital
      },
      operatingCashFlow,
      financedFlow: Array.from({ length: years }, (_, i) => ({
        year: i + 1,
        operatingFlow: parseFloat(operatingCashFlow[`year${i + 1}`]) || 0,
        loanDisbursement: i === 0 ? parseFloat(loanAmount) || 0 : 0,
        loanPayment: calculateYearlyLoanPayment(i + 1),
        financedFlow: calculateYearFinancedFlow(`year${i + 1}`),
        cumulativeFlow: calculateCumulativeFinancedFlow(`year${i + 1}`),
        remainingBalance: calculateRemainingBalance(i + 1)
      })),
      npv: {
        rate10: calculateFinancedNPV(10),
        rate12: calculateFinancedNPV(12),
        rate15: calculateFinancedNPV(15)
      },
      exportDate: new Date().toISOString()
    };

    const blob = new Blob([JSON.stringify(dataToExport, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `flujo-financiado-${projectName.replace(/\s+/g, '-').toLowerCase()}.json`;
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
    <div className="financed-flow-container">
      {/* Header */}
      <div className="page-header">
        <div className="header-content">
          <TrendingUp size={32} className="header-icon" />
          <div>
            <h1>Flujo de Caja Financiado</h1>
            <p>Analiza el flujo de caja considerando financiamiento externo</p>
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
          <span>¡Flujo financiado guardado exitosamente!</span>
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
      </div>

      {/* Datos del Financiamiento */}
      <div className="card">
        <div className="card-header">
          <h3>
            <CreditCard size={20} />
            Datos del Financiamiento
          </h3>
        </div>
        <div className="form-grid-3">
          <div className="form-group">
            <label>Capital Propio</label>
            <input
              type="number"
              value={ownCapital}
              onChange={(e) => {
                setOwnCapital(e.target.value);
                setSaved(false);
              }}
              min="0"
              step="0.01"
              placeholder="0.00"
            />
          </div>
          <div className="form-group">
            <label>Monto del Préstamo</label>
            <input
              type="number"
              value={loanAmount}
              onChange={(e) => {
                setLoanAmount(e.target.value);
                setSaved(false);
              }}
              min="0"
              step="0.01"
              placeholder="0.00"
            />
          </div>
          <div className="form-group">
            <label>Tasa de Interés Anual (%)</label>
            <input
              type="number"
              value={interestRate}
              onChange={(e) => {
                setInterestRate(e.target.value);
                setSaved(false);
              }}
              min="0"
              step="0.01"
              placeholder="0.00"
            />
          </div>
          <div className="form-group">
            <label>Plazo del Préstamo (años)</label>
            <input
              type="number"
              value={loanTerm}
              onChange={(e) => {
                setLoanTerm(e.target.value);
                setSaved(false);
              }}
              min="1"
            />
          </div>
          <div className="form-group">
            <label>Período de Gracia (años)</label>
            <input
              type="number"
              value={gracePeriod}
              onChange={(e) => {
                setGracePeriod(e.target.value);
                setSaved(false);
              }}
              min="0"
            />
          </div>
          <div className="form-group">
            <label>Pago Anual Estimado</label>
            <div className="calculated-value">
              {formatCurrency(calculateMonthlyPayment() * 12)}
            </div>
          </div>
        </div>
      </div>

      {/* Flujo Operativo por Año */}
      <div className="card">
        <div className="card-header">
          <h3>Flujo de Caja Operativo por Año</h3>
          <p className="card-subtitle">Ingresa el flujo de caja operativo proyectado para cada año</p>
        </div>
        <div className="form-grid-5">
          {Array.from({ length: years }, (_, i) => i + 1).map(yearNum => (
            <div key={yearNum} className="form-group">
              <label>Año {yearNum}</label>
              <input
                type="number"
                value={operatingCashFlow[`year${yearNum}`]}
                onChange={(e) => updateOperatingCashFlow(`year${yearNum}`, e.target.value)}
                step="0.01"
                placeholder="0.00"
              />
            </div>
          ))}
        </div>
      </div>

      {/* Tabla de Flujo Financiado */}
      <div className="card">
        <div className="card-header">
          <h3>
            <DollarSign size={20} />
            Flujo de Caja Financiado
          </h3>
        </div>
        <div className="table-container">
          <table className="summary-table">
            <thead>
              <tr>
                <th>Concepto</th>
                {Array.from({ length: years }, (_, i) => i + 1).map(yearNum => (
                  <th key={yearNum}>Año {yearNum}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              <tr>
                <td className="concept-cell">Flujo Operativo</td>
                {Array.from({ length: years }, (_, i) => i + 1).map(yearNum => (
                  <td key={yearNum} className="value-cell">
                    {formatCurrency(parseFloat(operatingCashFlow[`year${yearNum}`]) || 0)}
                  </td>
                ))}
              </tr>
              <tr className="highlight-row">
                <td className="concept-cell">Desembolso Préstamo</td>
                {Array.from({ length: years }, (_, i) => i + 1).map(yearNum => (
                  <td key={yearNum} className="value-cell positive">
                    {formatCurrency(yearNum === 1 ? parseFloat(loanAmount) || 0 : 0)}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="concept-cell">Pago de Préstamo</td>
                {Array.from({ length: years }, (_, i) => i + 1).map(yearNum => (
                  <td key={yearNum} className="value-cell negative">
                    -{formatCurrency(calculateYearlyLoanPayment(yearNum))}
                  </td>
                ))}
              </tr>
              <tr className="total-row">
                <td className="concept-cell">Flujo Financiado Neto</td>
                {Array.from({ length: years }, (_, i) => i + 1).map(yearNum => (
                  <td key={yearNum} className="value-cell">
                    {formatCurrency(calculateYearFinancedFlow(`year${yearNum}`))}
                  </td>
                ))}
              </tr>
              <tr className="cumulative-row">
                <td className="concept-cell">Flujo Acumulado</td>
                {Array.from({ length: years }, (_, i) => i + 1).map(yearNum => (
                  <td key={yearNum} className={`value-cell ${calculateCumulativeFinancedFlow(`year${yearNum}`) >= 0 ? 'positive' : 'negative'}`}>
                    {formatCurrency(calculateCumulativeFinancedFlow(`year${yearNum}`))}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="concept-cell">Saldo Préstamo</td>
                {Array.from({ length: years }, (_, i) => i + 1).map(yearNum => (
                  <td key={yearNum} className="value-cell">
                    {formatCurrency(calculateRemainingBalance(yearNum))}
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      {/* VPN Financiado */}
      <div className="card">
        <div className="card-header">
          <h3>Valor Presente Neto (VPN) Financiado</h3>
        </div>
        <div className="npv-grid">
          <div className="npv-card">
            <div className="npv-label">VPN (Tasa 10%)</div>
            <div className={`npv-value ${calculateFinancedNPV(10) >= 0 ? 'positive' : 'negative'}`}>
              {formatCurrency(calculateFinancedNPV(10))}
            </div>
          </div>
          <div className="npv-card">
            <div className="npv-label">VPN (Tasa 12%)</div>
            <div className={`npv-value ${calculateFinancedNPV(12) >= 0 ? 'positive' : 'negative'}`}>
              {formatCurrency(calculateFinancedNPV(12))}
            </div>
          </div>
          <div className="npv-card">
            <div className="npv-label">VPN (Tasa 15%)</div>
            <div className={`npv-value ${calculateFinancedNPV(15) >= 0 ? 'positive' : 'negative'}`}>
              {formatCurrency(calculateFinancedNPV(15))}
            </div>
          </div>
        </div>
        <div className="npv-info">
          <p>
            <strong>Interpretación:</strong> El VPN financiado considera el impacto del financiamiento externo en la viabilidad del proyecto.
            Un VPN positivo indica que el proyecto genera valor incluso considerando el costo del financiamiento.
          </p>
        </div>
      </div>
    </div>
  );
};

export default FinancedFlow;
