import { accountDataStorage } from '../../../services/accountDataStorage.js';
// frontend/src/pages/app/financial/RevenueEstimation.jsx
import React, { useState, useEffect } from 'react';
import {
  TrendingUp,
  Plus,
  Trash2,
  Save,
  Download,
  CheckCircle2,
  AlertCircle,
  DollarSign,
  ShoppingCart,
  Calculator,
  BarChart3
} from 'lucide-react';
import './RevenueEstimation.css';

const RevenueEstimation = () => {
  const [projectName, setProjectName] = useState('');
  const [currency, setCurrency] = useState('USD');
  const [projectionYears, setProjectionYears] = useState(5);

  // Productos/Servicios
  const [products, setProducts] = useState([
    { id: 1, name: '', unitPrice: 0, unitCost: 0, description: '' }
  ]);

  // Proyecciones de ventas por año
  const [salesProjections, setSalesProjections] = useState({
    year1: [{ productId: 1, units: 0 }],
    year2: [{ productId: 1, units: 0 }],
    year3: [{ productId: 1, units: 0 }],
    year4: [{ productId: 1, units: 0 }],
    year5: [{ productId: 1, units: 0 }]
  });

  // Costos fijos anuales
  const [fixedCosts, setFixedCosts] = useState([
    { id: 1, category: '', amount: 0, description: '' }
  ]);

  const [saved, setSaved] = useState(false);
  const [errors, setErrors] = useState({});

  // Cargar datos guardados
  useEffect(() => {
    const savedData = accountDataStorage.getItem('revenueEstimationData');
    if (savedData) {
      const data = JSON.parse(savedData);
      setProjectName(data.projectName || '');
      setCurrency(data.currency || 'USD');
      setProjectionYears(data.projectionYears || 5);
      setProducts(data.products || products);
      setSalesProjections(data.salesProjections || salesProjections);
      setFixedCosts(data.fixedCosts || fixedCosts);
    }
  }, []);

  // Handlers para productos
  const addProduct = () => {
    const newId = Math.max(...products.map(p => p.id), 0) + 1;
    setProducts([...products, {
      id: newId,
      name: '',
      unitPrice: 0,
      unitCost: 0,
      description: ''
    }]);

    // Agregar producto a proyecciones
    setSalesProjections(prev => ({
      year1: [...prev.year1, { productId: newId, units: 0 }],
      year2: [...prev.year2, { productId: newId, units: 0 }],
      year3: [...prev.year3, { productId: newId, units: 0 }],
      year4: [...prev.year4, { productId: newId, units: 0 }],
      year5: [...prev.year5, { productId: newId, units: 0 }]
    }));

    setSaved(false);
  };

  const updateProduct = (id, field, value) => {
    setProducts(products.map(p =>
      p.id === id ? { ...p, [field]: value } : p
    ));
    setSaved(false);
  };

  const removeProduct = (id) => {
    if (products.length > 1) {
      setProducts(products.filter(p => p.id !== id));
      setSalesProjections(prev => ({
        year1: prev.year1.filter(s => s.productId !== id),
        year2: prev.year2.filter(s => s.productId !== id),
        year3: prev.year3.filter(s => s.productId !== id),
        year4: prev.year4.filter(s => s.productId !== id),
        year5: prev.year5.filter(s => s.productId !== id)
      }));
      setSaved(false);
    }
  };

  // Handlers para proyecciones de ventas
  const updateSalesProjection = (year, productId, units) => {
    setSalesProjections(prev => ({
      ...prev,
      [year]: prev[year].map(s =>
        s.productId === productId ? { ...s, units: parseFloat(units) || 0 } : s
      )
    }));
    setSaved(false);
  };

  // Handlers para costos fijos
  const addFixedCost = () => {
    const newId = Math.max(...fixedCosts.map(c => c.id), 0) + 1;
    setFixedCosts([...fixedCosts, {
      id: newId,
      category: '',
      amount: 0,
      description: ''
    }]);
    setSaved(false);
  };

  const updateFixedCost = (id, field, value) => {
    setFixedCosts(fixedCosts.map(c =>
      c.id === id ? { ...c, [field]: value } : c
    ));
    setSaved(false);
  };

  const removeFixedCost = (id) => {
    if (fixedCosts.length > 1) {
      setFixedCosts(fixedCosts.filter(c => c.id !== id));
      setSaved(false);
    }
  };

  // Cálculos
  const calculateYearRevenue = (year) => {
    return salesProjections[year].reduce((sum, sale) => {
      const product = products.find(p => p.id === sale.productId);
      if (product) {
        return sum + (sale.units * (parseFloat(product.unitPrice) || 0));
      }
      return sum;
    }, 0);
  };

  const calculateYearVariableCosts = (year) => {
    return salesProjections[year].reduce((sum, sale) => {
      const product = products.find(p => p.id === sale.productId);
      if (product) {
        return sum + (sale.units * (parseFloat(product.unitCost) || 0));
      }
      return sum;
    }, 0);
  };

  const calculateYearFixedCosts = () => {
    return fixedCosts.reduce((sum, cost) => sum + (parseFloat(cost.amount) || 0), 0);
  };

  const calculateYearGrossProfit = (year) => {
    return calculateYearRevenue(year) - calculateYearVariableCosts(year);
  };

  const calculateYearNetProfit = (year) => {
    return calculateYearGrossProfit(year) - calculateYearFixedCosts();
  };

  const calculateYearMargin = (year) => {
    const revenue = calculateYearRevenue(year);
    const netProfit = calculateYearNetProfit(year);
    return revenue > 0 ? ((netProfit / revenue) * 100).toFixed(2) : 0;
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
        projectionYears,
        products,
        salesProjections,
        fixedCosts,
        lastUpdated: new Date().toISOString()
      };
      accountDataStorage.setItem('revenueEstimationData', JSON.stringify(dataToSave));
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    }
  };

  // Exportar
  const handleExport = () => {
    const dataToExport = {
      projectName,
      currency,
      projectionYears,
      products,
      salesProjections,
      fixedCosts,
      summary: {
        year1: {
          revenue: calculateYearRevenue('year1'),
          variableCosts: calculateYearVariableCosts('year1'),
          fixedCosts: calculateYearFixedCosts(),
          grossProfit: calculateYearGrossProfit('year1'),
          netProfit: calculateYearNetProfit('year1'),
          margin: calculateYearMargin('year1')
        },
        year2: {
          revenue: calculateYearRevenue('year2'),
          variableCosts: calculateYearVariableCosts('year2'),
          fixedCosts: calculateYearFixedCosts(),
          grossProfit: calculateYearGrossProfit('year2'),
          netProfit: calculateYearNetProfit('year2'),
          margin: calculateYearMargin('year2')
        },
        year3: {
          revenue: calculateYearRevenue('year3'),
          variableCosts: calculateYearVariableCosts('year3'),
          fixedCosts: calculateYearFixedCosts(),
          grossProfit: calculateYearGrossProfit('year3'),
          netProfit: calculateYearNetProfit('year3'),
          margin: calculateYearMargin('year3')
        },
        year4: {
          revenue: calculateYearRevenue('year4'),
          variableCosts: calculateYearVariableCosts('year4'),
          fixedCosts: calculateYearFixedCosts(),
          grossProfit: calculateYearGrossProfit('year4'),
          netProfit: calculateYearNetProfit('year4'),
          margin: calculateYearMargin('year4')
        },
        year5: {
          revenue: calculateYearRevenue('year5'),
          variableCosts: calculateYearVariableCosts('year5'),
          fixedCosts: calculateYearFixedCosts(),
          grossProfit: calculateYearGrossProfit('year5'),
          netProfit: calculateYearNetProfit('year5'),
          margin: calculateYearMargin('year5')
        }
      },
      exportDate: new Date().toISOString()
    };

    const blob = new Blob([JSON.stringify(dataToExport, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `estimacion-ingresos-${projectName.replace(/\s+/g, '-').toLowerCase()}.json`;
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
    <div className="revenue-estimation-container">
      {/* Header */}
      <div className="page-header">
        <div className="header-content">
          <TrendingUp size={32} className="header-icon" />
          <div>
            <h1>Estimación de Ingresos y Costos</h1>
            <p>Proyecta ingresos, costos y ventas para los próximos años</p>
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
          <span>¡Estimación guardada exitosamente!</span>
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
              value={projectionYears}
              onChange={(e) => {
                setProjectionYears(parseInt(e.target.value));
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

      {/* Productos/Servicios */}
      <div className="card">
        <div className="card-header">
          <div>
            <h3>
              <ShoppingCart size={20} />
              Productos/Servicios
            </h3>
            <p className="card-subtitle">Define tus productos o servicios con precios y costos</p>
          </div>
          <button className="btn-primary-small" onClick={addProduct}>
            <Plus size={16} />
            Agregar Producto
          </button>
        </div>
        <div className="table-container">
          <table className="budget-table">
            <thead>
              <tr>
                <th>Producto/Servicio</th>
                <th>Precio Unitario</th>
                <th>Costo Unitario</th>
                <th>Margen Unitario</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {products.map(product => {
                const margin = (parseFloat(product.unitPrice) || 0) - (parseFloat(product.unitCost) || 0);
                return (
                  <tr key={product.id}>
                    <td>
                      <input
                        type="text"
                        value={product.name}
                        onChange={(e) => updateProduct(product.id, 'name', e.target.value)}
                        placeholder="Ej: Consultoría estratégica"
                        className="table-input"
                      />
                    </td>
                    <td>
                      <input
                        type="number"
                        value={product.unitPrice}
                        onChange={(e) => updateProduct(product.id, 'unitPrice', e.target.value)}
                        min="0"
                        step="0.01"
                        className="table-input"
                      />
                    </td>
                    <td>
                      <input
                        type="number"
                        value={product.unitCost}
                        onChange={(e) => updateProduct(product.id, 'unitCost', e.target.value)}
                        min="0"
                        step="0.01"
                        className="table-input"
                      />
                    </td>
                    <td className="total-cell">
                      {formatCurrency(margin)}
                    </td>
                    <td>
                      <button
                        className="btn-icon-danger"
                        onClick={() => removeProduct(product.id)}
                        disabled={products.length === 1}
                      >
                        <Trash2 size={16} />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Proyecciones de Ventas */}
      <div className="card">
        <div className="card-header">
          <h3>
            <BarChart3 size={20} />
            Proyecciones de Ventas (Unidades)
          </h3>
          <p className="card-subtitle">Estima las unidades a vender por año</p>
        </div>
        <div className="table-container">
          <table className="budget-table">
            <thead>
              <tr>
                <th>Producto/Servicio</th>
                <th>Año 1</th>
                <th>Año 2</th>
                <th>Año 3</th>
                <th>Año 4</th>
                <th>Año 5</th>
              </tr>
            </thead>
            <tbody>
              {products.map(product => (
                <tr key={product.id}>
                  <td className="product-name-cell">{product.name || 'Sin nombre'}</td>
                  {['year1', 'year2', 'year3', 'year4', 'year5'].map(year => {
                    const projection = salesProjections[year].find(s => s.productId === product.id);
                    return (
                      <td key={year}>
                        <input
                          type="number"
                          value={projection?.units || 0}
                          onChange={(e) => updateSalesProjection(year, product.id, e.target.value)}
                          min="0"
                          step="1"
                          className="table-input-small"
                        />
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Costos Fijos Anuales */}
      <div className="card">
        <div className="card-header">
          <div>
            <h3>
              <Calculator size={20} />
              Costos Fijos Anuales
            </h3>
            <p className="card-subtitle">Gastos fijos que no varían con el volumen de ventas</p>
          </div>
          <button className="btn-primary-small" onClick={addFixedCost}>
            <Plus size={16} />
            Agregar Costo
          </button>
        </div>
        <div className="table-container">
          <table className="budget-table">
            <thead>
              <tr>
                <th>Categoría</th>
                <th>Monto Anual</th>
                <th>Descripción</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {fixedCosts.map(cost => (
                <tr key={cost.id}>
                  <td>
                    <input
                      type="text"
                      value={cost.category}
                      onChange={(e) => updateFixedCost(cost.id, 'category', e.target.value)}
                      placeholder="Ej: Alquiler de oficina"
                      className="table-input"
                    />
                  </td>
                  <td>
                    <input
                      type="number"
                      value={cost.amount}
                      onChange={(e) => updateFixedCost(cost.id, 'amount', e.target.value)}
                      min="0"
                      step="0.01"
                      className="table-input"
                    />
                  </td>
                  <td>
                    <input
                      type="text"
                      value={cost.description}
                      onChange={(e) => updateFixedCost(cost.id, 'description', e.target.value)}
                      placeholder="Detalle adicional"
                      className="table-input"
                    />
                  </td>
                  <td>
                    <button
                      className="btn-icon-danger"
                      onClick={() => removeFixedCost(cost.id)}
                      disabled={fixedCosts.length === 1}
                    >
                      <Trash2 size={16} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr>
                <td className="footer-label">Total Costos Fijos</td>
                <td className="footer-value">{formatCurrency(calculateYearFixedCosts())}</td>
                <td colSpan="2"></td>
              </tr>
            </tfoot>
          </table>
        </div>
      </div>

      {/* Resumen Financiero */}
      <div className="card">
        <div className="card-header">
          <h3>
            <DollarSign size={20} />
            Resumen Financiero por Año
          </h3>
        </div>
        <div className="table-container">
          <table className="summary-table">
            <thead>
              <tr>
                <th>Concepto</th>
                <th>Año 1</th>
                <th>Año 2</th>
                <th>Año 3</th>
                <th>Año 4</th>
                <th>Año 5</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td className="concept-cell">Ingresos Totales</td>
                {['year1', 'year2', 'year3', 'year4', 'year5'].map(year => (
                  <td key={year} className="value-cell positive">
                    {formatCurrency(calculateYearRevenue(year))}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="concept-cell">Costos Variables</td>
                {['year1', 'year2', 'year3', 'year4', 'year5'].map(year => (
                  <td key={year} className="value-cell negative">
                    {formatCurrency(calculateYearVariableCosts(year))}
                  </td>
                ))}
              </tr>
              <tr className="subtotal-row">
                <td className="concept-cell">Utilidad Bruta</td>
                {['year1', 'year2', 'year3', 'year4', 'year5'].map(year => (
                  <td key={year} className="value-cell">
                    {formatCurrency(calculateYearGrossProfit(year))}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="concept-cell">Costos Fijos</td>
                {['year1', 'year2', 'year3', 'year4', 'year5'].map(year => (
                  <td key={year} className="value-cell negative">
                    {formatCurrency(calculateYearFixedCosts())}
                  </td>
                ))}
              </tr>
              <tr className="total-row">
                <td className="concept-cell">Utilidad Neta</td>
                {['year1', 'year2', 'year3', 'year4', 'year5'].map(year => (
                  <td key={year} className="value-cell">
                    {formatCurrency(calculateYearNetProfit(year))}
                  </td>
                ))}
              </tr>
              <tr className="margin-row">
                <td className="concept-cell">Margen de Utilidad</td>
                {['year1', 'year2', 'year3', 'year4', 'year5'].map(year => (
                  <td key={year} className="value-cell">
                    {calculateYearMargin(year)}%
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default RevenueEstimation;
