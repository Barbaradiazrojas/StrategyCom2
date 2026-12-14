import { accountDataStorage } from '../../../services/accountDataStorage.js';
// frontend/src/pages/app/financial/Depeciation.jsx
import React, { useState, useEffect } from 'react';
import {
  TrendingDown,
  Plus,
  Trash2,
  Save,
  Download,
  CheckCircle2,
  AlertCircle,
  Calculator,
  Calendar
} from 'lucide-react';
import './Depeciation.css';

const Depeciation = () => {
  const [projectName, setProjectName] = useState('');
  const [currency, setCurrency] = useState('USD');
  const [depreciationMethod, setDepreciationMethod] = useState('lineal');

  // Activos depreciables
  const [assets, setAssets] = useState([
    {
      id: 1,
      name: '',
      category: 'Maquinaria y Equipo',
      acquisitionCost: 0,
      salvageValue: 0,
      usefulLife: 5,
      acquisitionDate: new Date().toISOString().split('T')[0]
    }
  ]);

  const [saved, setSaved] = useState(false);
  const [errors, setErrors] = useState({});

  // Categorías de activos
  const assetCategories = [
    { value: 'Maquinaria y Equipo', life: 10 },
    { value: 'Vehículos', life: 5 },
    { value: 'Mobiliario y Equipo de Oficina', life: 10 },
    { value: 'Equipo de Cómputo', life: 3 },
    { value: 'Edificios e Instalaciones', life: 20 },
    { value: 'Otros', life: 5 }
  ];

  // Cargar datos guardados
  useEffect(() => {
    const savedData = accountDataStorage.getItem('depreciationData');
    if (savedData) {
      const data = JSON.parse(savedData);
      setProjectName(data.projectName || '');
      setCurrency(data.currency || 'USD');
      setDepreciationMethod(data.depreciationMethod || 'lineal');
      setAssets(data.assets || assets);
    }
  }, []);

  // Handlers
  const addAsset = () => {
    const newId = Math.max(...assets.map(a => a.id), 0) + 1;
    setAssets([...assets, {
      id: newId,
      name: '',
      category: 'Maquinaria y Equipo',
      acquisitionCost: 0,
      salvageValue: 0,
      usefulLife: 5,
      acquisitionDate: new Date().toISOString().split('T')[0]
    }]);
    setSaved(false);
  };

  const updateAsset = (id, field, value) => {
    setAssets(assets.map(asset => {
      if (asset.id === id) {
        const updated = { ...asset, [field]: value };
        // Si cambia la categoría, actualizar vida útil
        if (field === 'category') {
          const categoryInfo = assetCategories.find(c => c.value === value);
          updated.usefulLife = categoryInfo?.life || 5;
        }
        return updated;
      }
      return asset;
    }));
    setSaved(false);
  };

  const removeAsset = (id) => {
    if (assets.length > 1) {
      setAssets(assets.filter(a => a.id !== id));
      setSaved(false);
    }
  };

  // Cálculos de depreciación
  const calculateAnnualDepreciation = (asset) => {
    const depreciableValue = (parseFloat(asset.acquisitionCost) || 0) - (parseFloat(asset.salvageValue) || 0);
    const years = parseInt(asset.usefulLife) || 1;

    if (depreciationMethod === 'lineal') {
      return depreciableValue / years;
    } else if (depreciationMethod === 'acelerada') {
      // Método de saldo decreciente (2x)
      return (depreciableValue / years) * 2;
    }
    return 0;
  };

  const calculateAccumulatedDepreciation = (asset, year) => {
    const annualDepreciation = calculateAnnualDepreciation(asset);
    return Math.min(annualDepreciation * year, (parseFloat(asset.acquisitionCost) || 0) - (parseFloat(asset.salvageValue) || 0));
  };

  const calculateBookValue = (asset, year) => {
    const accumulatedDep = calculateAccumulatedDepreciation(asset, year);
    return (parseFloat(asset.acquisitionCost) || 0) - accumulatedDep;
  };

  const calculateTotalAnnualDepreciation = () => {
    return assets.reduce((sum, asset) => sum + calculateAnnualDepreciation(asset), 0);
  };

  // Validación
  const validateForm = () => {
    const newErrors = {};

    if (!projectName.trim()) {
      newErrors.projectName = 'El nombre del proyecto es requerido';
    }

    assets.forEach((asset, index) => {
      if (!asset.name.trim()) {
        newErrors[`asset_${asset.id}_name`] = `El nombre del activo ${index + 1} es requerido`;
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
        currency,
        depreciationMethod,
        assets,
        lastUpdated: new Date().toISOString()
      };
      accountDataStorage.setItem('depreciationData', JSON.stringify(dataToSave));
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    }
  };

  // Exportar
  const handleExport = () => {
    const dataToExport = {
      projectName,
      currency,
      depreciationMethod,
      assets,
      depreciationSchedule: assets.map(asset => ({
        asset: asset.name,
        category: asset.category,
        acquisitionCost: asset.acquisitionCost,
        salvageValue: asset.salvageValue,
        usefulLife: asset.usefulLife,
        annualDepreciation: calculateAnnualDepreciation(asset),
        yearlySchedule: Array.from({ length: parseInt(asset.usefulLife) }, (_, i) => ({
          year: i + 1,
          annualDepreciation: calculateAnnualDepreciation(asset),
          accumulatedDepreciation: calculateAccumulatedDepreciation(asset, i + 1),
          bookValue: calculateBookValue(asset, i + 1)
        }))
      })),
      exportDate: new Date().toISOString()
    };

    const blob = new Blob([JSON.stringify(dataToExport, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `depreciacion-${projectName.replace(/\s+/g, '-').toLowerCase()}.json`;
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
    <div className="depreciation-container">
      {/* Header */}
      <div className="page-header">
        <div className="header-content">
          <TrendingDown size={32} className="header-icon" />
          <div>
            <h1>Depreciación de Activos</h1>
            <p>Calcula la depreciación de activos fijos a lo largo de su vida útil</p>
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
          <span>¡Depreciación guardada exitosamente!</span>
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
            <label>Método de Depreciación</label>
            <select
              value={depreciationMethod}
              onChange={(e) => {
                setDepreciationMethod(e.target.value);
                setSaved(false);
              }}
            >
              <option value="lineal">Línea Recta</option>
              <option value="acelerada">Acelerada (Saldo Decreciente)</option>
            </select>
          </div>
        </div>
      </div>

      {/* Resumen */}
      <div className="summary-card-single">
        <Calculator size={32} />
        <div className="summary-content">
          <div className="summary-label">Depreciación Anual Total</div>
          <div className="summary-value">{formatCurrency(calculateTotalAnnualDepreciation())}</div>
          <div className="summary-detail">{assets.length} activos registrados</div>
        </div>
      </div>

      {/* Activos Depreciables */}
      <div className="card">
        <div className="card-header">
          <div>
            <h3>Activos Depreciables</h3>
            <p className="card-subtitle">Registra los activos sujetos a depreciación</p>
          </div>
          <button className="btn-primary-small" onClick={addAsset}>
            <Plus size={16} />
            Agregar Activo
          </button>
        </div>
        <div className="table-container">
          <table className="budget-table">
            <thead>
              <tr>
                <th>Nombre del Activo</th>
                <th>Categoría</th>
                <th>Costo de Adquisición</th>
                <th>Valor de Salvamento</th>
                <th>Vida Útil (años)</th>
                <th>Fecha de Adquisición</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {assets.map(asset => (
                <tr key={asset.id}>
                  <td>
                    <input
                      type="text"
                      value={asset.name}
                      onChange={(e) => updateAsset(asset.id, 'name', e.target.value)}
                      placeholder="Ej: Camioneta de reparto"
                      className={`table-input ${errors[`asset_${asset.id}_name`] ? 'error' : ''}`}
                    />
                  </td>
                  <td>
                    <select
                      value={asset.category}
                      onChange={(e) => updateAsset(asset.id, 'category', e.target.value)}
                      className="table-select"
                    >
                      {assetCategories.map(cat => (
                        <option key={cat.value} value={cat.value}>{cat.value}</option>
                      ))}
                    </select>
                  </td>
                  <td>
                    <input
                      type="number"
                      value={asset.acquisitionCost}
                      onChange={(e) => updateAsset(asset.id, 'acquisitionCost', e.target.value)}
                      min="0"
                      step="0.01"
                      className="table-input"
                    />
                  </td>
                  <td>
                    <input
                      type="number"
                      value={asset.salvageValue}
                      onChange={(e) => updateAsset(asset.id, 'salvageValue', e.target.value)}
                      min="0"
                      step="0.01"
                      className="table-input"
                    />
                  </td>
                  <td>
                    <input
                      type="number"
                      value={asset.usefulLife}
                      onChange={(e) => updateAsset(asset.id, 'usefulLife', e.target.value)}
                      min="1"
                      className="table-input-small"
                    />
                  </td>
                  <td>
                    <input
                      type="date"
                      value={asset.acquisitionDate}
                      onChange={(e) => updateAsset(asset.id, 'acquisitionDate', e.target.value)}
                      className="table-input"
                    />
                  </td>
                  <td>
                    <button
                      className="btn-icon-danger"
                      onClick={() => removeAsset(asset.id)}
                      disabled={assets.length === 1}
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

      {/* Tabla de Depreciación por Activo */}
      {assets.map(asset => (
        asset.name && (
          <div key={asset.id} className="card">
            <div className="card-header">
              <h3>
                <Calendar size={20} />
                Cronograma de Depreciación: {asset.name}
              </h3>
            </div>
            <div className="table-container">
              <table className="summary-table">
                <thead>
                  <tr>
                    <th>Año</th>
                    <th>Depreciación Anual</th>
                    <th>Depreciación Acumulada</th>
                    <th>Valor en Libros</th>
                  </tr>
                </thead>
                <tbody>
                  <tr className="initial-row">
                    <td>Año 0 (Inicial)</td>
                    <td>-</td>
                    <td>-</td>
                    <td className="value-cell">{formatCurrency(parseFloat(asset.acquisitionCost) || 0)}</td>
                  </tr>
                  {Array.from({ length: parseInt(asset.usefulLife) || 1 }, (_, i) => i + 1).map(year => (
                    <tr key={year}>
                      <td>Año {year}</td>
                      <td className="value-cell">{formatCurrency(calculateAnnualDepreciation(asset))}</td>
                      <td className="value-cell">{formatCurrency(calculateAccumulatedDepreciation(asset, year))}</td>
                      <td className="value-cell">{formatCurrency(calculateBookValue(asset, year))}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="asset-summary">
              <div className="asset-summary-item">
                <span className="label">Costo de Adquisición:</span>
                <span className="value">{formatCurrency(parseFloat(asset.acquisitionCost) || 0)}</span>
              </div>
              <div className="asset-summary-item">
                <span className="label">Valor Depreciable:</span>
                <span className="value">
                  {formatCurrency((parseFloat(asset.acquisitionCost) || 0) - (parseFloat(asset.salvageValue) || 0))}
                </span>
              </div>
              <div className="asset-summary-item">
                <span className="label">Depreciación Anual:</span>
                <span className="value">{formatCurrency(calculateAnnualDepreciation(asset))}</span>
              </div>
              <div className="asset-summary-item">
                <span className="label">Valor de Salvamento:</span>
                <span className="value">{formatCurrency(parseFloat(asset.salvageValue) || 0)}</span>
              </div>
            </div>
          </div>
        )
      ))}

      {/* Información sobre métodos */}
      <div className="info-card">
        <h3 className="info-title">Métodos de Depreciación</h3>
        <div className="info-grid">
          <div className="info-item">
            <strong>Línea Recta:</strong>
            <p>Distribuye el costo del activo de manera uniforme durante su vida útil. Es el método más simple y común.</p>
            <p className="formula">Fórmula: (Costo - Valor Salvamento) / Vida Útil</p>
          </div>
          <div className="info-item">
            <strong>Acelerada (Saldo Decreciente):</strong>
            <p>Aplica una mayor depreciación en los primeros años. Útil para activos que pierden valor rápidamente.</p>
            <p className="formula">Fórmula: Depreciación Línea Recta × 2</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Depeciation;
