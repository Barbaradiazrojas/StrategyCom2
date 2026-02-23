// frontend/src/pages/app/marketing/AnsoffMatrix.jsx
import React, { useState, useEffect } from 'react';
import { 
  TrendingUp, 
  Target, 
  Globe, 
  Shuffle,
  Save,
  Info,
  ChevronDown,
  ChevronUp,
  Plus,
  Trash2
} from 'lucide-react';
import { useBusinessPlan } from '../../../hooks/useBusinessPlan';
import './AnsoffMatrix.css';

const AnsoffMatrix = () => {
  const { businessPlan, updateMarketingData, loading } = useBusinessPlan();
  
  const [matrixData, setMatrixData] = useState({
    marketPenetration: {
      title: 'Penetración de Mercado',
      description: 'Mercados Actuales + Productos Actuales',
      strategies: [],
      icon: TrendingUp,
      color: '#3B82F6'
    },
    productDevelopment: {
      title: 'Desarrollo de Nuevos Productos',
      description: 'Mercados Actuales + Productos Nuevos',
      strategies: [],
      icon: Target,
      color: '#8B5CF6'
    },
    marketDevelopment: {
      title: 'Desarrollo de Nuevos Mercados',
      description: 'Mercados Nuevos + Productos Actuales',
      strategies: [],
      icon: Globe,
      color: '#10B981'
    },
    diversification: {
      title: 'Diversificación',
      description: 'Mercados Nuevos + Productos Nuevos',
      strategies: [],
      icon: Shuffle,
      color: '#F59E0B'
    }
  });

  const [diversificationTypes, setDiversificationTypes] = useState({
    related: {
      title: 'Diversificación Relacionada',
      description: 'Productos o servicios que tienen relación entre sí (tecnológica, productiva o comercial)',
      strategies: [],
      active: false
    },
    unrelated: {
      title: 'Diversificación No Relacionada',
      description: 'Nuevas actividades sin relación alguna con la empresa actual',
      strategies: [],
      active: false
    },
    ownInvestment: {
      title: 'Diversificación por Inversión Propia',
      description: 'Inversión de recursos propios para crear desde cero la infraestructura',
      strategies: [],
      active: false
    },
    acquisition: {
      title: 'Diversificación por Adquisición',
      description: 'Adquisición total o parcial de una empresa existente',
      strategies: [],
      active: false
    }
  });

  const [expandedDiversification, setExpandedDiversification] = useState(false);
  const [newStrategy, setNewStrategy] = useState('');
  const [activeQuadrant, setActiveQuadrant] = useState(null);
  const [activeDiversificationType, setActiveDiversificationType] = useState(null);
  const [isSaving, setIsSaving] = useState(false);
  const [showInfo, setShowInfo] = useState(true);

  // Cargar datos del plan de negocio
  useEffect(() => {
    if (businessPlan?.marketing?.ansoffMatrix) {
      const saved = businessPlan.marketing.ansoffMatrix;
      if (saved.matrixData) setMatrixData(saved.matrixData);
      if (saved.diversificationTypes) setDiversificationTypes(saved.diversificationTypes);
    }
  }, [businessPlan]);

  const handleAddStrategy = (quadrant) => {
    if (!newStrategy.trim()) return;

    setMatrixData(prev => ({
      ...prev,
      [quadrant]: {
        ...prev[quadrant],
        strategies: [...prev[quadrant].strategies, {
          id: Date.now(),
          text: newStrategy,
          timestamp: new Date().toISOString()
        }]
      }
    }));

    setNewStrategy('');
  };

  const handleAddDiversificationStrategy = (type) => {
    if (!newStrategy.trim()) return;

    setDiversificationTypes(prev => ({
      ...prev,
      [type]: {
        ...prev[type],
        strategies: [...prev[type].strategies, {
          id: Date.now(),
          text: newStrategy,
          timestamp: new Date().toISOString()
        }],
        active: true
      }
    }));

    setNewStrategy('');
  };

  const handleRemoveStrategy = (quadrant, strategyId) => {
    setMatrixData(prev => ({
      ...prev,
      [quadrant]: {
        ...prev[quadrant],
        strategies: prev[quadrant].strategies.filter(s => s.id !== strategyId)
      }
    }));
  };

  const handleRemoveDiversificationStrategy = (type, strategyId) => {
    setDiversificationTypes(prev => ({
      ...prev,
      [type]: {
        ...prev[type],
        strategies: prev[type].strategies.filter(s => s.id !== strategyId)
      }
    }));
  };

  const handleSave = async () => {
    setIsSaving(true);
    try {
      await updateMarketingData({
        ansoffMatrix: {
          matrixData,
          diversificationTypes,
          lastUpdated: new Date().toISOString()
        }
      });
      alert('Matriz de Ansoff guardada exitosamente');
    } catch (error) {
      console.error('Error al guardar:', error);
      alert('Error al guardar los datos');
    } finally {
      setIsSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="ansoff-matrix-container">
      {/* Header */}
      <div className="ansoff-header">
        <div>
          <h1 className="ansoff-title">Matriz de Ansoff</h1>
          <p className="ansoff-subtitle">Estrategias de Cartera y Crecimiento</p>
        </div>
        <button 
          onClick={handleSave}
          disabled={isSaving}
          className="save-button"
        >
          <Save size={20} />
          {isSaving ? 'Guardando...' : 'Guardar Cambios'}
        </button>
      </div>

      {/* Info Panel */}
      {showInfo && (
        <div className="info-panel">
          <div className="info-header">
            <div className="info-icon">
              <Info size={20} />
            </div>
            <div className="info-content">
              <h3>Sobre la Matriz de Ansoff</h3>
              <p>
                La Matriz de Ansoff es una herramienta estratégica que ayuda a las empresas 
                a identificar oportunidades de crecimiento mediante la combinación de productos 
                y mercados actuales o nuevos. Define cuatro estrategias principales de crecimiento.
              </p>
            </div>
            <button 
              onClick={() => setShowInfo(false)}
              className="info-close"
            >
              ×
            </button>
          </div>
        </div>
      )}

      {/* Matriz Principal 2x2 */}
      <div className="matrix-wrapper">
        <div className="matrix-labels">
          <div className="matrix-label-y">
            <div className="label-text">MERCADOS</div>
          </div>
          <div className="matrix-label-x">
            <div className="label-text">PRODUCTOS</div>
          </div>
        </div>

        <div className="matrix-grid">
          {/* Etiquetas de columnas */}
          <div className="matrix-column-header">Actuales</div>
          <div className="matrix-column-header">Nuevos</div>

          {/* Primera fila - Mercados Actuales */}
          <div className="matrix-row-header">Actuales</div>
          
          {/* Penetración de Mercado */}
          <div 
            className={`matrix-quadrant ${activeQuadrant === 'marketPenetration' ? 'active' : ''}`}
            style={{ borderColor: matrixData.marketPenetration.color }}
          >
            <div className="quadrant-header" style={{ backgroundColor: matrixData.marketPenetration.color }}>
              <matrixData.marketPenetration.icon size={24} color="white" />
              <div className="quadrant-title">
                <h3>{matrixData.marketPenetration.title}</h3>
                <p>{matrixData.marketPenetration.description}</p>
              </div>
            </div>
            <div className="quadrant-content">
              {matrixData.marketPenetration.strategies.map(strategy => (
                <div key={strategy.id} className="strategy-item">
                  <span>{strategy.text}</span>
                  <button
                    onClick={() => handleRemoveStrategy('marketPenetration', strategy.id)}
                    className="remove-button"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              ))}
              {activeQuadrant === 'marketPenetration' && (
                <div className="strategy-input">
                  <input
                    type="text"
                    value={newStrategy}
                    onChange={(e) => setNewStrategy(e.target.value)}
                    placeholder="Escribe una estrategia..."
                    onKeyPress={(e) => e.key === 'Enter' && handleAddStrategy('marketPenetration')}
                  />
                  <button onClick={() => handleAddStrategy('marketPenetration')}>
                    <Plus size={18} />
                  </button>
                </div>
              )}
              <button
                onClick={() => setActiveQuadrant(activeQuadrant === 'marketPenetration' ? null : 'marketPenetration')}
                className="add-strategy-button"
              >
                <Plus size={16} />
                Agregar Estrategia
              </button>
            </div>
          </div>

          {/* Desarrollo de Productos */}
          <div 
            className={`matrix-quadrant ${activeQuadrant === 'productDevelopment' ? 'active' : ''}`}
            style={{ borderColor: matrixData.productDevelopment.color }}
          >
            <div className="quadrant-header" style={{ backgroundColor: matrixData.productDevelopment.color }}>
              <matrixData.productDevelopment.icon size={24} color="white" />
              <div className="quadrant-title">
                <h3>{matrixData.productDevelopment.title}</h3>
                <p>{matrixData.productDevelopment.description}</p>
              </div>
            </div>
            <div className="quadrant-content">
              {matrixData.productDevelopment.strategies.map(strategy => (
                <div key={strategy.id} className="strategy-item">
                  <span>{strategy.text}</span>
                  <button
                    onClick={() => handleRemoveStrategy('productDevelopment', strategy.id)}
                    className="remove-button"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              ))}
              {activeQuadrant === 'productDevelopment' && (
                <div className="strategy-input">
                  <input
                    type="text"
                    value={newStrategy}
                    onChange={(e) => setNewStrategy(e.target.value)}
                    placeholder="Escribe una estrategia..."
                    onKeyPress={(e) => e.key === 'Enter' && handleAddStrategy('productDevelopment')}
                  />
                  <button onClick={() => handleAddStrategy('productDevelopment')}>
                    <Plus size={18} />
                  </button>
                </div>
              )}
              <button
                onClick={() => setActiveQuadrant(activeQuadrant === 'productDevelopment' ? null : 'productDevelopment')}
                className="add-strategy-button"
              >
                <Plus size={16} />
                Agregar Estrategia
              </button>
            </div>
          </div>

          {/* Segunda fila - Mercados Nuevos */}
          <div className="matrix-row-header">Nuevos</div>

          {/* Desarrollo de Mercados */}
          <div 
            className={`matrix-quadrant ${activeQuadrant === 'marketDevelopment' ? 'active' : ''}`}
            style={{ borderColor: matrixData.marketDevelopment.color }}
          >
            <div className="quadrant-header" style={{ backgroundColor: matrixData.marketDevelopment.color }}>
              <matrixData.marketDevelopment.icon size={24} color="white" />
              <div className="quadrant-title">
                <h3>{matrixData.marketDevelopment.title}</h3>
                <p>{matrixData.marketDevelopment.description}</p>
              </div>
            </div>
            <div className="quadrant-content">
              {matrixData.marketDevelopment.strategies.map(strategy => (
                <div key={strategy.id} className="strategy-item">
                  <span>{strategy.text}</span>
                  <button
                    onClick={() => handleRemoveStrategy('marketDevelopment', strategy.id)}
                    className="remove-button"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              ))}
              {activeQuadrant === 'marketDevelopment' && (
                <div className="strategy-input">
                  <input
                    type="text"
                    value={newStrategy}
                    onChange={(e) => setNewStrategy(e.target.value)}
                    placeholder="Escribe una estrategia..."
                    onKeyPress={(e) => e.key === 'Enter' && handleAddStrategy('marketDevelopment')}
                  />
                  <button onClick={() => handleAddStrategy('marketDevelopment')}>
                    <Plus size={18} />
                  </button>
                </div>
              )}
              <button
                onClick={() => setActiveQuadrant(activeQuadrant === 'marketDevelopment' ? null : 'marketDevelopment')}
                className="add-strategy-button"
              >
                <Plus size={16} />
                Agregar Estrategia
              </button>
            </div>
          </div>

          {/* Diversificación */}
          <div 
            className={`matrix-quadrant ${activeQuadrant === 'diversification' ? 'active' : ''}`}
            style={{ borderColor: matrixData.diversification.color }}
          >
            <div className="quadrant-header" style={{ backgroundColor: matrixData.diversification.color }}>
              <matrixData.diversification.icon size={24} color="white" />
              <div className="quadrant-title">
                <h3>{matrixData.diversification.title}</h3>
                <p>{matrixData.diversification.description}</p>
              </div>
            </div>
            <div className="quadrant-content">
              {matrixData.diversification.strategies.map(strategy => (
                <div key={strategy.id} className="strategy-item">
                  <span>{strategy.text}</span>
                  <button
                    onClick={() => handleRemoveStrategy('diversification', strategy.id)}
                    className="remove-button"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              ))}
              {activeQuadrant === 'diversification' && (
                <div className="strategy-input">
                  <input
                    type="text"
                    value={newStrategy}
                    onChange={(e) => setNewStrategy(e.target.value)}
                    placeholder="Escribe una estrategia..."
                    onKeyPress={(e) => e.key === 'Enter' && handleAddStrategy('diversification')}
                  />
                  <button onClick={() => handleAddStrategy('diversification')}>
                    <Plus size={18} />
                  </button>
                </div>
              )}
              <button
                onClick={() => setActiveQuadrant(activeQuadrant === 'diversification' ? null : 'diversification')}
                className="add-strategy-button"
              >
                <Plus size={16} />
                Agregar Estrategia
              </button>
              <button
                onClick={() => setExpandedDiversification(!expandedDiversification)}
                className="expand-button"
              >
                {expandedDiversification ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                Ver Tipos de Diversificación
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Sección Expandida de Diversificación */}
      {expandedDiversification && (
        <div className="diversification-section">
          <h2 className="diversification-title">
            <Shuffle size={24} />
            Estrategias de Diversificación Detalladas
          </h2>

          <div className="diversification-grid">
            {Object.entries(diversificationTypes).map(([key, data]) => (
              <div key={key} className={`diversification-card ${data.active ? 'active' : ''}`}>
                <div className="diversification-card-header">
                  <h3>{data.title}</h3>
                  <p>{data.description}</p>
                </div>
                <div className="diversification-card-content">
                  {data.strategies.map(strategy => (
                    <div key={strategy.id} className="strategy-item">
                      <span>{strategy.text}</span>
                      <button
                        onClick={() => handleRemoveDiversificationStrategy(key, strategy.id)}
                        className="remove-button"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  ))}
                  {activeDiversificationType === key && (
                    <div className="strategy-input">
                      <input
                        type="text"
                        value={newStrategy}
                        onChange={(e) => setNewStrategy(e.target.value)}
                        placeholder="Escribe una estrategia..."
                        onKeyPress={(e) => e.key === 'Enter' && handleAddDiversificationStrategy(key)}
                      />
                      <button onClick={() => handleAddDiversificationStrategy(key)}>
                        <Plus size={18} />
                      </button>
                    </div>
                  )}
                  <button
                    onClick={() => setActiveDiversificationType(activeDiversificationType === key ? null : key)}
                    className="add-strategy-button"
                  >
                    <Plus size={16} />
                    Agregar Estrategia
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Resumen de Estrategias */}
      <div className="strategy-summary">
        <h2>Resumen de Estrategias</h2>
        <div className="summary-grid">
          {Object.entries(matrixData).map(([key, data]) => (
            <div key={key} className="summary-item">
              <data.icon size={20} color={data.color} />
              <div>
                <h4>{data.title}</h4>
                <p>{data.strategies.length} estrategia(s) definida(s)</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default AnsoffMatrix;