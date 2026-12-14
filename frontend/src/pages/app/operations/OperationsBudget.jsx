import { accountDataStorage } from '../../../services/accountDataStorage.js';
// frontend/src/pages/app/operations/OperationsBudget.jsx
import React, { useState, useEffect } from 'react';
import {
  DollarSign,
  Plus,
  Trash2,
  Save,
  Download,
  CheckCircle2,
  AlertCircle,
  TrendingUp,
  PieChart,
  Calculator,
  Users,
  Package,
  Zap,
  Building
} from 'lucide-react';
import './OperationsBudget.css';

const OperationsBudget = () => {
  const [budgetName, setBudgetName] = useState('');
  const [budgetPeriod, setBudgetPeriod] = useState('Anual');
  const [currency, setCurrency] = useState('USD');

  // Categorías de presupuesto operativo
  const [personnelCosts, setPersonnelCosts] = useState([
    { id: 1, position: '', quantity: 1, monthlySalary: 0, benefits: 0, description: '' }
  ]);

  const [materials, setMaterials] = useState([
    { id: 1, item: '', quantity: 0, unitCost: 0, frequency: 'Mensual', description: '' }
  ]);

  const [equipment, setEquipment] = useState([
    { id: 1, item: '', quantity: 0, unitCost: 0, usefulLife: 5, description: '' }
  ]);

  const [overhead, setOverhead] = useState([
    { id: 1, category: 'Alquiler', amount: 0, frequency: 'Mensual', description: '' }
  ]);

  const [saved, setSaved] = useState(false);
  const [errors, setErrors] = useState({});

  // Cargar datos guardados
  useEffect(() => {
    const savedData = accountDataStorage.getItem('operationsBudgetData');
    if (savedData) {
      const data = JSON.parse(savedData);
      setBudgetName(data.budgetName || '');
      setBudgetPeriod(data.budgetPeriod || 'Anual');
      setCurrency(data.currency || 'USD');
      setPersonnelCosts(data.personnelCosts || personnelCosts);
      setMaterials(data.materials || materials);
      setEquipment(data.equipment || equipment);
      setOverhead(data.overhead || overhead);
    }
  }, []);

  // Handlers para costos de personal
  const addPersonnelCost = () => {
    const newId = Math.max(...personnelCosts.map(p => p.id), 0) + 1;
    setPersonnelCosts([...personnelCosts, {
      id: newId,
      position: '',
      quantity: 1,
      monthlySalary: 0,
      benefits: 0,
      description: ''
    }]);
    setSaved(false);
  };

  const updatePersonnelCost = (id, field, value) => {
    setPersonnelCosts(personnelCosts.map(item =>
      item.id === id ? { ...item, [field]: value } : item
    ));
    setSaved(false);
  };

  const removePersonnelCost = (id) => {
    if (personnelCosts.length > 1) {
      setPersonnelCosts(personnelCosts.filter(item => item.id !== id));
      setSaved(false);
    }
  };

  // Handlers para materiales
  const addMaterial = () => {
    const newId = Math.max(...materials.map(m => m.id), 0) + 1;
    setMaterials([...materials, {
      id: newId,
      item: '',
      quantity: 0,
      unitCost: 0,
      frequency: 'Mensual',
      description: ''
    }]);
    setSaved(false);
  };

  const updateMaterial = (id, field, value) => {
    setMaterials(materials.map(item =>
      item.id === id ? { ...item, [field]: value } : item
    ));
    setSaved(false);
  };

  const removeMaterial = (id) => {
    if (materials.length > 1) {
      setMaterials(materials.filter(item => item.id !== id));
      setSaved(false);
    }
  };

  // Handlers para equipamiento
  const addEquipment = () => {
    const newId = Math.max(...equipment.map(e => e.id), 0) + 1;
    setEquipment([...equipment, {
      id: newId,
      item: '',
      quantity: 0,
      unitCost: 0,
      usefulLife: 5,
      description: ''
    }]);
    setSaved(false);
  };

  const updateEquipment = (id, field, value) => {
    setEquipment(equipment.map(item =>
      item.id === id ? { ...item, [field]: value } : item
    ));
    setSaved(false);
  };

  const removeEquipment = (id) => {
    if (equipment.length > 1) {
      setEquipment(equipment.filter(item => item.id !== id));
      setSaved(false);
    }
  };

  // Handlers para gastos generales
  const addOverhead = () => {
    const newId = Math.max(...overhead.map(o => o.id), 0) + 1;
    setOverhead([...overhead, {
      id: newId,
      category: '',
      amount: 0,
      frequency: 'Mensual',
      description: ''
    }]);
    setSaved(false);
  };

  const updateOverhead = (id, field, value) => {
    setOverhead(overhead.map(item =>
      item.id === id ? { ...item, [field]: value } : item
    ));
    setSaved(false);
  };

  const removeOverhead = (id) => {
    if (overhead.length > 1) {
      setOverhead(overhead.filter(item => item.id !== id));
      setSaved(false);
    }
  };

  // Cálculos
  const calculatePersonnelTotal = () => {
    return personnelCosts.reduce((sum, item) => {
      const totalSalary = (parseFloat(item.monthlySalary) || 0) * (parseInt(item.quantity) || 0);
      const totalBenefits = (parseFloat(item.benefits) || 0) * (parseInt(item.quantity) || 0);
      return sum + (totalSalary + totalBenefits) * 12;
    }, 0);
  };

  const calculateMaterialsTotal = () => {
    return materials.reduce((sum, item) => {
      const total = (parseFloat(item.quantity) || 0) * (parseFloat(item.unitCost) || 0);
      const multiplier = item.frequency === 'Mensual' ? 12 : item.frequency === 'Trimestral' ? 4 : 1;
      return sum + (total * multiplier);
    }, 0);
  };

  const calculateEquipmentTotal = () => {
    return equipment.reduce((sum, item) => {
      return sum + ((parseFloat(item.quantity) || 0) * (parseFloat(item.unitCost) || 0));
    }, 0);
  };

  const calculateOverheadTotal = () => {
    return overhead.reduce((sum, item) => {
      const multiplier = item.frequency === 'Mensual' ? 12 : item.frequency === 'Trimestral' ? 4 : 1;
      return sum + ((parseFloat(item.amount) || 0) * multiplier);
    }, 0);
  };

  const calculateGrandTotal = () => {
    return calculatePersonnelTotal() + calculateMaterialsTotal() +
           calculateEquipmentTotal() + calculateOverheadTotal();
  };

  // Validación
  const validateForm = () => {
    const newErrors = {};

    if (!budgetName.trim()) {
      newErrors.budgetName = 'El nombre del presupuesto es requerido';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // Guardar
  const handleSave = () => {
    if (validateForm()) {
      const dataToSave = {
        budgetName,
        budgetPeriod,
        currency,
        personnelCosts,
        materials,
        equipment,
        overhead,
        lastUpdated: new Date().toISOString()
      };
      accountDataStorage.setItem('operationsBudgetData', JSON.stringify(dataToSave));
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    }
  };

  // Exportar
  const handleExport = () => {
    const dataToExport = {
      budgetName,
      budgetPeriod,
      currency,
      personnelCosts,
      materials,
      equipment,
      overhead,
      summary: {
        personnelTotal: calculatePersonnelTotal(),
        materialsTotal: calculateMaterialsTotal(),
        equipmentTotal: calculateEquipmentTotal(),
        overheadTotal: calculateOverheadTotal(),
        grandTotal: calculateGrandTotal()
      },
      exportDate: new Date().toISOString()
    };

    const blob = new Blob([JSON.stringify(dataToExport, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `presupuesto-operaciones-${budgetName.replace(/\s+/g, '-').toLowerCase()}.json`;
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
    <div className="operations-budget-container">
      {/* Header */}
      <div className="page-header">
        <div className="header-content">
          <DollarSign size={32} className="header-icon" />
          <div>
            <h1>Presupuesto de Operaciones</h1>
            <p>Planifica y gestiona el presupuesto operativo de tu organización</p>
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
          <span>¡Presupuesto guardado exitosamente!</span>
        </div>
      )}

      {/* Información General */}
      <div className="card">
        <div className="card-header">
          <h3>Información General</h3>
        </div>
        <div className="form-grid-3">
          <div className="form-group">
            <label>Nombre del Presupuesto *</label>
            <input
              type="text"
              value={budgetName}
              onChange={(e) => {
                setBudgetName(e.target.value);
                setSaved(false);
              }}
              placeholder="Ej: Presupuesto Operativo 2024"
              className={errors.budgetName ? 'error' : ''}
            />
            {errors.budgetName && (
              <span className="error-message">
                <AlertCircle size={14} />
                {errors.budgetName}
              </span>
            )}
          </div>
          <div className="form-group">
            <label>Período</label>
            <select
              value={budgetPeriod}
              onChange={(e) => {
                setBudgetPeriod(e.target.value);
                setSaved(false);
              }}
            >
              <option value="Mensual">Mensual</option>
              <option value="Trimestral">Trimestral</option>
              <option value="Semestral">Semestral</option>
              <option value="Anual">Anual</option>
            </select>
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

      {/* Resumen de Presupuesto */}
      <div className="budget-summary-grid">
        <div className="summary-card blue">
          <Users size={32} />
          <div className="summary-content">
            <div className="summary-label">Personal</div>
            <div className="summary-value">{formatCurrency(calculatePersonnelTotal())}</div>
            <div className="summary-detail">{personnelCosts.length} posiciones</div>
          </div>
        </div>
        <div className="summary-card green">
          <Package size={32} />
          <div className="summary-content">
            <div className="summary-label">Materiales</div>
            <div className="summary-value">{formatCurrency(calculateMaterialsTotal())}</div>
            <div className="summary-detail">{materials.length} items</div>
          </div>
        </div>
        <div className="summary-card purple">
          <Zap size={32} />
          <div className="summary-content">
            <div className="summary-label">Equipamiento</div>
            <div className="summary-value">{formatCurrency(calculateEquipmentTotal())}</div>
            <div className="summary-detail">{equipment.length} items</div>
          </div>
        </div>
        <div className="summary-card orange">
          <Building size={32} />
          <div className="summary-content">
            <div className="summary-label">Gastos Generales</div>
            <div className="summary-value">{formatCurrency(calculateOverheadTotal())}</div>
            <div className="summary-detail">{overhead.length} categorías</div>
          </div>
        </div>
      </div>

      {/* Total General */}
      <div className="card total-card">
        <div className="total-content">
          <div className="total-label">
            <Calculator size={24} />
            <span>Presupuesto Total ({budgetPeriod})</span>
          </div>
          <div className="total-value">{formatCurrency(calculateGrandTotal())}</div>
        </div>
      </div>

      {/* Costos de Personal */}
      <div className="card">
        <div className="card-header">
          <div>
            <h3>
              <Users size={20} />
              Costos de Personal
            </h3>
            <p className="card-subtitle">Salarios, beneficios y compensaciones</p>
          </div>
          <button className="btn-primary-small" onClick={addPersonnelCost}>
            <Plus size={16} />
            Agregar Posición
          </button>
        </div>
        <div className="table-container">
          <table className="budget-table">
            <thead>
              <tr>
                <th>Posición</th>
                <th>Cantidad</th>
                <th>Salario Mensual</th>
                <th>Beneficios/Mes</th>
                <th>Total Anual</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {personnelCosts.map(item => (
                <tr key={item.id}>
                  <td>
                    <input
                      type="text"
                      value={item.position}
                      onChange={(e) => updatePersonnelCost(item.id, 'position', e.target.value)}
                      placeholder="Ej: Gerente de Operaciones"
                      className="table-input"
                    />
                  </td>
                  <td>
                    <input
                      type="number"
                      value={item.quantity}
                      onChange={(e) => updatePersonnelCost(item.id, 'quantity', e.target.value)}
                      min="1"
                      className="table-input-small"
                    />
                  </td>
                  <td>
                    <input
                      type="number"
                      value={item.monthlySalary}
                      onChange={(e) => updatePersonnelCost(item.id, 'monthlySalary', e.target.value)}
                      min="0"
                      step="0.01"
                      className="table-input"
                    />
                  </td>
                  <td>
                    <input
                      type="number"
                      value={item.benefits}
                      onChange={(e) => updatePersonnelCost(item.id, 'benefits', e.target.value)}
                      min="0"
                      step="0.01"
                      className="table-input"
                    />
                  </td>
                  <td className="total-cell">
                    {formatCurrency(((parseFloat(item.monthlySalary) || 0) + (parseFloat(item.benefits) || 0)) * (parseInt(item.quantity) || 0) * 12)}
                  </td>
                  <td>
                    <button
                      className="btn-icon-danger"
                      onClick={() => removePersonnelCost(item.id)}
                      disabled={personnelCosts.length === 1}
                    >
                      <Trash2 size={16} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr>
                <td colSpan="4" className="footer-label">Subtotal Personal</td>
                <td className="footer-value">{formatCurrency(calculatePersonnelTotal())}</td>
                <td></td>
              </tr>
            </tfoot>
          </table>
        </div>
      </div>

      {/* Materiales */}
      <div className="card">
        <div className="card-header">
          <div>
            <h3>
              <Package size={20} />
              Materiales y Suministros
            </h3>
            <p className="card-subtitle">Materias primas, insumos y suministros</p>
          </div>
          <button className="btn-primary-small" onClick={addMaterial}>
            <Plus size={16} />
            Agregar Material
          </button>
        </div>
        <div className="table-container">
          <table className="budget-table">
            <thead>
              <tr>
                <th>Item</th>
                <th>Cantidad</th>
                <th>Costo Unitario</th>
                <th>Frecuencia</th>
                <th>Total Anual</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {materials.map(item => (
                <tr key={item.id}>
                  <td>
                    <input
                      type="text"
                      value={item.item}
                      onChange={(e) => updateMaterial(item.id, 'item', e.target.value)}
                      placeholder="Ej: Papel A4"
                      className="table-input"
                    />
                  </td>
                  <td>
                    <input
                      type="number"
                      value={item.quantity}
                      onChange={(e) => updateMaterial(item.id, 'quantity', e.target.value)}
                      min="0"
                      step="0.01"
                      className="table-input-small"
                    />
                  </td>
                  <td>
                    <input
                      type="number"
                      value={item.unitCost}
                      onChange={(e) => updateMaterial(item.id, 'unitCost', e.target.value)}
                      min="0"
                      step="0.01"
                      className="table-input"
                    />
                  </td>
                  <td>
                    <select
                      value={item.frequency}
                      onChange={(e) => updateMaterial(item.id, 'frequency', e.target.value)}
                      className="table-select"
                    >
                      <option value="Mensual">Mensual</option>
                      <option value="Trimestral">Trimestral</option>
                      <option value="Anual">Anual</option>
                    </select>
                  </td>
                  <td className="total-cell">
                    {formatCurrency(
                      (parseFloat(item.quantity) || 0) * (parseFloat(item.unitCost) || 0) *
                      (item.frequency === 'Mensual' ? 12 : item.frequency === 'Trimestral' ? 4 : 1)
                    )}
                  </td>
                  <td>
                    <button
                      className="btn-icon-danger"
                      onClick={() => removeMaterial(item.id)}
                      disabled={materials.length === 1}
                    >
                      <Trash2 size={16} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr>
                <td colSpan="4" className="footer-label">Subtotal Materiales</td>
                <td className="footer-value">{formatCurrency(calculateMaterialsTotal())}</td>
                <td></td>
              </tr>
            </tfoot>
          </table>
        </div>
      </div>

      {/* Equipamiento */}
      <div className="card">
        <div className="card-header">
          <div>
            <h3>
              <Zap size={20} />
              Equipamiento y Tecnología
            </h3>
            <p className="card-subtitle">Maquinaria, equipos y tecnología</p>
          </div>
          <button className="btn-primary-small" onClick={addEquipment}>
            <Plus size={16} />
            Agregar Equipo
          </button>
        </div>
        <div className="table-container">
          <table className="budget-table">
            <thead>
              <tr>
                <th>Equipo</th>
                <th>Cantidad</th>
                <th>Costo Unitario</th>
                <th>Vida Útil (años)</th>
                <th>Total</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {equipment.map(item => (
                <tr key={item.id}>
                  <td>
                    <input
                      type="text"
                      value={item.item}
                      onChange={(e) => updateEquipment(item.id, 'item', e.target.value)}
                      placeholder="Ej: Computadora portátil"
                      className="table-input"
                    />
                  </td>
                  <td>
                    <input
                      type="number"
                      value={item.quantity}
                      onChange={(e) => updateEquipment(item.id, 'quantity', e.target.value)}
                      min="0"
                      className="table-input-small"
                    />
                  </td>
                  <td>
                    <input
                      type="number"
                      value={item.unitCost}
                      onChange={(e) => updateEquipment(item.id, 'unitCost', e.target.value)}
                      min="0"
                      step="0.01"
                      className="table-input"
                    />
                  </td>
                  <td>
                    <input
                      type="number"
                      value={item.usefulLife}
                      onChange={(e) => updateEquipment(item.id, 'usefulLife', e.target.value)}
                      min="1"
                      className="table-input-small"
                    />
                  </td>
                  <td className="total-cell">
                    {formatCurrency((parseFloat(item.quantity) || 0) * (parseFloat(item.unitCost) || 0))}
                  </td>
                  <td>
                    <button
                      className="btn-icon-danger"
                      onClick={() => removeEquipment(item.id)}
                      disabled={equipment.length === 1}
                    >
                      <Trash2 size={16} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr>
                <td colSpan="4" className="footer-label">Subtotal Equipamiento</td>
                <td className="footer-value">{formatCurrency(calculateEquipmentTotal())}</td>
                <td></td>
              </tr>
            </tfoot>
          </table>
        </div>
      </div>

      {/* Gastos Generales */}
      <div className="card">
        <div className="card-header">
          <div>
            <h3>
              <Building size={20} />
              Gastos Generales
            </h3>
            <p className="card-subtitle">Alquiler, servicios públicos, seguros y otros gastos</p>
          </div>
          <button className="btn-primary-small" onClick={addOverhead}>
            <Plus size={16} />
            Agregar Gasto
          </button>
        </div>
        <div className="table-container">
          <table className="budget-table">
            <thead>
              <tr>
                <th>Categoría</th>
                <th>Monto</th>
                <th>Frecuencia</th>
                <th>Descripción</th>
                <th>Total Anual</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {overhead.map(item => (
                <tr key={item.id}>
                  <td>
                    <input
                      type="text"
                      value={item.category}
                      onChange={(e) => updateOverhead(item.id, 'category', e.target.value)}
                      placeholder="Ej: Alquiler de oficina"
                      className="table-input"
                    />
                  </td>
                  <td>
                    <input
                      type="number"
                      value={item.amount}
                      onChange={(e) => updateOverhead(item.id, 'amount', e.target.value)}
                      min="0"
                      step="0.01"
                      className="table-input"
                    />
                  </td>
                  <td>
                    <select
                      value={item.frequency}
                      onChange={(e) => updateOverhead(item.id, 'frequency', e.target.value)}
                      className="table-select"
                    >
                      <option value="Mensual">Mensual</option>
                      <option value="Trimestral">Trimestral</option>
                      <option value="Anual">Anual</option>
                    </select>
                  </td>
                  <td>
                    <input
                      type="text"
                      value={item.description}
                      onChange={(e) => updateOverhead(item.id, 'description', e.target.value)}
                      placeholder="Detalle adicional"
                      className="table-input"
                    />
                  </td>
                  <td className="total-cell">
                    {formatCurrency(
                      (parseFloat(item.amount) || 0) *
                      (item.frequency === 'Mensual' ? 12 : item.frequency === 'Trimestral' ? 4 : 1)
                    )}
                  </td>
                  <td>
                    <button
                      className="btn-icon-danger"
                      onClick={() => removeOverhead(item.id)}
                      disabled={overhead.length === 1}
                    >
                      <Trash2 size={16} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr>
                <td colSpan="4" className="footer-label">Subtotal Gastos Generales</td>
                <td className="footer-value">{formatCurrency(calculateOverheadTotal())}</td>
                <td></td>
              </tr>
            </tfoot>
          </table>
        </div>
      </div>
    </div>
  );
};

export default OperationsBudget;
