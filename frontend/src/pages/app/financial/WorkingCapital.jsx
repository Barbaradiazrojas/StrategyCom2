import { accountDataStorage } from '../../../services/accountDataStorage.js';
// frontend/src/pages/app/financial/WorkingCapital.jsx
import React, { useState, useEffect } from 'react';
import {
  Briefcase,
  Plus,
  Trash2,
  Save,
  Download,
  CheckCircle2,
  AlertCircle,
  Calculator,
  TrendingUp
} from 'lucide-react';
import './WorkingCapital.css';

const WorkingCapital = () => {
  const [projectName, setProjectName] = useState('');
  const [currency, setCurrency] = useState('USD');

  // Activos Corrientes
  const [currentAssets, setCurrentAssets] = useState([
    { id: 1, category: 'Efectivo y Equivalentes', amount: 0, description: '' },
    { id: 2, category: 'Cuentas por Cobrar', amount: 0, description: '' },
    { id: 3, category: 'Inventarios', amount: 0, description: '' }
  ]);

  // Pasivos Corrientes
  const [currentLiabilities, setCurrentLiabilities] = useState([
    { id: 1, category: 'Cuentas por Pagar', amount: 0, description: '' },
    { id: 2, category: 'Deudas Corto Plazo', amount: 0, description: '' }
  ]);

  const [saved, setSaved] = useState(false);
  const [errors, setErrors] = useState({});

  // Categorías predefinidas
  const assetCategories = [
    'Efectivo y Equivalentes',
    'Cuentas por Cobrar',
    'Inventarios',
    'Pagos Anticipados',
    'Otros Activos Corrientes'
  ];

  const liabilityCategories = [
    'Cuentas por Pagar',
    'Deudas Corto Plazo',
    'Salarios por Pagar',
    'Impuestos por Pagar',
    'Otros Pasivos Corrientes'
  ];

  // Cargar datos guardados
  useEffect(() => {
    const savedData = accountDataStorage.getItem('workingCapitalData');
    if (savedData) {
      const data = JSON.parse(savedData);
      setProjectName(data.projectName || '');
      setCurrency(data.currency || 'USD');
      setCurrentAssets(data.currentAssets || currentAssets);
      setCurrentLiabilities(data.currentLiabilities || currentLiabilities);
    }
  }, []);

  // Handlers para activos corrientes
  const addCurrentAsset = () => {
    const newId = Math.max(...currentAssets.map(a => a.id), 0) + 1;
    setCurrentAssets([...currentAssets, {
      id: newId,
      category: 'Efectivo y Equivalentes',
      amount: 0,
      description: ''
    }]);
    setSaved(false);
  };

  const updateCurrentAsset = (id, field, value) => {
    setCurrentAssets(currentAssets.map(asset =>
      asset.id === id ? { ...asset, [field]: value } : asset
    ));
    setSaved(false);
  };

  const removeCurrentAsset = (id) => {
    if (currentAssets.length > 1) {
      setCurrentAssets(currentAssets.filter(a => a.id !== id));
      setSaved(false);
    }
  };

  // Handlers para pasivos corrientes
  const addCurrentLiability = () => {
    const newId = Math.max(...currentLiabilities.map(l => l.id), 0) + 1;
    setCurrentLiabilities([...currentLiabilities, {
      id: newId,
      category: 'Cuentas por Pagar',
      amount: 0,
      description: ''
    }]);
    setSaved(false);
  };

  const updateCurrentLiability = (id, field, value) => {
    setCurrentLiabilities(currentLiabilities.map(liability =>
      liability.id === id ? { ...liability, [field]: value } : liability
    ));
    setSaved(false);
  };

  const removeCurrentLiability = (id) => {
    if (currentLiabilities.length > 1) {
      setCurrentLiabilities(currentLiabilities.filter(l => l.id !== id));
      setSaved(false);
    }
  };

  // Cálculos
  const calculateTotalCurrentAssets = () => {
    return currentAssets.reduce((sum, asset) => sum + (parseFloat(asset.amount) || 0), 0);
  };

  const calculateTotalCurrentLiabilities = () => {
    return currentLiabilities.reduce((sum, liability) => sum + (parseFloat(liability.amount) || 0), 0);
  };

  const calculateWorkingCapital = () => {
    return calculateTotalCurrentAssets() - calculateTotalCurrentLiabilities();
  };

  const calculateCurrentRatio = () => {
    const liabilities = calculateTotalCurrentLiabilities();
    if (liabilities === 0) return 0;
    return calculateTotalCurrentAssets() / liabilities;
  };

  const calculateQuickRatio = () => {
    const inventories = currentAssets
      .filter(a => a.category === 'Inventarios')
      .reduce((sum, a) => sum + (parseFloat(a.amount) || 0), 0);
    const quickAssets = calculateTotalCurrentAssets() - inventories;
    const liabilities = calculateTotalCurrentLiabilities();
    if (liabilities === 0) return 0;
    return quickAssets / liabilities;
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
        currentAssets,
        currentLiabilities,
        lastUpdated: new Date().toISOString()
      };
      accountDataStorage.setItem('workingCapitalData', JSON.stringify(dataToSave));
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    }
  };

  // Exportar
  const handleExport = () => {
    const dataToExport = {
      projectName,
      currency,
      currentAssets,
      currentLiabilities,
      calculations: {
        totalCurrentAssets: calculateTotalCurrentAssets(),
        totalCurrentLiabilities: calculateTotalCurrentLiabilities(),
        workingCapital: calculateWorkingCapital(),
        currentRatio: calculateCurrentRatio(),
        quickRatio: calculateQuickRatio()
      },
      exportDate: new Date().toISOString()
    };

    const blob = new Blob([JSON.stringify(dataToExport, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `capital-trabajo-${projectName.replace(/\s+/g, '-').toLowerCase()}.json`;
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
    <div className="working-capital-container">
      {/* Header */}
      <div className="page-header">
        <div className="header-content">
          <Briefcase size={32} className="header-icon" />
          <div>
            <h1>Capital de Trabajo</h1>
            <p>Calcula el capital de trabajo necesario para operar</p>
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
          <span>¡Capital de trabajo guardado exitosamente!</span>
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

      {/* Indicadores */}
      <div className="indicators-grid">
        <div className="indicator-card blue">
          <TrendingUp size={24} />
          <div className="indicator-content">
            <div className="indicator-label">Capital de Trabajo</div>
            <div className={`indicator-value ${calculateWorkingCapital() >= 0 ? 'positive' : 'negative'}`}>
              {formatCurrency(calculateWorkingCapital())}
            </div>
            <div className="indicator-detail">Activos - Pasivos Corrientes</div>
          </div>
        </div>
        <div className="indicator-card green">
          <Calculator size={24} />
          <div className="indicator-content">
            <div className="indicator-label">Ratio Corriente</div>
            <div className="indicator-value">{calculateCurrentRatio().toFixed(2)}</div>
            <div className="indicator-detail">
              {calculateCurrentRatio() >= 1.5 ? 'Saludable' : 'Requiere atención'}
            </div>
          </div>
        </div>
        <div className="indicator-card purple">
          <Calculator size={24} />
          <div className="indicator-content">
            <div className="indicator-label">Prueba Ácida</div>
            <div className="indicator-value">{calculateQuickRatio().toFixed(2)}</div>
            <div className="indicator-detail">
              {calculateQuickRatio() >= 1 ? 'Buena liquidez' : 'Liquidez ajustada'}
            </div>
          </div>
        </div>
      </div>

      {/* Activos Corrientes */}
      <div className="card">
        <div className="card-header">
          <div>
            <h3>Activos Corrientes</h3>
            <p className="card-subtitle">Recursos que se convierten en efectivo en menos de un año</p>
          </div>
          <button className="btn-primary-small" onClick={addCurrentAsset}>
            <Plus size={16} />
            Agregar Activo
          </button>
        </div>
        <div className="table-container">
          <table className="budget-table">
            <thead>
              <tr>
                <th>Categoría</th>
                <th>Descripción</th>
                <th>Monto</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {currentAssets.map(asset => (
                <tr key={asset.id}>
                  <td>
                    <select
                      value={asset.category}
                      onChange={(e) => updateCurrentAsset(asset.id, 'category', e.target.value)}
                      className="table-select"
                    >
                      {assetCategories.map(cat => (
                        <option key={cat} value={cat}>{cat}</option>
                      ))}
                    </select>
                  </td>
                  <td>
                    <input
                      type="text"
                      value={asset.description}
                      onChange={(e) => updateCurrentAsset(asset.id, 'description', e.target.value)}
                      placeholder="Detalle del activo"
                      className="table-input"
                    />
                  </td>
                  <td>
                    <input
                      type="number"
                      value={asset.amount}
                      onChange={(e) => updateCurrentAsset(asset.id, 'amount', e.target.value)}
                      min="0"
                      step="0.01"
                      className="table-input"
                    />
                  </td>
                  <td>
                    <button
                      className="btn-icon-danger"
                      onClick={() => removeCurrentAsset(asset.id)}
                      disabled={currentAssets.length === 1}
                    >
                      <Trash2 size={16} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr>
                <td colSpan="2" className="footer-label">Total Activos Corrientes</td>
                <td className="footer-value">{formatCurrency(calculateTotalCurrentAssets())}</td>
                <td></td>
              </tr>
            </tfoot>
          </table>
        </div>
      </div>

      {/* Pasivos Corrientes */}
      <div className="card">
        <div className="card-header">
          <div>
            <h3>Pasivos Corrientes</h3>
            <p className="card-subtitle">Obligaciones que deben pagarse en menos de un año</p>
          </div>
          <button className="btn-primary-small" onClick={addCurrentLiability}>
            <Plus size={16} />
            Agregar Pasivo
          </button>
        </div>
        <div className="table-container">
          <table className="budget-table">
            <thead>
              <tr>
                <th>Categoría</th>
                <th>Descripción</th>
                <th>Monto</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {currentLiabilities.map(liability => (
                <tr key={liability.id}>
                  <td>
                    <select
                      value={liability.category}
                      onChange={(e) => updateCurrentLiability(liability.id, 'category', e.target.value)}
                      className="table-select"
                    >
                      {liabilityCategories.map(cat => (
                        <option key={cat} value={cat}>{cat}</option>
                      ))}
                    </select>
                  </td>
                  <td>
                    <input
                      type="text"
                      value={liability.description}
                      onChange={(e) => updateCurrentLiability(liability.id, 'description', e.target.value)}
                      placeholder="Detalle del pasivo"
                      className="table-input"
                    />
                  </td>
                  <td>
                    <input
                      type="number"
                      value={liability.amount}
                      onChange={(e) => updateCurrentLiability(liability.id, 'amount', e.target.value)}
                      min="0"
                      step="0.01"
                      className="table-input"
                    />
                  </td>
                  <td>
                    <button
                      className="btn-icon-danger"
                      onClick={() => removeCurrentLiability(liability.id)}
                      disabled={currentLiabilities.length === 1}
                    >
                      <Trash2 size={16} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr>
                <td colSpan="2" className="footer-label">Total Pasivos Corrientes</td>
                <td className="footer-value">{formatCurrency(calculateTotalCurrentLiabilities())}</td>
                <td></td>
              </tr>
            </tfoot>
          </table>
        </div>
      </div>

      {/* Interpretación */}
      <div className="info-card">
        <h3 className="info-title">Interpretación de Indicadores</h3>
        <div className="info-grid">
          <div className="info-item">
            <strong>Capital de Trabajo:</strong>
            <p>Diferencia entre activos y pasivos corrientes. Un valor positivo indica que la empresa puede cubrir sus obligaciones de corto plazo.</p>
          </div>
          <div className="info-item">
            <strong>Ratio Corriente:</strong>
            <p>Mide la capacidad de pagar deudas de corto plazo. Un ratio mayor a 1.5 es considerado saludable.</p>
          </div>
          <div className="info-item">
            <strong>Prueba Ácida (Quick Ratio):</strong>
            <p>Mide liquidez sin considerar inventarios. Un ratio mayor a 1 indica buena capacidad de pago inmediato.</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default WorkingCapital;
