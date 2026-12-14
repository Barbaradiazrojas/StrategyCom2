import { accountDataStorage } from '../../../services/accountDataStorage.js';
// frontend/src/pages/app/financial/InitialInvestment.jsx
import React, { useState, useEffect } from 'react';
import {
  DollarSign,
  Plus,
  Trash2,
  Save,
  Download,
  CheckCircle2,
  AlertCircle,
  Building,
  Package,
  Briefcase,
  Calculator
} from 'lucide-react';
import './InitialInvestment.css';

const InitialInvestment = () => {
  const [projectName, setProjectName] = useState('');
  const [currency, setCurrency] = useState('USD');

  // Activos Fijos
  const [fixedAssets, setFixedAssets] = useState([
    { id: 1, category: 'Maquinaria y Equipo', item: '', quantity: 1, unitCost: 0, totalCost: 0 }
  ]);

  // Capital de Trabajo
  const [workingCapital, setWorkingCapital] = useState([
    { id: 1, category: 'Inventario Inicial', description: '', amount: 0 }
  ]);

  // Gastos Pre-Operativos
  const [preOperativeExpenses, setPreOperativeExpenses] = useState([
    { id: 1, category: 'Gastos Legales', description: '', amount: 0 }
  ]);

  const [saved, setSaved] = useState(false);
  const [errors, setErrors] = useState({});

  // Categorías predefinidas
  const assetCategories = [
    'Maquinaria y Equipo',
    'Mobiliario y Equipamiento',
    'Vehículos',
    'Equipo de Cómputo',
    'Instalaciones',
    'Otros Activos Fijos'
  ];

  const workingCapitalCategories = [
    'Inventario Inicial',
    'Cuentas por Cobrar',
    'Efectivo Operativo',
    'Otros'
  ];

  const preOperativeCategories = [
    'Gastos Legales',
    'Gastos de Constitución',
    'Licencias y Permisos',
    'Capacitación Inicial',
    'Marketing Pre-Lanzamiento',
    'Otros Gastos Pre-Operativos'
  ];

  // Cargar datos guardados
  useEffect(() => {
    const savedData = accountDataStorage.getItem('initialInvestmentData');
    if (savedData) {
      const data = JSON.parse(savedData);
      setProjectName(data.projectName || '');
      setCurrency(data.currency || 'USD');
      setFixedAssets(data.fixedAssets || fixedAssets);
      setWorkingCapital(data.workingCapital || workingCapital);
      setPreOperativeExpenses(data.preOperativeExpenses || preOperativeExpenses);
    }
  }, []);

  // Handlers para activos fijos
  const addFixedAsset = () => {
    const newId = Math.max(...fixedAssets.map(a => a.id), 0) + 1;
    setFixedAssets([...fixedAssets, {
      id: newId,
      category: 'Maquinaria y Equipo',
      item: '',
      quantity: 1,
      unitCost: 0,
      totalCost: 0
    }]);
    setSaved(false);
  };

  const updateFixedAsset = (id, field, value) => {
    setFixedAssets(fixedAssets.map(asset => {
      if (asset.id === id) {
        const updated = { ...asset, [field]: value };
        if (field === 'quantity' || field === 'unitCost') {
          updated.totalCost = (parseFloat(updated.quantity) || 0) * (parseFloat(updated.unitCost) || 0);
        }
        return updated;
      }
      return asset;
    }));
    setSaved(false);
  };

  const removeFixedAsset = (id) => {
    if (fixedAssets.length > 1) {
      setFixedAssets(fixedAssets.filter(a => a.id !== id));
      setSaved(false);
    }
  };

  // Handlers para capital de trabajo
  const addWorkingCapital = () => {
    const newId = Math.max(...workingCapital.map(w => w.id), 0) + 1;
    setWorkingCapital([...workingCapital, {
      id: newId,
      category: 'Inventario Inicial',
      description: '',
      amount: 0
    }]);
    setSaved(false);
  };

  const updateWorkingCapital = (id, field, value) => {
    setWorkingCapital(workingCapital.map(w =>
      w.id === id ? { ...w, [field]: value } : w
    ));
    setSaved(false);
  };

  const removeWorkingCapital = (id) => {
    if (workingCapital.length > 1) {
      setWorkingCapital(workingCapital.filter(w => w.id !== id));
      setSaved(false);
    }
  };

  // Handlers para gastos pre-operativos
  const addPreOperativeExpense = () => {
    const newId = Math.max(...preOperativeExpenses.map(e => e.id), 0) + 1;
    setPreOperativeExpenses([...preOperativeExpenses, {
      id: newId,
      category: 'Gastos Legales',
      description: '',
      amount: 0
    }]);
    setSaved(false);
  };

  const updatePreOperativeExpense = (id, field, value) => {
    setPreOperativeExpenses(preOperativeExpenses.map(e =>
      e.id === id ? { ...e, [field]: value } : e
    ));
    setSaved(false);
  };

  const removePreOperativeExpense = (id) => {
    if (preOperativeExpenses.length > 1) {
      setPreOperativeExpenses(preOperativeExpenses.filter(e => e.id !== id));
      setSaved(false);
    }
  };

  // Cálculos
  const calculateFixedAssetsTotal = () => {
    return fixedAssets.reduce((sum, asset) => sum + (parseFloat(asset.totalCost) || 0), 0);
  };

  const calculateWorkingCapitalTotal = () => {
    return workingCapital.reduce((sum, item) => sum + (parseFloat(item.amount) || 0), 0);
  };

  const calculatePreOperativeTotal = () => {
    return preOperativeExpenses.reduce((sum, expense) => sum + (parseFloat(expense.amount) || 0), 0);
  };

  const calculateTotalInvestment = () => {
    return calculateFixedAssetsTotal() + calculateWorkingCapitalTotal() + calculatePreOperativeTotal();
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
        fixedAssets,
        workingCapital,
        preOperativeExpenses,
        lastUpdated: new Date().toISOString()
      };
      accountDataStorage.setItem('initialInvestmentData', JSON.stringify(dataToSave));
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    }
  };

  // Exportar
  const handleExport = () => {
    const dataToExport = {
      projectName,
      currency,
      fixedAssets,
      workingCapital,
      preOperativeExpenses,
      summary: {
        fixedAssetsTotal: calculateFixedAssetsTotal(),
        workingCapitalTotal: calculateWorkingCapitalTotal(),
        preOperativeTotal: calculatePreOperativeTotal(),
        totalInvestment: calculateTotalInvestment()
      },
      exportDate: new Date().toISOString()
    };

    const blob = new Blob([JSON.stringify(dataToExport, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `inversion-inicial-${projectName.replace(/\s+/g, '-').toLowerCase()}.json`;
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
    <div className="initial-investment-container">
      {/* Header */}
      <div className="page-header">
        <div className="header-content">
          <DollarSign size={32} className="header-icon" />
          <div>
            <h1>Inversión Inicial</h1>
            <p>Detalla la inversión necesaria para iniciar tu proyecto</p>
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
          <span>¡Inversión inicial guardada exitosamente!</span>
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

      {/* Resumen de Inversión */}
      <div className="investment-summary-grid">
        <div className="summary-card blue">
          <Building size={32} />
          <div className="summary-content">
            <div className="summary-label">Activos Fijos</div>
            <div className="summary-value">{formatCurrency(calculateFixedAssetsTotal())}</div>
            <div className="summary-detail">{fixedAssets.length} items</div>
          </div>
        </div>
        <div className="summary-card green">
          <Package size={32} />
          <div className="summary-content">
            <div className="summary-label">Capital de Trabajo</div>
            <div className="summary-value">{formatCurrency(calculateWorkingCapitalTotal())}</div>
            <div className="summary-detail">{workingCapital.length} items</div>
          </div>
        </div>
        <div className="summary-card purple">
          <Briefcase size={32} />
          <div className="summary-content">
            <div className="summary-label">Gastos Pre-Operativos</div>
            <div className="summary-value">{formatCurrency(calculatePreOperativeTotal())}</div>
            <div className="summary-detail">{preOperativeExpenses.length} items</div>
          </div>
        </div>
        <div className="summary-card orange">
          <Calculator size={32} />
          <div className="summary-content">
            <div className="summary-label">Inversión Total</div>
            <div className="summary-value">{formatCurrency(calculateTotalInvestment())}</div>
            <div className="summary-detail">Requerida para iniciar</div>
          </div>
        </div>
      </div>

      {/* Activos Fijos */}
      <div className="card">
        <div className="card-header">
          <div>
            <h3>
              <Building size={20} />
              Activos Fijos
            </h3>
            <p className="card-subtitle">Inversiones en bienes tangibles de larga duración</p>
          </div>
          <button className="btn-primary-small" onClick={addFixedAsset}>
            <Plus size={16} />
            Agregar Activo
          </button>
        </div>
        <div className="table-container">
          <table className="budget-table">
            <thead>
              <tr>
                <th>Categoría</th>
                <th>Item</th>
                <th>Cantidad</th>
                <th>Costo Unitario</th>
                <th>Costo Total</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {fixedAssets.map(asset => (
                <tr key={asset.id}>
                  <td>
                    <select
                      value={asset.category}
                      onChange={(e) => updateFixedAsset(asset.id, 'category', e.target.value)}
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
                      value={asset.item}
                      onChange={(e) => updateFixedAsset(asset.id, 'item', e.target.value)}
                      placeholder="Ej: Computadora portátil HP"
                      className="table-input"
                    />
                  </td>
                  <td>
                    <input
                      type="number"
                      value={asset.quantity}
                      onChange={(e) => updateFixedAsset(asset.id, 'quantity', e.target.value)}
                      min="1"
                      className="table-input-small"
                    />
                  </td>
                  <td>
                    <input
                      type="number"
                      value={asset.unitCost}
                      onChange={(e) => updateFixedAsset(asset.id, 'unitCost', e.target.value)}
                      min="0"
                      step="0.01"
                      className="table-input"
                    />
                  </td>
                  <td className="total-cell">
                    {formatCurrency(asset.totalCost)}
                  </td>
                  <td>
                    <button
                      className="btn-icon-danger"
                      onClick={() => removeFixedAsset(asset.id)}
                      disabled={fixedAssets.length === 1}
                    >
                      <Trash2 size={16} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr>
                <td colSpan="4" className="footer-label">Subtotal Activos Fijos</td>
                <td className="footer-value">{formatCurrency(calculateFixedAssetsTotal())}</td>
                <td></td>
              </tr>
            </tfoot>
          </table>
        </div>
      </div>

      {/* Capital de Trabajo */}
      <div className="card">
        <div className="card-header">
          <div>
            <h3>
              <Package size={20} />
              Capital de Trabajo
            </h3>
            <p className="card-subtitle">Recursos necesarios para operar en el corto plazo</p>
          </div>
          <button className="btn-primary-small" onClick={addWorkingCapital}>
            <Plus size={16} />
            Agregar Item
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
              {workingCapital.map(item => (
                <tr key={item.id}>
                  <td>
                    <select
                      value={item.category}
                      onChange={(e) => updateWorkingCapital(item.id, 'category', e.target.value)}
                      className="table-select"
                    >
                      {workingCapitalCategories.map(cat => (
                        <option key={cat} value={cat}>{cat}</option>
                      ))}
                    </select>
                  </td>
                  <td>
                    <input
                      type="text"
                      value={item.description}
                      onChange={(e) => updateWorkingCapital(item.id, 'description', e.target.value)}
                      placeholder="Ej: Inventario inicial de productos"
                      className="table-input"
                    />
                  </td>
                  <td>
                    <input
                      type="number"
                      value={item.amount}
                      onChange={(e) => updateWorkingCapital(item.id, 'amount', e.target.value)}
                      min="0"
                      step="0.01"
                      className="table-input"
                    />
                  </td>
                  <td>
                    <button
                      className="btn-icon-danger"
                      onClick={() => removeWorkingCapital(item.id)}
                      disabled={workingCapital.length === 1}
                    >
                      <Trash2 size={16} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr>
                <td colSpan="2" className="footer-label">Subtotal Capital de Trabajo</td>
                <td className="footer-value">{formatCurrency(calculateWorkingCapitalTotal())}</td>
                <td></td>
              </tr>
            </tfoot>
          </table>
        </div>
      </div>

      {/* Gastos Pre-Operativos */}
      <div className="card">
        <div className="card-header">
          <div>
            <h3>
              <Briefcase size={20} />
              Gastos Pre-Operativos
            </h3>
            <p className="card-subtitle">Gastos necesarios antes de iniciar operaciones</p>
          </div>
          <button className="btn-primary-small" onClick={addPreOperativeExpense}>
            <Plus size={16} />
            Agregar Gasto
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
              {preOperativeExpenses.map(expense => (
                <tr key={expense.id}>
                  <td>
                    <select
                      value={expense.category}
                      onChange={(e) => updatePreOperativeExpense(expense.id, 'category', e.target.value)}
                      className="table-select"
                    >
                      {preOperativeCategories.map(cat => (
                        <option key={cat} value={cat}>{cat}</option>
                      ))}
                    </select>
                  </td>
                  <td>
                    <input
                      type="text"
                      value={expense.description}
                      onChange={(e) => updatePreOperativeExpense(expense.id, 'description', e.target.value)}
                      placeholder="Ej: Registro de marca y patentes"
                      className="table-input"
                    />
                  </td>
                  <td>
                    <input
                      type="number"
                      value={expense.amount}
                      onChange={(e) => updatePreOperativeExpense(expense.id, 'amount', e.target.value)}
                      min="0"
                      step="0.01"
                      className="table-input"
                    />
                  </td>
                  <td>
                    <button
                      className="btn-icon-danger"
                      onClick={() => removePreOperativeExpense(expense.id)}
                      disabled={preOperativeExpenses.length === 1}
                    >
                      <Trash2 size={16} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr>
                <td colSpan="2" className="footer-label">Subtotal Gastos Pre-Operativos</td>
                <td className="footer-value">{formatCurrency(calculatePreOperativeTotal())}</td>
                <td></td>
              </tr>
            </tfoot>
          </table>
        </div>
      </div>

      {/* Total de Inversión */}
      <div className="card total-card">
        <div className="total-content">
          <div className="total-label">
            <Calculator size={24} />
            <span>Inversión Inicial Total Requerida</span>
          </div>
          <div className="total-value">{formatCurrency(calculateTotalInvestment())}</div>
        </div>
      </div>
    </div>
  );
};

export default InitialInvestment;
