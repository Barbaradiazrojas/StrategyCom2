// frontend/src/pages/app/hr/OrganizationalStructure.jsx
import React, { useEffect, useState } from 'react';
import { accountDataStorage } from '../../../services/accountDataStorage';
import { useAuth } from '../../../hooks/useAuth';
import { useBusinessPlan } from '../../../hooks/useBusinessPlan';
import { WINAZ_ORGANIZATIONAL_STRUCTURE } from '../../../constants/winazFormDefaults.mjs';
import { 
  Users, 
  Plus, 
  Edit2, 
  Trash2, 
  Save, 
  Download,
  Info,
  Building2,
  TrendingUp,
  GitBranch,
  Grid3x3,
  Layers,
  ArrowRight,
  CheckCircle,
  AlertCircle
} from 'lucide-react';
import './OrganizationalStructure.css';

const OrganizationalStructure = () => {
  const { user } = useAuth();
  return user?.isWinazDemo ? <WinazOrganizationalStructure /> : <OrganizationalStructureForm />;
};

const WinazOrganizationalStructure = () => {
  const demoPlan = useBusinessPlan();
  return <OrganizationalStructureForm demoPlan={demoPlan} />;
};

const OrganizationalStructureForm = ({ demoPlan }) => {
  const { businessPlan, loading, error, updateSection } = demoPlan || {};
  const isWinaz = businessPlan?.templateId === 'winaz-sample';
  const [saveError, setSaveError] = useState('');
  const [saveStatus, setSaveStatus] = useState('');
  const [saving, setSaving] = useState(false);
  const [activeTab, setActiveTab] = useState('diagram'); // diagram, table, guide
  const [structureType, setStructureType] = useState('hierarchical'); // hierarchical, functional, matrix, flat
  const [positions, setPositions] = useState([
    { id: 1, title: 'CEO', level: 0, parent: null, year1: 1, year2: 1, year3: 1, year4: 1, year5: 1, department: 'Dirección' },
    { id: 2, title: 'Gerente General', level: 1, parent: 1, year1: 1, year2: 1, year3: 1, year4: 1, year5: 1, department: 'Dirección' },
  ]);
  useEffect(() => {
    if (demoPlan && (loading || error || !isWinaz)) return;
    const saved = accountDataStorage.getItem('organizationalStructure');
    const data = (isWinaz && businessPlan.hr?.organizationalStructure)
      || (saved && JSON.parse(saved))
      || (isWinaz && WINAZ_ORGANIZATIONAL_STRUCTURE);
    if (data) {
      setPositions(data.positions);
      setStructureType(data.structureType);
    }
  }, [demoPlan ? loading : false, error, isWinaz, businessPlan?.hr?.organizationalStructure]);
  const [editingPosition, setEditingPosition] = useState(null);
  const [showAddForm, setShowAddForm] = useState(false);
  const [newPosition, setNewPosition] = useState({
    title: '',
    level: 1,
    parent: null,
    year1: 1,
    year2: 1,
    year3: 1,
    year4: 1,
    year5: 1,
    department: ''
  });

  // Tipos de estructura organizacional
  const structureTypes = [
    {
      id: 'hierarchical',
      name: 'Jerárquica',
      icon: Building2,
      description: 'Estructura tradicional piramidal con clara cadena de mando',
      benefits: ['Clara autoridad', 'Fácil escalabilidad', 'Comunicación vertical eficiente'],
      ideal: 'Empresas medianas a grandes con procesos establecidos'
    },
    {
      id: 'functional',
      name: 'Funcional',
      icon: Grid3x3,
      description: 'Organización por departamentos especializados',
      benefits: ['Especialización', 'Eficiencia operativa', 'Desarrollo de expertise'],
      ideal: 'Empresas que buscan especialización y eficiencia'
    },
    {
      id: 'matrix',
      name: 'Matricial',
      icon: GitBranch,
      description: 'Doble línea de reporte: funcional y por proyecto',
      benefits: ['Flexibilidad', 'Mejor uso de recursos', 'Colaboración interdepartamental'],
      ideal: 'Empresas con múltiples proyectos complejos'
    },
    {
      id: 'flat',
      name: 'Plana',
      icon: Layers,
      description: 'Pocos niveles jerárquicos, mayor autonomía',
      benefits: ['Agilidad', 'Comunicación directa', 'Empoderamiento'],
      ideal: 'Startups y empresas innovadoras'
    }
  ];

  // Best practices y consejos
  const bestPractices = [
    {
      category: 'Claridad',
      icon: CheckCircle,
      tips: [
        'Define roles y responsabilidades claramente',
        'Establece líneas de reporte sin ambigüedad',
        'Documenta organigramas actualizados'
      ]
    },
    {
      category: 'Escalabilidad',
      icon: TrendingUp,
      tips: [
        'Planifica crecimiento a 3-5 años',
        'Identifica posiciones clave futuras',
        'Deja espacios para expansión'
      ]
    },
    {
      category: 'Eficiencia',
      icon: ArrowRight,
      tips: [
        'Evita duplicación de funciones',
        'Mantén equipos de tamaño óptimo (5-9 personas)',
        'Limita niveles jerárquicos (máx 5-7)'
      ]
    },
    {
      category: 'Comunicación',
      icon: Users,
      tips: [
        'Facilita comunicación horizontal',
        'Define canales de escalamiento',
        'Promueve colaboración cross-funcional'
      ]
    }
  ];

  // Ratios recomendados
  const recommendedRatios = [
    { role: 'CEO/Directores', ratio: '1 por cada 50-100 empleados' },
    { role: 'Gerentes', ratio: '1 por cada 8-12 empleados' },
    { role: 'Supervisores', ratio: '1 por cada 5-8 empleados' },
    { role: 'Team Leads', ratio: '1 por cada 4-6 empleados' }
  ];

  // Agregar nueva posición
  const addPosition = () => {
    if (!newPosition.title || !newPosition.department) {
      alert('Por favor completa título y departamento');
      return;
    }

    const newId = Math.max(...positions.map(p => p.id), 0) + 1;
    setSaveStatus('');
    setPositions([...positions, { ...newPosition, id: newId }]);
    setNewPosition({
      title: '',
      level: 1,
      parent: null,
      year1: 1,
      year2: 1,
      year3: 1,
      year4: 1,
      year5: 1,
      department: ''
    });
    setShowAddForm(false);
  };

  // Eliminar posición
  const deletePosition = (id) => {
    if (window.confirm('¿Estás seguro de eliminar esta posición?')) {
      setSaveStatus('');
      setPositions(positions.filter(p => p.id !== id));
    }
  };

  // Actualizar posición
  const updatePosition = (id, field, value) => {
    setSaveStatus('');
    setPositions(positions.map(p => 
      p.id === id ? { ...p, [field]: value } : p
    ));
  };

  // Calcular totales
  const calculateTotals = () => {
    return {
      year1: positions.reduce((sum, p) => sum + (parseInt(p.year1) || 0), 0),
      year2: positions.reduce((sum, p) => sum + (parseInt(p.year2) || 0), 0),
      year3: positions.reduce((sum, p) => sum + (parseInt(p.year3) || 0), 0),
      year4: positions.reduce((sum, p) => sum + (parseInt(p.year4) || 0), 0),
      year5: positions.reduce((sum, p) => sum + (parseInt(p.year5) || 0), 0),
    };
  };

  // Renderizar organigrama (simplificado)
  const renderOrgChart = () => {
    const levels = {};
    positions.forEach(pos => {
      if (!levels[pos.level]) levels[pos.level] = [];
      levels[pos.level].push(pos);
    });

    return (
      <div className="org-chart">
        {Object.keys(levels).sort().map(level => (
          <div key={level} className="org-level">
            <div className="org-level-positions">
              {levels[level].map(position => (
                <div 
                  key={position.id} 
                  className={`org-node level-${level}`}
                  style={{
                    background: level === '0' ? 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' :
                               level === '1' ? 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)' :
                               level === '2' ? 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)' :
                               'linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)'
                  }}
                >
                  <div className="org-node-title">{position.title}</div>
                  <div className="org-node-dept">{position.department}</div>
                  <div className="org-node-count">
                    Año 1: {position.year1} | Año 5: {position.year5}
                  </div>
                </div>
              ))}
            </div>
            {level < Object.keys(levels).length - 1 && (
              <div className="org-connector"></div>
            )}
          </div>
        ))}
      </div>
    );
  };

  const totals = calculateTotals();

  const saveStructure = async () => {
    setSaving(true);
    setSaveError('');
    setSaveStatus('');
    try {
      const structure = { structureType, positions };
      if (isWinaz) {
        await updateSection('hr', { organizationalStructure: structure });
      } else {
        accountDataStorage.setItem('organizationalStructure', JSON.stringify(structure));
      }
      setSaveStatus(isWinaz ? 'Estructura guardada en el plan.' : 'Cambios enviados para sincronización.');
    } catch (requestError) {
      setSaveError(requestError.userMessage || requestError.message || 'No se pudo guardar la estructura.');
    } finally {
      setSaving(false);
    }
  };

  const exportStructure = () => {
    const blob = new Blob([JSON.stringify({ structureType, positions }, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'estructura-organizacional.json';
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  if (demoPlan && loading) return <p role="status">Cargando la estructura del plan…</p>;
  if (demoPlan && !isWinaz) return <p role="alert">No se pudo cargar el plan Winaz: {error || 'plan no disponible'}</p>;

  return (
    <div className="organizational-structure">
      {isWinaz && <p>La dotación corresponde a la proyección del documento; el organigrama es una representación simplificada.</p>}
      {isWinaz && !businessPlan.hr?.organizationalStructure && <p role="status">Ejemplo inicial aún no guardado en el plan.</p>}
      {saveStatus && <p role="status">{saveStatus}</p>}
      {saveError && <p role="alert">{saveError}</p>}
      {/* Header */}
      <div className="org-header">
        <div className="header-content">
          <div className="header-icon">
            <Building2 size={32} />
          </div>
          <div>
            <h1>Estructura Organizacional</h1>
            <p>Diseña y planifica la estructura de tu organización</p>
          </div>
        </div>
        <div className="header-actions">
          <button className="action-button secondary" onClick={exportStructure}>
            <Download size={20} />
            Exportar
          </button>
          <button className="action-button secondary" onClick={saveStructure} disabled={saving}>
            <Save size={20} />
            Guardar
          </button>
          <button className="action-button primary" onClick={() => setShowAddForm(true)}>
            <Plus size={20} />
            Agregar Posición
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="tabs-container">
        <button 
          className={`tab ${activeTab === 'diagram' ? 'active' : ''}`}
          onClick={() => setActiveTab('diagram')}
        >
          <Building2 size={18} />
          Organigrama
        </button>
        <button 
          className={`tab ${activeTab === 'table' ? 'active' : ''}`}
          onClick={() => setActiveTab('table')}
        >
          <Grid3x3 size={18} />
          Tabla de Proyección
        </button>
        <button 
          className={`tab ${activeTab === 'guide' ? 'active' : ''}`}
          onClick={() => setActiveTab('guide')}
        >
          <Info size={18} />
          Guía y Mejores Prácticas
        </button>
      </div>

      {/* Tab: Organigrama */}
      {activeTab === 'diagram' && (
        <div className="tab-content">
          {/* Selector de tipo de estructura */}
          <div className="structure-types-grid">
            {structureTypes.map(type => (
              <div 
                key={type.id}
                className={`structure-type-card ${structureType === type.id ? 'selected' : ''}`}
                onClick={() => { setStructureType(type.id); setSaveStatus(''); }}
              >
                <div className="type-header">
                  <type.icon size={24} />
                  <h3>{type.name}</h3>
                </div>
                <p className="type-description">{type.description}</p>
                <div className="type-ideal">
                  <strong>Ideal para:</strong> {type.ideal}
                </div>
              </div>
            ))}
          </div>

          {/* Organigrama Visual */}
          <div className="org-chart-container">
            <h2>Organigrama Actual</h2>
            {renderOrgChart()}
          </div>
        </div>
      )}

      {/* Tab: Tabla de Proyección */}
      {activeTab === 'table' && (
        <div className="tab-content">
          <div className="projection-info">
            <AlertCircle size={20} />
            <p>Planifica el crecimiento de tu equipo para los próximos 5 años</p>
          </div>

          <div className="table-container">
            <table className="projection-table">
              <thead>
                <tr>
                  <th>Cargo</th>
                  <th>Departamento</th>
                  <th>Año 1</th>
                  <th>Año 2</th>
                  <th>Año 3</th>
                  <th>Año 4</th>
                  <th>Año 5</th>
                  <th>Acciones</th>
                </tr>
              </thead>
              <tbody>
                {positions.map(position => (
                  <tr key={position.id}>
                    <td>
                      {editingPosition === position.id ? (
                        <input
                          type="text"
                          value={position.title}
                          onChange={(e) => updatePosition(position.id, 'title', e.target.value)}
                          className="table-input"
                        />
                      ) : (
                        <strong>{position.title}</strong>
                      )}
                    </td>
                    <td>
                      {editingPosition === position.id ? (
                        <input
                          type="text"
                          value={position.department}
                          onChange={(e) => updatePosition(position.id, 'department', e.target.value)}
                          className="table-input"
                        />
                      ) : (
                        position.department
                      )}
                    </td>
                    {['year1', 'year2', 'year3', 'year4', 'year5'].map(year => (
                      <td key={year}>
                        <input
                          type="number"
                          min="0"
                          value={position[year]}
                          onChange={(e) => updatePosition(position.id, year, e.target.value)}
                          className="year-input"
                        />
                      </td>
                    ))}
                    <td>
                      <div className="action-buttons">
                        {editingPosition === position.id ? (
                          <button 
                            className="icon-button save"
                            onClick={() => setEditingPosition(null)}
                          >
                            <Save size={16} />
                          </button>
                        ) : (
                          <button 
                            className="icon-button edit"
                            onClick={() => setEditingPosition(position.id)}
                          >
                            <Edit2 size={16} />
                          </button>
                        )}
                        <button 
                          className="icon-button delete"
                          onClick={() => deletePosition(position.id)}
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
                <tr className="totals-row">
                  <td colSpan="2"><strong>Total</strong></td>
                  <td><strong>{totals.year1}</strong></td>
                  <td><strong>{totals.year2}</strong></td>
                  <td><strong>{totals.year3}</strong></td>
                  <td><strong>{totals.year4}</strong></td>
                  <td><strong>{totals.year5}</strong></td>
                  <td></td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Tab: Guía */}
      {activeTab === 'guide' && (
        <div className="tab-content guide-content">
          <div className="guide-intro">
            <h2>Guía para Diseñar una Estructura Organizacional Eficiente</h2>
            <p>
              Una estructura organizacional bien diseñada es fundamental para el éxito empresarial. 
              Aquí encontrarás las mejores prácticas utilizadas por empresas líderes.
            </p>
          </div>

          {/* Mejores Prácticas */}
          <div className="best-practices-grid">
            {bestPractices.map((practice, index) => (
              <div key={index} className="practice-card">
                <div className="practice-header">
                  <practice.icon size={28} className="practice-icon" />
                  <h3>{practice.category}</h3>
                </div>
                <ul className="practice-list">
                  {practice.tips.map((tip, i) => (
                    <li key={i}>
                      <CheckCircle size={16} />
                      {tip}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

          {/* Ratios Recomendados */}
          <div className="ratios-section">
            <h3>Ratios de Supervisión Recomendados</h3>
            <div className="ratios-grid">
              {recommendedRatios.map((ratio, index) => (
                <div key={index} className="ratio-card">
                  <div className="ratio-role">{ratio.role}</div>
                  <div className="ratio-value">{ratio.ratio}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Pasos Clave */}
          <div className="steps-section">
            <h3>5 Pasos para Diseñar tu Estructura</h3>
            <div className="steps-list">
              <div className="step">
                <div className="step-number">1</div>
                <div className="step-content">
                  <h4>Define tu Estrategia</h4>
                  <p>Alinea la estructura con objetivos estratégicos y modelo de negocio</p>
                </div>
              </div>
              <div className="step">
                <div className="step-number">2</div>
                <div className="step-content">
                  <h4>Identifica Funciones Clave</h4>
                  <p>Lista todas las funciones críticas para operar el negocio</p>
                </div>
              </div>
              <div className="step">
                <div className="step-number">3</div>
                <div className="step-content">
                  <h4>Agrupa por Departamentos</h4>
                  <p>Organiza funciones similares en unidades cohesivas</p>
                </div>
              </div>
              <div className="step">
                <div className="step-number">4</div>
                <div className="step-content">
                  <h4>Establece Jerarquías</h4>
                  <p>Define niveles de autoridad y líneas de reporte</p>
                </div>
              </div>
              <div className="step">
                <div className="step-number">5</div>
                <div className="step-content">
                  <h4>Planifica Crecimiento</h4>
                  <p>Proyecta necesidades futuras y puntos de escalamiento</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Modal Agregar Posición */}
      {showAddForm && (
        <div className="modal-overlay" onClick={() => setShowAddForm(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Agregar Nueva Posición</h2>
              <button 
                className="close-button"
                onClick={() => setShowAddForm(false)}
              >
                ×
              </button>
            </div>
            <div className="modal-body">
              <div className="form-group">
                <label>Título del Cargo *</label>
                <input
                  type="text"
                  value={newPosition.title}
                  onChange={(e) => setNewPosition({...newPosition, title: e.target.value})}
                  placeholder="Ej: Gerente de Marketing"
                />
              </div>
              <div className="form-group">
                <label>Departamento *</label>
                <input
                  type="text"
                  value={newPosition.department}
                  onChange={(e) => setNewPosition({...newPosition, department: e.target.value})}
                  placeholder="Ej: Marketing"
                />
              </div>
              <div className="form-group">
                <label>Nivel Jerárquico</label>
                <select
                  value={newPosition.level}
                  onChange={(e) => setNewPosition({...newPosition, level: parseInt(e.target.value)})}
                >
                  <option value={0}>Nivel 0 - Dirección</option>
                  <option value={1}>Nivel 1 - Gerencia</option>
                  <option value={2}>Nivel 2 - Jefatura</option>
                  <option value={3}>Nivel 3 - Supervisión</option>
                  <option value={4}>Nivel 4 - Operativo</option>
                </select>
              </div>
              <div className="form-row">
                {['year1', 'year2', 'year3', 'year4', 'year5'].map((year, index) => (
                  <div key={year} className="form-group-small">
                    <label>Año {index + 1}</label>
                    <input
                      type="number"
                      min="0"
                      value={newPosition[year]}
                      onChange={(e) => setNewPosition({...newPosition, [year]: parseInt(e.target.value) || 0})}
                    />
                  </div>
                ))}
              </div>
            </div>
            <div className="modal-footer">
              <button 
                className="button secondary"
                onClick={() => setShowAddForm(false)}
              >
                Cancelar
              </button>
              <button 
                className="button primary"
                onClick={addPosition}
              >
                <Plus size={18} />
                Agregar Posición
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default OrganizationalStructure;